// Server-only: usa supabaseAdmin (service role) para operações privilegiadas.
// Seguro apenas em .server.ts — não importar em código de cliente.

import { createWaveWithAdmin } from "../cloud/db-adapter";
import type { CreateWaveFailure, CreateWaveInput, CreateWaveResult } from "../cloud/db-adapter";
import {
  checkInviteQuota,
  checkInstrumentAllowed,
  describeLimitViolation,
  getPlanLimits,
} from "@/engine/billing/plan-engine";
import { emitOpsEvent } from "../telemetry/ops-events.server";
import { isQ3Q4SyntheticRehearsal } from "../env/q3q4-synthetic-rehearsal";
import type { AggregationTriggerResult } from "./capsule-aggregator.server";

/** Mesma assinatura de triggerCapsuleAggregation — só o tipo, sem importar o módulo. */
type TriggerCapsuleAggregationFn = (
  waveId: string,
  instrument: string,
  authorizedOrgId?: string,
) => Promise<AggregationTriggerResult>;

export interface CloseWaveAsAdminDeps {
  moduleAccess?: (orgId: string, instrument: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  /**
   * Injeção de teste — nunca fornecida em produção. Quando ausente,
   * closeWaveAsAdmin importa e usa a implementação real de
   * capsule-aggregator.server (mesmo caminho de sempre). Existe para que
   * wave-admin.server.test.ts possa passar um fake diretamente, sem
   * mock.module("./capsule-aggregator.server", ...) — que troca a
   * resolução do especificador para TODO o processo `bun test`, não só
   * para este arquivo, e já causou vazamento real para
   * capsule-aggregator.server.test.ts em CI.
   */
  triggerCapsuleAggregation?: TriggerCapsuleAggregationFn;
}

export type AdminCreateWaveResult = CreateWaveResult & { replayed: boolean; emailsSent: number; emailsAttempted: number };

export async function createWaveAsAdmin(
  input: CreateWaveInput,
): Promise<AdminCreateWaveResult | CreateWaveFailure> {
  const access = await (await import("@/lib/identity/module-access.server")).checkInstrument(input.orgId, input.instrument);
  if (!access.ok) return { error: access.error };
  // Import dinâmico garante que o service role nunca vaza para o bundle do cliente.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const admin = supabaseAdmin as any;

  const { data: org } = await admin
    .from("organizations")
    .select("plan, name, pack_id")
    .eq("id", input.orgId)
    .single();
  if (input.instrument === "PERMA" || input.instrument === "VIA_T") {
    if (!org?.pack_id) return { error: "Não foi possível verificar a organização da onda." };
    // Ensaio sintético: só servidor local contra banco em loopback (ver o helper).
    if (org.pack_id === "enterprise" && !isQ3Q4SyntheticRehearsal(process.env)) {
      return {
        error: "Este instrumento está em preparação para a coleta empresarial. Explore a demonstração enquanto o protocolo é validado.",
      };
    }
  }
  const planId = (org?.plan as string | undefined) ?? "pilot";
  const orgName = (org?.name as string | undefined) ?? "Sua organização";

  // Gates de plano — sempre antes de qualquer escrita. Falha fechada: erro
  // claro com convite de upgrade, nunca silenciosamente ignorado.
  const instrumentCheck = checkInstrumentAllowed(planId, input.instrument);
  if (!instrumentCheck.allowed) {
    return { error: describeLimitViolation(instrumentCheck.reason)! };
  }

  const inviteCheck = checkInviteQuota(planId, input.inviteCount);
  if (!inviteCheck.allowed) {
    return { error: describeLimitViolation(inviteCheck.reason)! };
  }

  if (input.emails && input.emails.length !== input.inviteCount) {
    return { error: "Número de e-mails não corresponde ao número de convites." };
  }
  if (input.distributionMode === "sector" && input.emails?.length) {
    return { error: "Campanhas setoriais não geram ou enviam convites individuais." };
  }

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);
  // A cota mensal é aplicada pela RPC dentro do lock da organização: dois
  // pedidos simultâneos não leem a mesma contagem, e a repetição de um pedido
  // já criado não é recusada pela cota que ele mesmo consumiu.
  const maxWaves = getPlanLimits(planId).maxWavesPerMonth;
  const result = await createWaveWithAdmin(
    { ...input, requestId: input.requestId ?? crypto.randomUUID() },
    admin,
    {
      expectedPlan: (org?.plan as string | null | undefined) ?? null,
      maxWavesPerMonth: Number.isFinite(maxWaves) ? maxWaves : null,
      monthStart: startOfMonth.toISOString(),
    },
  );
  if ("error" in result) {
    if (result.reason === "wave_quota_exceeded") {
      return { reason: result.reason, error: describeLimitViolation("wave_quota_exceeded")! };
    }
    return { reason: result.reason, error: result.error };
  }

  if (!result.replayed) {
    emitOpsEvent("wave_created", {
      orgId: input.orgId,
      waveId: result.waveId,
      context: {
        instrument: input.instrument,
        inviteCount: input.inviteCount,
        distributionMode: input.distributionMode ?? "individual",
      },
    });
  }

  // Dispara e-mails só para convites com endereço que ainda não foram
  // enviados: a repetição do pedido conclui o que faltou sem reenviar.
  // Awaited (não fire-and-forget) — em runtimes tipo Workers, promises soltas
  // após o retorno da função podem ser encerradas antes de completar.
  const emailable = result.inviteTokens
    .map((token, i) => ({ token, link: result.inviteLinks[i]!, email: result.inviteEmails[i], emailedAt: result.inviteEmailedAt[i] }))
    .filter((x): x is { token: string; link: string; email: string; emailedAt: null } => x.email != null && x.emailedAt == null);

  let emailsSent = 0;
  if (emailable.length > 0) {
    const { dispatchInviteEmailBatch } = await import("@/lib/notifications/email-dispatcher.server");
    const outcomes = await dispatchInviteEmailBatch(
      emailable.map((x) => ({
        orgName,
        inviteLink: x.link,
        instrumentLabel: input.instrument,
        recipientEmail: x.email,
      })),
    );
    const sentTokens = emailable.filter((_, idx) => outcomes[idx]?.sent).map((x) => x.token);
    emailsSent = sentTokens.length;
    if (sentTokens.length > 0) {
      await admin
        .from("wave_invites")
        .update({ emailed_at: new Date().toISOString() })
        .in("token", sentTokens);
    }
  }

  const { inviteEmailedAt: _emailedAt, ...created } = result;
  return { ...created, emailsSent, emailsAttempted: emailable.length };
}
export type CloseWaveOutcome =
  | { closed: true; capsulePublished: true; participantCount: number }
  | { closed: true; capsulePublished: false; reason: "below_k_anonymity" | "withheld_for_privacy" | string }
  | { closed: false; error: string };

/**
 * Fechamento é a ÚNICA ação que sela uma onda (P0-08) — sempre uma decisão
 * humana autorizada, nunca um efeito colateral automático de atingir n≥5.
 * Roda a MESMA agregação sujeita a k-anon e a supressão diferencial por lote
 * que o gatilho automático pós-submissão (TASK 10.1 §C) — o fechamento não é
 * uma isenção de privacidade. Três desfechos possíveis:
 *   - n<5: sela sem cápsula (seal_outcome=insufficient_data) — reconhecimento
 *     honesto de participação insuficiente, nunca inventa um agregado.
 *   - n>=5 e o crescimento desde a última publicação é >=k_min (ou é a
 *     primeira publicação da onda): sela com a cápsula final EXATA
 *     (seal_outcome=published).
 *   - n>=5 mas o crescimento desde a última publicação é <k_min: sela mesmo
 *     assim (é a decisão humana de parar de coletar), mas NÃO publica um
 *     snapshot novo — a última cápsula já publicada permanece observável
 *     sem alteração (seal_outcome=withheld_for_privacy). Nunca fabrica dado,
 *     nunca deleta a cápsula anterior como "solução" de privacidade.
 */
export async function closeWaveAsAdmin(
  orgId: string,
  waveId: string,
  deps: CloseWaveAsAdminDeps = {},
): Promise<CloseWaveOutcome> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const admin = supabaseAdmin as any;

  const { data: wave } = await admin
    .from("waves")
    .select("org_id, instrument, status")
    .eq("id", waveId)
    .maybeSingle();

  if (!wave || wave.org_id !== orgId) {
    return { closed: false, error: "Onda não encontrada nesta organização." };
  }
  if (wave.status === "sealed") {
    return { closed: false, error: "Esta onda já está selada." };
  }
  const access = await (deps.moduleAccess ?? (async (orgId, instrument) => (await import("@/lib/identity/module-access.server")).checkInstrument(orgId, instrument)))(orgId, wave.instrument);
  if (!access.ok) return { closed: false, error: access.error };

  const triggerCapsuleAggregation =
    deps.triggerCapsuleAggregation ??
    (await import("./capsule-aggregator.server")).triggerCapsuleAggregation;
  // TASK 10.1 §C (correção de uma falha real encontrada por red-team
  // adversarial): NUNCA passar um modo que force a republicação ignorando o
  // lote de supressão diferencial (ver comentário em
  // triggerCapsuleAggregation). O fechamento é uma decisão humana sobre
  // QUANDO parar de coletar — não é, e nunca deveria ter sido, uma isenção
  // da proteção de k-anonimato contra diferenciação entre a última cápsula
  // publicada e a agregação final. Se o total no fechamento não cresceu ao
  // menos k_min desde a última publicação, o resultado vem marcado
  // withheldForPrivacy=true e a cápsula existente permanece observável sem
  // alteração — a onda ainda sela, honestamente, sem inventar nem vazar.
  const aggregation = await triggerCapsuleAggregation(waveId, wave.instrument as string, orgId);

  emitOpsEvent("wave_closed", {
    orgId,
    waveId,
    reason: aggregation.triggered
      ? aggregation.withheldForPrivacy
        ? "withheld_for_privacy"
        : "published"
      : aggregation.reason,
  });

  const seal_outcome = !aggregation.triggered
    ? "insufficient_data"
    : aggregation.withheldForPrivacy
      ? "withheld_for_privacy"
      : "published";
  await admin
    .from("waves")
    .update({ status: "sealed", sealed_at: new Date().toISOString(), seal_outcome })
    .eq("id", waveId);

  if (aggregation.triggered) {
    if (aggregation.withheldForPrivacy) {
      // A onda sela, mas a última cápsula PUBLICADA é a que fica visível —
      // nenhum snapshot novo, mais fino, é gravado. Honesto sobre o motivo,
      // nunca fabrica dado nem inventa uma contagem diferente da real.
      return {
        closed: true,
        capsulePublished: false,
        reason: "withheld_for_privacy",
      };
    }
    return { closed: true, capsulePublished: true, participantCount: aggregation.participantCount };
  }
  return { closed: true, capsulePublished: false, reason: aggregation.reason };
}

// Camada de acesso ao banco — usa o client Lovable como fonte de verdade.
// Regra: wave_responses nunca é lida pelo app. Apenas INSERT via RPC.
// Capsules são o único dado de volta — sempre agregados, n≥5.

import { supabase } from "@/integrations/supabase/client";
import type { WaveStatus } from "./database.types";
import { getFibtManifest } from "@/domain/instruments/fibt/fibt-instrument";

// ─── Tipos de domínio ──────────────────────────────────────────────────────────

export interface SubmitResponseInput {
  waveId: string;
  inviteToken: string;
  answers: Record<string, number>;
}

export interface SubmitResponseResult {
  accepted: boolean;
  reason?: "invalid_token" | "expired_token" | "already_used" | "wave_not_open" | "db_error" | "no_cloud";
  responseCount?: number;
}

export interface CreateWaveInput {
  orgId: string;
  instrument: "COPSOQ" | "PERMA" | "VIA_T" | "FIB_T";
  label?: string;
  inviteCount: number;
  distributionMode?: "individual" | "sector";
  closesAt?: string;
  // Quando presente, deve ter exatamente inviteCount itens — um e-mail por convite,
  // na mesma ordem em que os tokens serão gerados (alinhamento garantido pelo
  // caller via emails.length === inviteCount, validado em wave-admin.server.ts).
  emails?: string[];
  /** Chave do pedido do painel; repetir o mesmo valor devolve a mesma onda. */
  requestId?: string;
}

export interface CreateWaveResult {
  waveId: string;
  inviteTokens: string[];
  inviteLinks: string[];
  // Alinhado por índice com inviteTokens/inviteLinks; null quando o convite
  // não tem e-mail associado (fluxo de link genérico para WhatsApp).
  inviteEmails: (string | null)[];
}

export type CreateWaveFailure = { error: string; reason?: CreateWaveRefusal };

export interface WaveSummary {
  id: string;
  instrument: string;
  label: string | null;
  status: WaveStatus;
  invitedCount: number;
  closesAt: string | null;
  createdAt: string;
  sealedAt: string | null;
}

export type DimMap = Record<string, { mean: number; high_risk_pct: number; label?: string }>;

export interface CapsuleSummary {
  id: string;
  waveId: string;
  instrument: string;
  participantCount: number;
  aggregatedAt: string;
  dimensions: DimMap;
  outcomes: Record<string, string | number | boolean | null> | null;
}

const db = supabase as any; // tipos resolvem pós-geração de schema pelo Lovable

const BASE_URL = import.meta.env.VITE_APP_URL?.trim() || "https://app.vitalos.com.br";

// ─── Respostas (write-only) ────────────────────────────────────────────────────

// Atomicidade (P0-06, Sprint S3): validar convite, checar vínculo com a
// onda, checar status, inserir e consumir o token viviam em 3 chamadas HTTP
// separadas — duas submissões simultâneas com o mesmo token podiam ambas
// passar pela checagem antes de qualquer uma consumi-lo. Agora é uma única
// RPC (submit_wave_response) que trava a linha do convite e faz tudo na
// mesma transação: a segunda chamada concorrente sempre vê "already_used".
export async function saveWaveResponse(input: SubmitResponseInput): Promise<SubmitResponseResult> {
  const { data, error } = await db.rpc("submit_wave_response", {
    p_wave_id: input.waveId,
    p_invite_token: input.inviteToken,
    p_answers: input.answers,
  });

  if (error) return { accepted: false, reason: "db_error" };

  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.accepted) {
    const reason = row?.reason as SubmitResponseResult["reason"] | undefined;
    return { accepted: false, reason: reason ?? "db_error" };
  }

  return { accepted: true, responseCount: (row.response_count as number | null) ?? undefined };
}

// ─── Ondas (admin — usa service role via server function) ──────────────────────

/**
 * Limites do plano resolvidos no servidor antes da gravação. A RPC os aplica
 * dentro do lock da organização; o cliente nunca os informa.
 */
export interface CreateWaveQuota {
  expectedPlan: string | null;
  /** null = plano sem teto mensal. */
  maxWavesPerMonth: number | null;
  monthStart: string;
}

export type CreatedWave = CreateWaveResult & { replayed: boolean; inviteEmailedAt: (string | null)[] };

export type CreateWaveRefusal =
  | "invalid_input"
  | "org_not_found"
  | "plan_changed"
  | "wave_quota_exceeded"
  | "request_conflict"
  | "not_confirmed";

/**
 * Onda e convites nascem na MESMA transação (create_wave_with_invites). Não há
 * onda sem links: ou tudo é gravado, ou nada. O mesmo requestId devolve a mesma
 * onda e os mesmos links (replayed), sem consumir cota nem emitir links novos.
 */
export async function createWaveWithAdmin(
  input: CreateWaveInput & { requestId: string },
  adminClient: any,
  quota: CreateWaveQuota,
): Promise<CreatedWave | (CreateWaveFailure & { reason: CreateWaveRefusal })> {
  const sector = input.distributionMode === "sector";
  const hasEmails = (input.emails ?? []).some((e) => e != null && e.trim() !== "");
  const { data, error } = await adminClient.rpc("create_wave_with_invites", {
    p_org_id: input.orgId,
    p_request_id: input.requestId,
    p_instrument: input.instrument,
    // FIB-T: a versao aplicada na onda e a do manifesto carregado. Sem ela o
    // leitor protegido recusa a onda (methodology_error) e nenhuma leitura
    // aparece. Outros instrumentos seguem como estavam.
    p_instrument_version: input.instrument === "FIB_T" ? getFibtManifest().instrument_version : null,
    p_label: input.label ?? `${input.instrument} · ${new Date().toLocaleDateString("pt-BR")}`,
    p_closes_at: input.closesAt ?? null,
    p_invited_count: input.inviteCount,
    p_invite_rows: sector ? 0 : input.inviteCount,
    p_emails: !sector && hasEmails ? (input.emails ?? []).map((e) => e ?? null) : null,
    p_month_start: quota.monthStart,
    p_max_waves_month: quota.maxWavesPerMonth,
    p_expected_plan: quota.expectedPlan,
  });

  if (error || !data) {
    // Erro de transporte ou de banco: a transação não confirmou nada OU a
    // resposta se perdeu depois do commit. Os dois casos se resolvem do mesmo
    // jeito: repetir o MESMO pedido devolve a onda, se ela existir.
    return {
      reason: "not_confirmed",
      error: "Não foi possível confirmar a criação da onda. Tente novamente: a nova tentativa não cria uma onda duplicada.",
    };
  }

  const row = data as {
    ok: boolean;
    reason?: CreateWaveRefusal;
    replayed?: boolean;
    wave_id?: string;
    invites?: Array<{ token: string; email: string | null; emailed_at: string | null }>;
  };
  if (!row.ok || !row.wave_id) {
    const reason = row.reason ?? "not_confirmed";
    return { reason, error: CREATE_WAVE_REFUSAL_COPY[reason] };
  }

  // Zipado da MESMA resposta — garante alinhamento de índice entre os arrays.
  const invites = row.invites ?? [];
  return {
    waveId: row.wave_id,
    replayed: row.replayed === true,
    inviteTokens: invites.map((i) => i.token),
    inviteLinks: invites.map((i) => `${BASE_URL}/convite/${i.token}`),
    inviteEmails: invites.map((i) => i.email ?? null),
    inviteEmailedAt: invites.map((i) => i.emailed_at ?? null),
  };
}

const CREATE_WAVE_REFUSAL_COPY: Record<CreateWaveRefusal, string> = {
  invalid_input: "Os dados da onda não foram aceitos. Revise a quantidade de convites e os e-mails.",
  org_not_found: "Não foi possível verificar a organização da onda.",
  plan_changed: "O plano da organização mudou durante a criação. Atualize a página e tente novamente.",
  wave_quota_exceeded: "Limite de ondas do mês atingido para o plano atual.",
  request_conflict: "Este pedido já criou uma onda com outra configuração. Atualize a página antes de criar uma nova onda.",
  not_confirmed: "Não foi possível confirmar a criação da onda. Tente novamente: a nova tentativa não cria uma onda duplicada.",
};
// ─── Leitura org-scoped (Q1.1B) ────────────────────────────────────────────
// Autorização nunca depende só do filtro .eq("org_id", orgId): orgId nunca é
// aceito como prova de autorização por si — cada leitura reverifica de forma
// autoritativa, a partir do PRÓPRIO access_token, qual é a org real do
// chamador (resolveMembership), e só prossegue se ela bater com o orgId
// pedido. Isso fecha a lacuna registrada em
// docs/handoff/Q1.1_SAAS_OPERATIONAL_PROOF_2026-07-24.md §3: antes, o client
// (`db`) rodava sem sessão anexada no servidor, então a policy de RLS
// (`waves_org`/`capsule_org`, auth.uid()-based) nunca discriminava aqui — a
// única proteção era o filtro de aplicação. Agora a checagem de membership é
// refeita no próprio ponto de leitura, nunca só herdada de quem chamou antes.
//
// `resolveMembership` é OBRIGATÓRIO (sem default): db-adapter.ts não tem
// sufixo .server.ts e não deve depender estaticamente de authorize.server.ts
// (que resolve sessão real via service role). Quem chama em produção
// (wave-admin.functions.ts) importa e passa resolveOrgMembership.

/** Mesma forma de src/lib/auth/authorize.server.ts — import de TIPO apenas
 * (erased em runtime), para não criar dependência estática real. */
export type ResolveOrgMembershipFn = (accessToken: string) => Promise<
  | { ok: true; membership: { userId: string; orgId: string; role: string } }
  | { ok: false; reason: "invalid_session" | "no_profile" | "not_admin" }
>;

export interface OrgScopedReadDeps {
  /** Cliente da identidade do chamador no servidor; obrigatório para a leitura.
   * Ausência recusa, sem fallback para o singleton sem sessão. Testes injetam fake. */
  client?: typeof db;
  /** Validação autoritativa de membership — sempre a real (resolveOrgMembership) em produção. */
  resolveMembership: ResolveOrgMembershipFn;
}

export type OrgScopedReadFailure =
  | "invalid_session"
  | "no_profile"
  | "org_mismatch"
  | "read_unavailable";

export type OrgScopedListResult<T> =
  | { ok: true; items: T[] }
  | { ok: false; reason: OrgScopedReadFailure };

async function authorizeOrgRead(
  accessToken: string,
  orgId: string,
  resolveMembership: ResolveOrgMembershipFn,
): Promise<{ ok: true } | { ok: false; reason: OrgScopedReadFailure }> {
  const membership = await resolveMembership(accessToken);
  if (!membership.ok) {
    // "not_admin" nunca se aplica a uma leitura (qualquer membro pode ler a
    // própria org) — só pode surgir aqui se o chamador reusar um resolver de
    // admin por engano; tratado como sessão sem perfil válido para leitura.
    return { ok: false, reason: membership.reason === "not_admin" ? "no_profile" : membership.reason };
  }
  if (membership.membership.orgId !== orgId) {
    return { ok: false, reason: "org_mismatch" };
  }
  return { ok: true };
}

export async function listOrgWaves(
  accessToken: string,
  orgId: string,
  deps: OrgScopedReadDeps,
): Promise<OrgScopedListResult<WaveSummary>> {
  const authz = await authorizeOrgRead(accessToken, orgId, deps.resolveMembership);
  if (!authz.ok) return authz;

  const client = deps.client;
  if (!client) return { ok: false, reason: "read_unavailable" };
  const { data, error } = await client
    .from("waves")
    .select("id, instrument, label, status, invited_count, closes_at, created_at, sealed_at")
    .eq("org_id", orgId)
    .order("created_at", { ascending: false });
  if (error || !Array.isArray(data)) return { ok: false, reason: "read_unavailable" };

  const items = ((data ?? []) as Array<{
    id: string; instrument: string; label: string | null; status: WaveStatus;
    invited_count: number; closes_at: string | null; created_at: string; sealed_at: string | null;
  }>).map((w) => ({
    id: w.id, instrument: w.instrument, label: w.label, status: w.status,
    invitedCount: w.invited_count, closesAt: w.closes_at,
    createdAt: w.created_at, sealedAt: w.sealed_at,
  }));
  return { ok: true, items };
}

export async function listOrgCapsules(
  accessToken: string,
  orgId: string,
  deps: OrgScopedReadDeps,
): Promise<OrgScopedListResult<CapsuleSummary>> {
  const authz = await authorizeOrgRead(accessToken, orgId, deps.resolveMembership);
  if (!authz.ok) return authz;

  const client = deps.client;
  if (!client) return { ok: false, reason: "read_unavailable" };
  const { data, error } = await client
    .from("wave_capsules")
    .select("id, wave_id, instrument, participant_count, aggregated_at, dimensions, outcomes")
    .eq("org_id", orgId)
    .order("aggregated_at", { ascending: false });
  if (error || !Array.isArray(data)) return { ok: false, reason: "read_unavailable" };

  const items = ((data ?? []) as Array<{
    id: string; wave_id: string; instrument: string; participant_count: number;
    aggregated_at: string; dimensions: unknown; outcomes: unknown;
  }>).map((c) => ({
    id: c.id, waveId: c.wave_id, instrument: c.instrument,
    participantCount: c.participant_count, aggregatedAt: c.aggregated_at,
    dimensions: (c.dimensions ?? {}) as DimMap,
    outcomes: (c.outcomes ?? null) as CapsuleSummary["outcomes"],
  }));
  return { ok: true, items };
}

// Autorização server-side do painel de ondas (/ondas). Fecha a classe de bug "papel/pack vindo do
// cliente": antes, listPackWaveLifecycles/transitionWave/getWaveLifecycle não verificavam sessão
// nenhuma e `transitionWave` gravava na trilha o `actorRole` que o navegador mandava.
//
// Regras (mesmo modelo de confiança de authorize.server.ts, P0-04):
//  · quem é o chamador e de qual organização vêm do access_token da SESSÃO, nunca do payload;
//  · o pack servido é o da organização do vínculo; o `packId` do payload só vale na leitura de
//    demonstração (sem sessão), onde só existem dados de exemplo públicos do repositório;
//  · o papel que entra na trilha de auditoria é o do vínculo (profiles.role), nunca `actorRole`;
//  · transição exige papel administrativo da organização (requireOrgAdmin) e que a onda pertença
//    ao pack da organização; a leitura exige papel que vê o item "Gestão de Ondas" no pack;
//  · sem sessão: leitura de demonstração apenas (somente exemplo), transição sempre recusada.
//
// As dependências são injetáveis para teste; o padrão usa authorize.server + o cliente de serviço.

import { z } from "zod";
import type { MembershipResult } from "@/lib/auth/authorize.server";
import type { WaveLifecycleAction } from "@/engine/survey/wave-lifecycle-engine";
import {
  listWaveLifecycles,
  resolveWaveLifecycle,
  transitionWaveLifecycle,
  type WaveLifecycleSummary,
  type WaveTransitionResult,
} from "./wave-lifecycle.server";
import { getPackWaveIds } from "@/mocks/wave-lifecycle-mock";

// ─── Entradas (note: nenhuma delas aceita papel nem organização) ───────────────

const waveIdSchema = z.string().min(3).max(120);
const packIdSchema = z.string().min(2).max(40);
const accessTokenSchema = z.string().min(10);

export const listWavesInput = z.object({
  packId: packIdSchema,
  accessToken: accessTokenSchema.optional(),
});
export const getWaveInput = z.object({
  waveId: waveIdSchema,
  accessToken: accessTokenSchema.optional(),
});
export const transitionWaveInput = z.object({
  waveId: waveIdSchema,
  action: z.enum(["publish", "open", "seal", "archive", "cancel"]),
  reason: z.string().min(1).max(200).optional(),
  // Opcional de propósito: sem token a resposta é a recusa estruturada "session_required" (a tela mostra
  // o motivo), em vez de um erro de validação cru.
  accessToken: accessTokenSchema.optional(),
});

// ─── Dependências ─────────────────────────────────────────────────────────────

export interface WaveAccessDeps {
  resolveMembership(accessToken: string): Promise<MembershipResult>;
  requireAdmin(accessToken: string): Promise<MembershipResult>;
  isOrgAdminRole(role: string): boolean;
  readOrgPackId(orgId: string): Promise<string | null>;
  /** Papéis que veem "Gestão de Ondas" no pack; "all" = qualquer membro; null = pack sem o item. */
  rolesThatSeeWaves(packId: string): Promise<readonly string[] | "all" | null>;
}

export async function defaultWaveAccessDeps(): Promise<WaveAccessDeps> {
  const authz = await import("@/lib/auth/authorize.server");
  return {
    resolveMembership: authz.resolveOrgMembership,
    requireAdmin: authz.requireOrgAdmin,
    isOrgAdminRole: authz.isOrgAdminRole,
    async readOrgPackId(orgId) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data } = await (supabaseAdmin as any)
        .from("organizations")
        .select("pack_id")
        .eq("id", orgId)
        .maybeSingle();
      return (data?.pack_id as string | null) ?? null;
    },
    async rolesThatSeeWaves(packId) {
      const { REGISTERED_PACK_IDS, resolvePackBundle } = await import("@/domain/packs/registry");
      if (!(REGISTERED_PACK_IDS as readonly string[]).includes(packId)) return null;
      const nav = (
        resolvePackBundle(packId).pack as unknown as {
          navigation?: Array<{ id: string; roles: string[] | "all" }>;
        }
      ).navigation;
      const item = nav?.find((n) => n.id === "waves");
      return item ? item.roles : null;
    },
  };
}

// ─── Decisão de acesso ────────────────────────────────────────────────────────

export type WaveAccessDenied =
  | "invalid_session"
  | "no_profile"
  | "not_admin"
  | "role_not_allowed"
  | "pack_unavailable"
  | "wave_not_in_pack"
  | "session_required";

export type WaveReadAccess =
  | { ok: true; mode: "session"; orgId: string; role: string; packId: string; canOperate: boolean }
  | { ok: true; mode: "demo"; packId: string | null; canOperate: false }
  | { ok: false; reason: WaveAccessDenied };

export type WaveWriteAccess =
  | { ok: true; orgId: string; actorRole: string; packId: string }
  | { ok: false; reason: WaveAccessDenied };

export async function authorizeWaveRead(
  input: { accessToken?: string; requestedPackId: string | null },
  deps: WaveAccessDeps,
): Promise<WaveReadAccess> {
  if (!input.accessToken) {
    // Demonstração pública: só o exemplo do repositório, sem operar nada.
    return { ok: true, mode: "demo", packId: input.requestedPackId, canOperate: false };
  }
  const auth = await deps.resolveMembership(input.accessToken);
  if (!auth.ok) return { ok: false, reason: auth.reason };

  const packId = await deps.readOrgPackId(auth.membership.orgId);
  if (!packId) return { ok: false, reason: "pack_unavailable" };

  const roles = await deps.rolesThatSeeWaves(packId);
  const sees =
    roles === "all" ||
    (Array.isArray(roles)
      ? roles.includes(auth.membership.role)
      : deps.isOrgAdminRole(auth.membership.role));
  if (!sees) return { ok: false, reason: "role_not_allowed" };

  return {
    ok: true,
    mode: "session",
    orgId: auth.membership.orgId,
    role: auth.membership.role,
    packId,
    canOperate: deps.isOrgAdminRole(auth.membership.role),
  };
}

export async function authorizeWaveTransition(
  input: { accessToken?: string; waveId: string },
  deps: WaveAccessDeps,
): Promise<WaveWriteAccess> {
  if (!input.accessToken) return { ok: false, reason: "session_required" };
  const auth = await deps.requireAdmin(input.accessToken);
  if (!auth.ok) return { ok: false, reason: auth.reason };

  const packId = await deps.readOrgPackId(auth.membership.orgId);
  if (!packId) return { ok: false, reason: "pack_unavailable" };
  // Uma onda de outro pack (ou inexistente) é tratada igual: não pertence a esta organização.
  if (!getPackWaveIds(packId).includes(input.waveId))
    return { ok: false, reason: "wave_not_in_pack" };

  return { ok: true, orgId: auth.membership.orgId, actorRole: auth.membership.role, packId };
}

const DENIAL_MESSAGE: Record<WaveAccessDenied, string> = {
  invalid_session: "Sessão inválida ou expirada. Faça login novamente.",
  no_profile: "Esta conta não está vinculada a uma organização.",
  not_admin: "Seu papel não tem permissão de administrador para esta ação.",
  role_not_allowed: "Seu papel não tem acesso ao painel de ondas.",
  pack_unavailable: "Não foi possível identificar o setor da sua organização.",
  wave_not_in_pack: "Onda não encontrada.",
  session_required: "Entre com a conta da sua organização para operar as ondas.",
};

export function describeWaveAccessDenial(reason: WaveAccessDenied): string {
  return DENIAL_MESSAGE[reason];
}

// ─── Manipuladores (as server functions só os chamam) ─────────────────────────

export type ListWavesResult =
  | {
      ok: true;
      /** "demo_seed": estado de exemplo do repositório — não é leitura da organização. */
      source: "demo_seed";
      mode: "session" | "demo";
      canOperate: boolean;
      waves: WaveLifecycleSummary[];
    }
  | { ok: false; reason: string };

export async function handleListWaves(
  data: z.infer<typeof listWavesInput>,
  deps: WaveAccessDeps,
): Promise<ListWavesResult> {
  const access = await authorizeWaveRead(
    { accessToken: data.accessToken, requestedPackId: data.packId },
    deps,
  );
  if (!access.ok) return { ok: false, reason: describeWaveAccessDenial(access.reason) };
  return {
    ok: true,
    source: "demo_seed",
    mode: access.mode,
    canOperate: access.canOperate,
    // O pack vem do vínculo na sessão; do payload só na demonstração pública.
    waves: listWaveLifecycles(access.packId ?? data.packId),
  };
}

export type GetWaveResult =
  { ok: true; summary: WaveLifecycleSummary | null } | { ok: false; reason: string };

export async function handleGetWave(
  data: z.infer<typeof getWaveInput>,
  deps: WaveAccessDeps,
): Promise<GetWaveResult> {
  const access = await authorizeWaveRead(
    { accessToken: data.accessToken, requestedPackId: null },
    deps,
  );
  if (!access.ok) return { ok: false, reason: describeWaveAccessDenial(access.reason) };
  // Demonstração pública: só ondas de exemplo. Sessão: onda de outro pack é tratada como inexistente.
  if (access.mode === "session" && !getPackWaveIds(access.packId).includes(data.waveId)) {
    return { ok: true, summary: null };
  }
  return { ok: true, summary: resolveWaveLifecycle(data.waveId) };
}

export async function handleTransitionWave(
  data: z.infer<typeof transitionWaveInput>,
  deps: WaveAccessDeps,
  nowIso?: string,
): Promise<WaveTransitionResult> {
  const access = await authorizeWaveTransition(
    { accessToken: data.accessToken, waveId: data.waveId },
    deps,
  );
  if (!access.ok) return { ok: false, reason: describeWaveAccessDenial(access.reason) };
  return transitionWaveLifecycle({
    waveId: data.waveId,
    action: data.action as WaveLifecycleAction,
    // Papel da SESSÃO. O payload não tem (e se trouxer, o schema descarta) `actorRole`.
    actorRole: access.actorRole,
    reason: data.reason,
    nowIso,
  });
}

// Q1 · Onda 2 · Autorização por ORGANIZAÇÃO, CICLO e DESIGNAÇÃO (não só perfil).
//
// Ordem: backend autenticado → sessão → vínculo (organização vem do perfil, nunca do cliente) →
// módulo Q1 habilitado para a organização → papel do perfil → para SST, designação ativa como
// revisor técnico NAQUELE ciclo (última atribuição em q1_technical_review_events, lida pela RPC
// `q1_technical_review` com a operação `inspect`, só service_role). Designação revogada ou de
// outro ciclo = recusa. Perfil fora da lista (inclusive CIPA) = recusa, sem permissão nova.

import { Q1_PROFILE_ROLE, type Q1Audience } from "@/domain/nr1/q1-onda1-audience";
import type { MembershipResult } from "@/lib/auth/authorize.server";

export const Q1_CYCLE_PATTERN = /^(20[0-9]{2}|2100)-T[1-4]$/;

export type Q1AccessRefusal = "unavailable" | "unauthenticated" | "forbidden" | "module_disabled" | "not_designated" | "backend";

export type Q1Access =
  | { ok: true; orgId: string; userId: string; cycleKey: string; audience: Q1Audience }
  | { ok: false; category: Q1AccessRefusal; error: string };

export interface Q1AccessDeps {
  identityState?: () => string;
  resolveMember?: (accessToken: string) => Promise<MembershipResult>;
  /** Módulo Q1 habilitado para a organização (entitlement), independente do bloqueio da coleta real. */
  q1Enabled?: (orgId: string) => Promise<boolean>;
  /** Revisor técnico designado na organização e ciclo; `null` = nenhum ou revogado. */
  designatedReviewer?: (orgId: string, cycleKey: string) => Promise<string | null>;
}

export const Q1_ACCESS_MESSAGES: Record<Q1AccessRefusal, string> = {
  unavailable: "Não há backend autenticado neste ambiente. Nada foi montado.",
  unauthenticated: "Entre com a sua conta para ver o rascunho do seu papel.",
  forbidden: "Este rascunho não está disponível para o seu papel.",
  module_disabled: "O módulo Q1 não está habilitado para a sua organização.",
  not_designated: "Você não é o SST designado para este ciclo. A designação é feita pela plataforma, a pedido do RH.",
  backend: "Não foi possível validar o acesso agora. Nada foi montado.",
};

const refuse = (category: Q1AccessRefusal): Q1Access => ({ ok: false, category, error: Q1_ACCESS_MESSAGES[category] });

async function defaultQ1Enabled(orgId: string): Promise<boolean> {
  const { readModules } = await import("@/lib/identity/module-access.server");
  const states = await readModules(orgId);
  if (!states) throw new Error("módulos indisponíveis");
  return !!states.find((s) => s.module === "Q1")?.enabled;
}

export async function readDesignatedReviewer(orgId: string, cycleKey: string): Promise<string | null> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const client = supabaseAdmin as unknown as {
    rpc(name: "q1_technical_review", p: { p_org: string; p_actor: string; p_cycle: string; p_command: { kind: "inspect" } }): PromiseLike<{ data: unknown; error: unknown }>;
  };
  // `inspect` não usa o ator; só lê a última atribuição do ciclo.
  const { data, error } = await client.rpc("q1_technical_review", {
    p_org: orgId,
    p_actor: "00000000-0000-0000-0000-000000000000",
    p_cycle: cycleKey,
    p_command: { kind: "inspect" },
  });
  const r = data as { status?: string; reviewerId?: string | null } | null;
  if (error || r?.status !== "ready") throw new Error("designação indisponível");
  return r.reviewerId ?? null;
}

export async function authorizeQ1Access(
  input: { accessToken?: string; cycleKey: string },
  deps: Q1AccessDeps = {},
): Promise<Q1Access> {
  if (!Q1_CYCLE_PATTERN.test(input.cycleKey)) return refuse("forbidden");
  const state = deps.identityState
    ? deps.identityState()
    : (await import("@/lib/identity/identity-boundary.server")).readIdentityBoundaryStatus().state;
  if (state !== "cloud") return refuse("unavailable");
  if (!input.accessToken) return refuse("unauthenticated");

  let member: MembershipResult;
  try {
    member = await (deps.resolveMember ?? (await import("@/lib/auth/authorize.server")).resolveOrgMembership)(input.accessToken);
  } catch {
    return refuse("backend");
  }
  if (!member.ok) return refuse(member.reason === "invalid_session" ? "unauthenticated" : "forbidden");
  const { orgId, userId, role } = member.membership;

  try {
    if (!(await (deps.q1Enabled ?? defaultQ1Enabled)(orgId))) return refuse("module_disabled");
  } catch {
    return refuse("backend");
  }

  const base = Q1_PROFILE_ROLE[role];
  if (!base) return refuse("forbidden");
  if (base !== "sst") return { ok: true, orgId, userId, cycleKey: input.cycleKey, audience: base };

  let reviewer: string | null;
  try {
    reviewer = await (deps.designatedReviewer ?? readDesignatedReviewer)(orgId, input.cycleKey);
  } catch {
    return refuse("backend");
  }
  if (reviewer !== userId) return refuse("not_designated");
  return { ok: true, orgId, userId, cycleKey: input.cycleKey, audience: "sst_designado" };
}

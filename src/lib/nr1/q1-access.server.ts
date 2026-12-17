// Q1 · Onda 2 · Autorização por ORGANIZAÇÃO, CICLO e DESIGNAÇÃO (não só perfil).
//
// Ordem: backend autenticado → sessão → vínculo (organização vem do perfil, nunca do cliente) →
// módulo Q1 habilitado para a organização → papel do perfil → para SST, designação ativa como
// revisor técnico NAQUELE ciclo (última atribuição em q1_technical_review_events, lida pela RPC
// `q1_technical_review` com a operação `inspect`, só service_role). Designação revogada ou de
// outro ciclo = recusa. Perfil fora da lista (inclusive CIPA) = recusa, sem permissão nova.

import { EXPOSICAO_Q1_LEITURA_CIPA, PAINEL_GRO_LEITURA_EXECUTIVA, Q1_PROFILE_ROLE, type Q1Audience } from "@/domain/nr1/q1-onda1-audience";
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

type Q1Refusal = Extract<Q1Access, { ok: false }>;
const refuse = (category: Q1AccessRefusal): Q1Refusal => ({ ok: false, category, error: Q1_ACCESS_MESSAGES[category] });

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

type Q1Member = { ok: true; orgId: string; userId: string; role: string } | Q1Refusal;

/** Sessão → vínculo → módulo Q1. Comum a todo acesso Q1; o papel é decidido por quem chama. */
async function resolveQ1Member(input: { accessToken?: string; cycleKey: string }, deps: Q1AccessDeps): Promise<Q1Member> {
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
  return { ok: true, orgId, userId, role };
}

export async function authorizeQ1Access(
  input: { accessToken?: string; cycleKey: string },
  deps: Q1AccessDeps = {},
): Promise<Q1Access> {
  const m = await resolveQ1Member(input, deps);
  return m.ok ? q1AudienceOf(m, input.cycleKey, deps) : m;
}

/** Papel do perfil → público do Q1; SST só com designação ativa no ciclo. */
async function q1AudienceOf(m: Extract<Q1Member, { ok: true }>, cycleKey: string, deps: Q1AccessDeps): Promise<Q1Access> {
  const { orgId, userId, role } = m;
  const input = { cycleKey };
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

/** Público do Painel do Ciclo GRO: RH, SST designado no ciclo, ou leitura executiva (CHRO/C-level). */
export type PainelGroAudience = "rh" | "sst_designado" | "executivo";
export type PainelGroAccess =
  | { ok: true; orgId: string; userId: string; cycleKey: string; audience: PainelGroAudience }
  | Extract<Q1Access, { ok: false }>;

/**
 * Acesso ao Painel do Ciclo GRO. RH e SST seguem a regra do Q1 (SST só com designação no ciclo);
 * CHRO e C-level recebem `executivo`, que SÓ LÊ (aprovado pela fundadora em 17/12/2026). Qualquer
 * outro perfil é recusado. Não altera `authorizeQ1Access`: nenhuma outra tela do Q1 muda.
 */
export async function authorizePainelGroAccess(input: { accessToken?: string; cycleKey: string }, deps: Q1AccessDeps = {}): Promise<PainelGroAccess> {
  const m = await resolveQ1Member(input, deps);
  if (!m.ok) return m;
  if (PAINEL_GRO_LEITURA_EXECUTIVA.includes(m.role)) return { ok: true, orgId: m.orgId, userId: m.userId, cycleKey: input.cycleKey, audience: "executivo" };
  const a = await q1AudienceOf(m, input.cycleKey, deps);
  if (!a.ok) return a;
  if (a.audience !== "rh" && a.audience !== "sst_designado") return refuse("forbidden");
  return { ok: true, orgId: a.orgId, userId: a.userId, cycleKey: a.cycleKey, audience: a.audience };
}

/** Quem lê a exposição agregada publicada do Q1: o público do painel e, só para leitura, a CIPA. */
export type ExposicaoQ1Audience = PainelGroAudience | "cipa_leitura";
export type ExposicaoQ1Access =
  | { ok: true; orgId: string; userId: string; cycleKey: string; audience: ExposicaoQ1Audience }
  | Extract<Q1Access, { ok: false }>;

/**
 * Leitura da exposição agregada (W3 + decisão de 17/12/2026). Mesma resolução de sessão,
 * organização e módulo Q1 do painel; a CIPA entra como `cipa_leitura`, que nenhuma escrita aceita
 * (as escritas usam `authorizePainelGroAccess`, não esta função).
 */
export async function authorizeExposicaoQ1Access(input: { accessToken?: string; cycleKey: string }, deps: Q1AccessDeps = {}): Promise<ExposicaoQ1Access> {
  const m = await resolveQ1Member(input, deps);
  if (!m.ok) return m;
  if (EXPOSICAO_Q1_LEITURA_CIPA.includes(m.role)) return { ok: true, orgId: m.orgId, userId: m.userId, cycleKey: input.cycleKey, audience: "cipa_leitura" };
  return authorizePainelGroAccess(input, deps);
}

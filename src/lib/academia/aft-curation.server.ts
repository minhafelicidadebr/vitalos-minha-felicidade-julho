// AFT · fronteira de servidor da curadoria e do feed.
//
// Sessão, organização e papel vêm SEMPRE do servidor (resolveOrgMembership). A origem IFT é o
// administrador de plataforma (verifyPlatformAdmin, decisão A). Licença AFT por organização em
// org_module_entitlements (decisão B). Toda leitura —
// feed, aula, biblioteca, anexo — revalida com `decideAccess`; um ID ou link não substitui a decisão.
//
// Padrão: store do banco (RPCs aft_*). A capacidade ACADEMIA_DISTRIBUTION desligada barra tudo
// antes de qualquer I/O. O store em memória existe só para testes; nenhum dado de demonstração
// substitui uma falha.
import { z } from "zod";
import type { AftStore } from "./aft-store.server";
import {
  actorKey,
  curationView,
  decideAccess,
  feedHighlight,
  planCommand,
  participantView,
  type Actor,
  type AftPolicy,
  type AftState,
  type CommandResult,
  type DenyReason,
  type Envelope,
  type Viewer,
} from "@/engine/academia/aft-curation";
import type { MembershipResult } from "@/lib/auth/authorize.server";

// ─── Portas ───────────────────────────────────────────────────────────────────

export { createMemoryAftStore, type AftStore } from "./aft-store.server";

export type LicenseState = "licensed" | "unlicensed" | "unavailable";

export interface AftDeps {
  resolveMember?: (token: string) => Promise<MembershipResult>;
  verifyOrigin?: (
    token: string,
  ) => Promise<{ authorized: true; userId: string } | { authorized: false }>;
  capability?: () => { enabled: boolean };
  aftLicense?: (orgId: string) => Promise<LicenseState>;
  /** undefined = store do banco (RPCs); null = nenhum armazenamento habilitado. */
  store?: AftStore | null;
  now?: () => number;
  policy?: () => AftPolicy;
}

async function defaultPolicy(): Promise<AftPolicy> {
  const { orgAdminRoles } = await import("@/lib/auth/authorize.server");
  // Envio e revisão de material interno não estão delegados a nenhum papel nesta fatia (decisão D).
  return { distributorRoles: orgAdminRoles(), authorRoles: new Set(), reviewerRoles: new Set() };
}
const resolve = {
  member: async (deps: AftDeps, token: string) =>
    (deps.resolveMember ?? (await import("@/lib/auth/authorize.server")).resolveOrgMembership)(
      token,
    ),
  origin: async (deps: AftDeps, token: string) =>
    (deps.verifyOrigin ?? (await import("@/lib/api/org-invite.server")).verifyPlatformAdmin)(token),
  capability: async (deps: AftDeps) =>
    (
      deps.capability ??
      (await import("@/lib/capabilities/registry")).getCapability.bind(
        null,
        "ACADEMIA_DISTRIBUTION",
      )
    )(),
  // Licença em org_module_entitlements (module = 'AFT'); ausência = sem licença, falha = indisponível.
  license: async (deps: AftDeps, orgId: string) =>
    (deps.aftLicense ?? (await import("./aft-store.server")).readAftLicense)(orgId),
  policy: async (deps: AftDeps) => (deps.policy ? deps.policy() : defaultPolicy()),
};

// ─── Resultados ───────────────────────────────────────────────────────────────

export type AftFailure = {
  ok: false;
  category:
    "disabled" | "unauthenticated" | "forbidden" | "backend" | "invalid" | "conflict" | "denied";
  reason?: DenyReason;
  error: string;
};
const failure = (
  category: AftFailure["category"],
  error: string,
  reason?: DenyReason,
): AftFailure => ({
  ok: false,
  category,
  error,
  ...(reason ? { reason } : {}),
});

const DENY_MESSAGES: Record<DenyReason, string> = {
  disabled: "A Academia AFT está desligada neste ambiente.",
  not_found: "Conteúdo indisponível para o seu perfil.",
  unlicensed: "A sua organização não tem a licença AFT vigente.",
  not_approved: "Este conteúdo ainda está em revisão.",
  suspended: "Este conteúdo foi suspenso pela origem para revisão.",
  expired: "A revisão deste conteúdo venceu. Ele volta após nova revisão.",
  withdrawn: "O RH retirou esta publicação.",
  outside_window: "Esta publicação não está no período de exibição.",
  not_in_audience: "Esta publicação não foi direcionada ao seu perfil.",
};

type Ctx = { now: number; capabilityEnabled: boolean; policy: AftPolicy; store: AftStore };

async function context(deps: AftDeps): Promise<Ctx | AftFailure> {
  const capability = await resolve.capability(deps);
  if (!capability.enabled) return failure("disabled", DENY_MESSAGES.disabled, "disabled");
  if (deps.store === null)
    return failure("backend", "A curadoria AFT não tem armazenamento habilitado neste ambiente.");
  const store = deps.store ?? (await import("./aft-store.server")).createSupabaseAftStore();
  return {
    now: (deps.now ?? Date.now)(),
    capabilityEnabled: true,
    policy: await resolve.policy(deps),
    store,
  };
}

async function memberOf(deps: AftDeps, token: string | undefined): Promise<Viewer | AftFailure> {
  if (!token) return failure("unauthenticated", "Entre com a sua conta para continuar.");
  let auth: MembershipResult;
  try {
    auth = await resolve.member(deps, token);
  } catch {
    return failure("backend", "Não foi possível validar a sessão agora. Nada foi lido.");
  }
  if (!auth.ok)
    return auth.reason === "no_profile"
      ? failure("forbidden", "Esta conta não está vinculada a uma organização.")
      : failure("unauthenticated", "Sessão inválida ou expirada. Entre novamente.");
  return auth.membership;
}

async function licenseFor(deps: AftDeps, orgId: string): Promise<boolean | AftFailure> {
  try {
    const state = await resolve.license(deps, orgId);
    // Falha de leitura nunca vira "sem licença" silencioso para o RH: é indisponibilidade.
    if (state === "unavailable")
      return failure("backend", "A licença AFT da organização não pôde ser lida agora.");
    return state === "licensed";
  } catch {
    return failure("backend", "A licença AFT da organização não pôde ser lida agora.");
  }
}

const isFailure = (x: unknown): x is AftFailure =>
  typeof x === "object" && x !== null && (x as { ok?: unknown }).ok === false;

// ─── Comandos ─────────────────────────────────────────────────────────────────

const id = z.string().trim().min(1).max(120);
const editionInput = z
  .object({
    id,
    activityRef: id,
    version: z.number().int().positive(),
    digest: z.string().regex(/^[A-Za-z0-9._:-]{3,128}$/),
    format: z.literal("text"),
    title: z.string().trim().min(1).max(160),
    summary: z.string().trim().min(1).max(600),
    assets: z.array(id).max(20),
    editorial: z
      .object({ notes: z.string().max(4000), answerKey: z.string().max(4000).optional() })
      .strict(),
  })
  .strict();
const time = z.number().int().nonnegative();
const commandSchema = z.discriminatedUnion("op", [
  z.object({ op: z.literal("register_aft"), edition: editionInput }).strict(),
  z.object({ op: z.literal("submit_internal"), edition: editionInput }).strict(),
  z
    .object({ op: z.literal("approve"), editionId: id, digest: z.string().min(3), through: time })
    .strict(),
  z
    .object({ op: z.literal("suspend"), editionId: id, reason: z.string().trim().min(1).max(500) })
    .strict(),
  z.object({ op: z.literal("select"), editionId: id }).strict(),
  z
    .object({
      op: z.literal("distribute"),
      editionId: id,
      digest: z.string().min(3),
      roles: z.array(z.string().trim().min(1).max(60)).min(1).max(12),
      from: time,
      until: time,
    })
    .strict(),
  z.object({ op: z.literal("withdraw"), distributionId: id }).strict(),
]);
/** `.strict()`: organização, papel, autor ou horário do servidor enviados pelo cliente são recusados. */
export const aftCommandInput = z
  .object({
    accessToken: z.string().min(10).optional(),
    actingAs: z.enum(["member", "origin"]),
    requestId: z.string().uuid(),
    expectedRevision: z.number().int().nonnegative(),
    command: commandSchema,
  })
  .strict();

export type AftCommandOutcome = { ok: true; revision: number; id?: string } | AftFailure;

export async function runAftCommand(
  input: unknown,
  deps: AftDeps = {},
): Promise<AftCommandOutcome> {
  const parsed = aftCommandInput.safeParse(input);
  if (!parsed.success) return failure("invalid", "Pedido inválido. Nada foi alterado.");
  const { accessToken, actingAs, requestId, expectedRevision, command } = parsed.data;
  const ctx = await context(deps);
  if (isFailure(ctx)) return ctx;

  let actor: Actor;
  let aftLicensed = false;
  if (actingAs === "origin") {
    if (!accessToken) return failure("unauthenticated", "Entre com a sua conta para continuar.");
    const origin = await resolve.origin(deps, accessToken).catch(() => null);
    if (!origin)
      return failure("backend", "Não foi possível validar a sessão agora. Nada foi alterado.");
    if (!origin.authorized) return failure("forbidden", "Somente a origem IFT executa esta ação.");
    actor = { kind: "origin", userId: origin.userId };
  } else {
    const member = await memberOf(deps, accessToken);
    if (isFailure(member)) return member;
    actor = { kind: "member", ...member };
    const lic = await licenseFor(deps, member.orgId);
    if (isFailure(lic)) return lic;
    aftLicensed = lic;
  }

  const envelope: Envelope = { requestId, expectedRevision, command };
  try {
    // Decide sobre o estado lido (catálogo + a própria organização) e grava por compare-and-swap:
    // se algo mudou entre a leitura e a gravação, o banco devolve conflito e nada é escrito.
    const state = await ctx.store.read({
      orgId: actor.kind === "member" ? actor.orgId : undefined,
    });
    const prior = await ctx.store.findRequest(actorKey(actor), requestId);
    if (prior) state.requests[`${actorKey(actor)}:${requestId}`] = prior;
    const plan = planCommand(state, ctx.policy, actor, envelope, {
      now: ctx.now,
      capabilityEnabled: ctx.capabilityEnabled,
      aftLicensed,
    });
    const result: CommandResult =
      plan.kind === "commit" ? await ctx.store.commit(plan.commit) : plan.result;
    if (result.ok) return result;
    if (result.code === "not_found") return failure("denied", result.error, "not_found");
    return failure(result.code, result.error);
  } catch {
    return failure("backend", "A curadoria não pôde ser gravada agora. Nada foi alterado.");
  }
}

// ─── Leituras ─────────────────────────────────────────────────────────────────

async function viewerContext(input: { accessToken?: string }, deps: AftDeps) {
  const ctx = await context(deps);
  if (isFailure(ctx)) return ctx;
  const viewer = await memberOf(deps, input.accessToken);
  if (isFailure(viewer)) return viewer;
  const lic = await licenseFor(deps, viewer.orgId);
  // Para o participante, licença ilegível nega conteúdo AFT, sem afetar o restante da Academia.
  const aftLicensed = isFailure(lic) ? false : lic;
  let state: AftState;
  try {
    state = await ctx.store.read({ orgId: viewer.orgId });
  } catch {
    return failure("backend", "A Academia AFT não pôde ser carregada agora.");
  }
  return { ctx, viewer, state, facts: { now: ctx.now, capabilityEnabled: true, aftLicensed } };
}

export const aftReadInput = z.object({ accessToken: z.string().min(10).optional() }).strict();

/** Um destaque para a pessoa. `highlight: null` = nenhum item elegível (estado distinto de erro). */
export async function readAftFeed(input: unknown, deps: AftDeps = {}) {
  const parsed = aftReadInput.safeParse(input);
  if (!parsed.success) return failure("invalid", "Pedido inválido.");
  const v = await viewerContext(parsed.data, deps);
  if (isFailure(v)) return v;
  return { ok: true as const, highlight: feedHighlight(v.state, v.ctx.policy, v.viewer, v.facts) };
}

export const aftOpenInput = z
  .object({
    accessToken: z.string().min(10).optional(),
    editionId: id,
    purpose: z.enum(["detail", "library"]),
  })
  .strict();

export async function openAftEdition(input: unknown, deps: AftDeps = {}) {
  const parsed = aftOpenInput.safeParse(input);
  if (!parsed.success) return failure("invalid", "Pedido inválido.");
  const v = await viewerContext(parsed.data, deps);
  if (isFailure(v)) return v;
  const access = decideAccess(
    v.state,
    v.ctx.policy,
    v.viewer,
    parsed.data.editionId,
    parsed.data.purpose,
    v.facts,
  );
  if (!access.ok) return failure("denied", DENY_MESSAGES[access.reason], access.reason);
  return { ok: true as const, edition: participantView(v.state.editions[parsed.data.editionId]) };
}

export const aftAssetInput = z
  .object({ accessToken: z.string().min(10).optional(), editionId: id, assetId: id })
  .strict();

/** Autoriza a entrega de um anexo. A entrega em si (URL curta ou proxy) revalida a cada pedido. */
export async function authorizeAftAsset(input: unknown, deps: AftDeps = {}) {
  const parsed = aftAssetInput.safeParse(input);
  if (!parsed.success) return failure("invalid", "Pedido inválido.");
  const v = await viewerContext(parsed.data, deps);
  if (isFailure(v)) return v;
  const { editionId, assetId } = parsed.data;
  const access = decideAccess(
    v.state,
    v.ctx.policy,
    v.viewer,
    editionId,
    "media",
    v.facts,
    assetId,
  );
  if (!access.ok) return failure("denied", DENY_MESSAGES[access.reason], access.reason);
  return { ok: true as const, editionId, assetId };
}

/** Visão do RH com papel de distribuição. Sem dados de pessoas nem de outras organizações. */
export async function readAftCuration(input: unknown, deps: AftDeps = {}) {
  const parsed = aftReadInput.safeParse(input);
  if (!parsed.success) return failure("invalid", "Pedido inválido.");
  const ctx = await context(deps);
  if (isFailure(ctx)) return ctx;
  const viewer = await memberOf(deps, parsed.data.accessToken);
  if (isFailure(viewer)) return viewer;
  if (!ctx.policy.distributorRoles.has(viewer.role))
    return failure("forbidden", "A curadoria da Academia é conduzida pelo RH da organização.");
  const lic = await licenseFor(deps, viewer.orgId);
  if (isFailure(lic)) return lic;
  try {
    const state = await ctx.store.read({ orgId: viewer.orgId });
    return {
      ok: true as const,
      ...curationView(state, viewer.orgId, { now: ctx.now, aftLicensed: lic }),
    };
  } catch {
    return failure("backend", "A curadoria não pôde ser carregada agora.");
  }
}

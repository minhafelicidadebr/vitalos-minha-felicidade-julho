// AFT · curadoria e distribuição — motor puro (sem I/O, sem React, sem src/domain).
//
// Duas decisões independentes: a APROVAÇÃO editorial fixa a edição (hash) e é dada pela origem
// (IFT para o catálogo AFT; revisor distinto do autor para material interno). A DISTRIBUIÇÃO escolhe
// organização, público e janela e é do RH com papel de distribuição. Uma nunca implica a outra.
//
// Toda leitura passa por `decideAccess`, com fatos do servidor (relógio, licença, capacidade e
// vínculo). Nada aqui confia em organização, papel ou horário vindos do cliente.
//
// Extensível sem antecipar: `format` e `assets` acomodam vídeo e artigos vivos depois; nesta fatia só
// existe "text". Conclusão, reconhecimento, família e escolas NÃO são modelados aqui.

export type Format = "text";
export type Origin = { kind: "aft" } | { kind: "org"; orgId: string };

export type Actor =
  | { kind: "member"; userId: string; orgId: string; role: string }
  | { kind: "origin"; userId: string } // operador da origem IFT (administrador de plataforma)
  | { kind: "system"; id: string }; // FlorêncIA ou trabalhador assíncrono: sugere, nunca decide

export interface Edition {
  id: string;
  activityRef: string; // experiência existente (ex.: "ciencia:radar")
  version: number;
  digest: string;
  origin: Origin;
  format: Format;
  title: string;
  summary: string;
  assets: readonly string[]; // ids de anexos servidos só após decideAccess("media")
  authorId: string;
  /** Projeção editorial reservada: nunca sai para o participante. */
  editorial: { notes: string; answerKey?: string };
}

export type EditionEvent =
  | {
      kind: "approve";
      editionId: string;
      digest: string;
      reviewerId: string;
      at: number;
      through: number;
    }
  | { kind: "suspend"; editionId: string; actorId: string; at: number; reason: string };

export interface Distribution {
  id: string;
  orgId: string;
  editionId: string;
  digest: string;
  roles: readonly string[];
  from: number; // inclusivo
  until: number; // exclusivo
  createdBy: string;
  createdAt: number;
  withdrawnAt?: number;
  withdrawnBy?: string;
}

export interface AftState {
  revisions: Record<string, number>; // escopo "catalog" ou "org:<id>"
  editions: Record<string, Edition>;
  events: EditionEvent[];
  selections: Record<string, readonly string[]>; // orgId → editionIds
  distributions: Distribution[];
  requests: Record<string, { fingerprint: string; result: CommandResult }>;
}

export interface AftPolicy {
  /** Papéis que distribuem na própria organização (RH). Vem do servidor. */
  distributorRoles: ReadonlySet<string>;
  /** Papéis que podem enviar material interno. Vazio = desligado. */
  authorRoles: ReadonlySet<string>;
  /** Papéis que revisam material interno. Vazio = desligado. */
  reviewerRoles: ReadonlySet<string>;
}

export const emptyAftState = (): AftState => ({
  revisions: {},
  editions: {},
  events: [],
  selections: {},
  distributions: [],
  requests: {},
});

// ─── Estado da edição ─────────────────────────────────────────────────────────

export type EditionStatus = "not_found" | "review" | "approved" | "suspended" | "expired";

export function editionStatus(state: AftState, editionId: string, now: number): EditionStatus {
  const edition = state.editions[editionId];
  if (!edition) return "not_found";
  const own = state.events.filter((e) => e.editionId === editionId);
  // Suspensão é terminal para a edição: retomar exige nova versão revisada.
  if (own.some((e) => e.kind === "suspend")) return "suspended";
  const approvals = own.filter(
    (e): e is Extract<EditionEvent, { kind: "approve" }> =>
      e.kind === "approve" && e.digest === edition.digest,
  );
  const last = approvals.at(-1);
  if (!last) return "review";
  return now < last.through ? "approved" : "expired";
}

// ─── Acesso ───────────────────────────────────────────────────────────────────

export type Purpose = "feed" | "detail" | "media" | "library" | "reviewer_preview";
export type DenyReason =
  | "disabled"
  | "not_found"
  | "unlicensed"
  | "not_approved"
  | "suspended"
  | "expired"
  | "withdrawn"
  | "outside_window"
  | "not_in_audience";

export interface Viewer {
  userId: string;
  orgId: string;
  role: string;
}
export interface AccessFacts {
  now: number;
  capabilityEnabled: boolean;
  /** Licença AFT da organização do VIEWER, lida no servidor. */
  aftLicensed: boolean;
}
export type Access = { ok: true; distribution?: Distribution } | { ok: false; reason: DenyReason };

export function decideAccess(
  state: AftState,
  policy: AftPolicy,
  viewer: Viewer,
  editionId: string,
  purpose: Purpose,
  facts: AccessFacts,
  assetId?: string,
): Access {
  if (!facts.capabilityEnabled) return { ok: false, reason: "disabled" };
  const edition = state.editions[editionId];
  // Material de outra organização é indistinguível de inexistente.
  if (!edition || (edition.origin.kind === "org" && edition.origin.orgId !== viewer.orgId))
    return { ok: false, reason: "not_found" };
  if (edition.origin.kind === "aft" && !facts.aftLicensed)
    return { ok: false, reason: "unlicensed" };
  if (purpose === "media" && (!assetId || !edition.assets.includes(assetId)))
    return { ok: false, reason: "not_found" };

  const status = editionStatus(state, editionId, facts.now);
  if (status === "suspended") return { ok: false, reason: "suspended" };

  if (purpose === "reviewer_preview") {
    if (edition.origin.kind !== "org" || !policy.reviewerRoles.has(viewer.role))
      return { ok: false, reason: "not_found" };
    return { ok: true };
  }
  if (status === "expired") return { ok: false, reason: "expired" };
  if (status !== "approved") return { ok: false, reason: "not_approved" };

  // Biblioteca do catálogo AFT segue a licença; material interno segue a distribuição.
  if (purpose === "library" && edition.origin.kind === "aft") return { ok: true };

  const candidates = state.distributions.filter(
    (d) => d.orgId === viewer.orgId && d.editionId === editionId && d.digest === edition.digest,
  );
  if (candidates.length === 0) return { ok: false, reason: "not_found" };
  const live = candidates.filter((d) => d.withdrawnAt === undefined);
  if (live.length === 0) return { ok: false, reason: "withdrawn" };
  const audience = live.filter((d) => d.roles.includes(viewer.role));
  if (audience.length === 0) return { ok: false, reason: "not_in_audience" };
  const open = audience.filter((d) => d.from <= facts.now && facts.now < d.until);
  if (open.length === 0) return { ok: false, reason: "outside_window" };
  return { ok: true, distribution: open.sort(byClosingThenId)[0] };
}

function byClosingThenId(a: Distribution, b: Distribution) {
  return a.until - b.until || a.id.localeCompare(b.id);
}

/** Projeção do participante: sem notas editoriais, gabaritos, autoria ou hash. */
export interface ParticipantEdition {
  id: string;
  activityRef: string;
  title: string;
  summary: string;
  format: Format;
  origin: "aft" | "org";
  version: number;
}
export function participantView(edition: Edition): ParticipantEdition {
  return {
    id: edition.id,
    activityRef: edition.activityRef,
    title: edition.title,
    summary: edition.summary,
    format: edition.format,
    origin: edition.origin.kind,
    version: edition.version,
  };
}

/** Um destaque por vez: filtra antes de ordenar, sem duplicar edição. */
export function feedHighlight(
  state: AftState,
  policy: AftPolicy,
  viewer: Viewer,
  facts: AccessFacts,
): { edition: ParticipantEdition; until: number } | null {
  const eligible = Object.keys(state.editions)
    .map((id) => ({ id, access: decideAccess(state, policy, viewer, id, "feed", facts) }))
    .flatMap(({ id, access }) =>
      access.ok && access.distribution ? [{ id, d: access.distribution }] : [],
    )
    .sort((a, b) => byClosingThenId(a.d, b.d));
  const first = eligible[0];
  return first
    ? { edition: participantView(state.editions[first.id]), until: first.d.until }
    : null;
}

// ─── Comandos ─────────────────────────────────────────────────────────────────

export type Command =
  | {
      op: "register_aft";
      edition: Omit<Edition, "origin" | "authorId" | "version"> & { version: number };
    }
  | {
      op: "submit_internal";
      edition: Omit<Edition, "origin" | "authorId" | "version"> & { version: number };
    }
  | { op: "approve"; editionId: string; digest: string; through: number }
  | { op: "suspend"; editionId: string; reason: string }
  | { op: "select"; editionId: string }
  | {
      op: "distribute";
      editionId: string;
      digest: string;
      roles: readonly string[];
      from: number;
      until: number;
    }
  | { op: "withdraw"; distributionId: string };

export interface Envelope {
  requestId: string;
  expectedRevision: number;
  command: Command;
}
export interface CommandFacts {
  now: number;
  capabilityEnabled: boolean;
  /** Licença AFT da organização do ATOR (membro). */
  aftLicensed: boolean;
}
export type CommandResult =
  | { ok: true; revision: number; id?: string }
  | {
      ok: false;
      code: "disabled" | "forbidden" | "conflict" | "invalid" | "not_found";
      error: string;
    };

const fail = (
  code: Extract<CommandResult, { ok: false }>["code"],
  error: string,
): CommandResult => ({
  ok: false,
  code,
  error,
});

export function actorKey(actor: Actor) {
  return actor.kind === "member"
    ? `m:${actor.orgId}:${actor.userId}`
    : actor.kind === "origin"
      ? `o:${actor.userId}`
      : `s:${actor.id}`;
}

function scopeOf(state: AftState, actor: Actor, command: Command): string | null {
  if (command.op === "register_aft") return "catalog";
  if (command.op === "approve" || command.op === "suspend") {
    const edition = state.editions[command.editionId];
    if (!edition) return null;
    return edition.origin.kind === "aft" ? "catalog" : `org:${edition.origin.orgId}`;
  }
  return actor.kind === "member" ? `org:${actor.orgId}` : null;
}

export type AftMutation =
  | { kind: "edition"; edition: Edition }
  | { kind: "event"; event: EditionEvent }
  | { kind: "selection"; orgId: string; editionId: string; by: string; at: number }
  | { kind: "distribution"; distribution: Distribution }
  | { kind: "withdraw"; id: string; orgId: string; by: string; at: number };

/** Unidade de gravação: compare-and-swap por escopo + guardas, idempotente por ator e pedido. */
export interface AftCommit {
  scope: string;
  expectedRevision: number;
  guards: { scope: string; revision: number }[];
  actorKey: string;
  requestId: string;
  fingerprint: string;
  id: string;
  mutation: AftMutation;
}

export type AftPlan =
  | { kind: "replay"; result: CommandResult }
  | { kind: "reject"; result: Extract<CommandResult, { ok: false }> }
  | { kind: "commit"; commit: AftCommit };

/**
 * Decide um comando sobre o estado lido, sem alterá-lo. Repetir o mesmo requestId com o mesmo corpo
 * devolve o resultado gravado; com outro corpo, conflito. Falhas não consomem o requestId.
 */
export function planCommand(
  state: AftState,
  policy: AftPolicy,
  actor: Actor,
  envelope: Envelope,
  facts: CommandFacts,
): AftPlan {
  const reject = (code: Extract<CommandResult, { ok: false }>["code"], error: string): AftPlan => ({
    kind: "reject",
    result: { ok: false, code, error },
  });
  if (!facts.capabilityEnabled)
    return reject("disabled", "A curadoria AFT está desligada neste ambiente.");
  const key = actorKey(actor);
  const fingerprint = JSON.stringify(envelope);
  const prior = state.requests[`${key}:${envelope.requestId}`];
  if (prior)
    return prior.fingerprint === fingerprint
      ? { kind: "replay", result: prior.result }
      : reject("conflict", "Este pedido já foi usado com outro conteúdo. Recarregue.");
  if (actor.kind === "system")
    return reject(
      "forbidden",
      "A FlorêncIA e os processos automáticos sugerem; não aprovam nem publicam.",
    );

  const scope = scopeOf(state, actor, envelope.command);
  if (!scope) return reject("not_found", "Edição indisponível.");
  const current = state.revisions[scope] ?? 0;
  if (envelope.expectedRevision !== current)
    return reject("conflict", "A curadoria mudou desde a sua última leitura. Recarregue.");

  const outcome = execute(state, policy, actor, envelope.command, facts, envelope.requestId);
  if (!outcome.ok) return { kind: "reject", result: outcome };
  return {
    kind: "commit",
    commit: {
      scope,
      expectedRevision: current,
      guards: (outcome.guards ?? []).map((g) => ({ scope: g, revision: state.revisions[g] ?? 0 })),
      actorKey: key,
      requestId: envelope.requestId,
      fingerprint,
      id: outcome.id,
      mutation: outcome.mutation,
    },
  };
}

/**
 * Grava um commit no estado (referência do contrato do banco: mesma semântica do RPC aft_commit).
 * Revisão do escopo ou de uma guarda divergente → conflito, sem efeito.
 */
export function applyCommit(state: AftState, commit: AftCommit): CommandResult {
  const key = `${commit.actorKey}:${commit.requestId}`;
  const prior = state.requests[key];
  if (prior)
    return prior.fingerprint === commit.fingerprint
      ? prior.result
      : fail("conflict", "Este pedido já foi usado com outro conteúdo. Recarregue.");
  const current = state.revisions[commit.scope] ?? 0;
  const stale =
    current !== commit.expectedRevision ||
    commit.guards.some((g) => (state.revisions[g.scope] ?? 0) !== g.revision);
  if (stale) return fail("conflict", "A curadoria mudou desde a sua última leitura. Recarregue.");
  const m = commit.mutation;
  switch (m.kind) {
    case "edition":
      if (state.editions[m.edition.id]) return fail("conflict", "Edição já cadastrada.");
      state.editions[m.edition.id] = m.edition;
      break;
    case "event":
      state.events.push(m.event);
      break;
    case "selection":
      state.selections[m.orgId] = [...(state.selections[m.orgId] ?? []), m.editionId];
      break;
    case "distribution":
      if (state.distributions.some((d) => d.id === m.distribution.id))
        return fail("conflict", "Publicação já registrada.");
      state.distributions.push(m.distribution);
      break;
    case "withdraw": {
      const d = state.distributions.find((x) => x.id === m.id && x.orgId === m.orgId);
      if (!d || d.withdrawnAt !== undefined) return fail("conflict", "Publicação já retirada.");
      d.withdrawnAt = m.at;
      d.withdrawnBy = m.by;
      break;
    }
  }
  const revision = current + 1;
  state.revisions[commit.scope] = revision;
  const result: CommandResult = { ok: true, revision, id: commit.id };
  state.requests[key] = { fingerprint: commit.fingerprint, result };
  return result;
}

/** Planeja e grava no mesmo estado (uso em memória e nos testes). */
export function applyCommand(
  state: AftState,
  policy: AftPolicy,
  actor: Actor,
  envelope: Envelope,
  facts: CommandFacts,
): CommandResult {
  const plan = planCommand(state, policy, actor, envelope, facts);
  return plan.kind === "commit" ? applyCommit(state, plan.commit) : plan.result;
}

type Exec =
  | { ok: true; id: string; mutation: AftMutation; guards?: string[] }
  | Extract<CommandResult, { ok: false }>;
const deny = (code: Extract<CommandResult, { ok: false }>["code"], error: string): Exec => ({
  ok: false,
  code,
  error,
});

function execute(
  state: AftState,
  policy: AftPolicy,
  actor: Exclude<Actor, { kind: "system" }>,
  c: Command,
  facts: CommandFacts,
  requestId: string,
): Exec {
  const { now } = facts;
  switch (c.op) {
    case "register_aft": {
      if (actor.kind !== "origin")
        return deny("forbidden", "Só a origem IFT cadastra o catálogo AFT.");
      if (state.editions[c.edition.id])
        return deny("conflict", "Edição já cadastrada. Correção exige nova versão.");
      const edition: Edition = { ...c.edition, origin: { kind: "aft" }, authorId: actor.userId };
      return { ok: true, id: edition.id, mutation: { kind: "edition", edition } };
    }
    case "submit_internal": {
      if (actor.kind !== "member" || !policy.authorRoles.has(actor.role))
        return deny("forbidden", "Envio de material interno não habilitado para este papel.");
      if (state.editions[c.edition.id])
        return deny("conflict", "Edição já cadastrada. Correção exige nova versão.");
      const edition: Edition = {
        ...c.edition,
        origin: { kind: "org", orgId: actor.orgId },
        authorId: actor.userId,
      };
      return { ok: true, id: edition.id, mutation: { kind: "edition", edition } };
    }
    case "approve": {
      const edition = state.editions[c.editionId];
      if (!edition || !visibleToActor(edition, actor))
        return deny("not_found", "Edição indisponível.");
      if (edition.origin.kind === "aft") {
        if (actor.kind !== "origin")
          return deny("forbidden", "A aprovação do catálogo AFT é do IFT. O RH distribui.");
      } else if (actor.kind !== "member" || !policy.reviewerRoles.has(actor.role)) {
        return deny("forbidden", "Revisão de material interno não habilitada para este papel.");
      }
      if (actor.userId === edition.authorId)
        return deny("forbidden", "Autor e revisor precisam ser pessoas distintas.");
      if (c.digest !== edition.digest)
        return deny("conflict", "O conteúdo mudou desde a revisão. Recarregue.");
      const status = editionStatus(state, edition.id, now);
      if (status === "suspended")
        return deny("conflict", "Edição suspensa. Revise uma nova versão.");
      if (!(c.through > now))
        return deny("invalid", "Validade da revisão precisa terminar no futuro.");
      const event: EditionEvent = {
        kind: "approve",
        editionId: edition.id,
        digest: c.digest,
        reviewerId: actor.userId,
        at: now,
        through: c.through,
      };
      return { ok: true, id: edition.id, mutation: { kind: "event", event } };
    }
    case "suspend": {
      const edition = state.editions[c.editionId];
      if (!edition || !visibleToActor(edition, actor))
        return deny("not_found", "Edição indisponível.");
      const allowed =
        edition.origin.kind === "aft"
          ? actor.kind === "origin"
          : actor.kind === "member" &&
            (policy.reviewerRoles.has(actor.role) || policy.distributorRoles.has(actor.role));
      if (!allowed) return deny("forbidden", "Suspender esta edição cabe à sua origem.");
      if (!c.reason.trim()) return deny("invalid", "Informe o motivo da suspensão.");
      const event: EditionEvent = {
        kind: "suspend",
        editionId: edition.id,
        actorId: actor.userId,
        at: now,
        reason: c.reason,
      };
      return { ok: true, id: edition.id, mutation: { kind: "event", event } };
    }
    case "select":
    case "distribute": {
      if (actor.kind !== "member" || !policy.distributorRoles.has(actor.role))
        return deny("forbidden", "Selecionar e publicar cabe ao RH da organização.");
      const edition = state.editions[c.editionId];
      if (!edition || !visibleToActor(edition, actor))
        return deny("not_found", "Edição indisponível.");
      if (edition.origin.kind === "aft" && !facts.aftLicensed)
        return deny("forbidden", "A organização não tem licença AFT vigente.");
      const status = editionStatus(state, edition.id, now);
      if (status !== "approved") return deny("conflict", `Edição não está aprovada (${status}).`);
      const selected = state.selections[actor.orgId] ?? [];
      if (c.op === "select") {
        if (selected.includes(edition.id)) return deny("conflict", "Edição já selecionada.");
        return {
          ok: true,
          id: edition.id,
          mutation: {
            kind: "selection",
            orgId: actor.orgId,
            editionId: edition.id,
            by: actor.userId,
            at: now,
          },
          guards: edition.origin.kind === "aft" ? ["catalog"] : [],
        };
      }
      if (!selected.includes(edition.id))
        return deny("conflict", "Selecione a edição antes de publicar.");
      if (c.digest !== edition.digest)
        return deny("conflict", "O conteúdo mudou desde a seleção. Recarregue.");
      const roles = [...new Set(c.roles)].filter((r) => r.trim());
      if (roles.length === 0) return deny("invalid", "Escolha ao menos um público.");
      if (!(c.from < c.until) || !(c.until > now))
        return deny("invalid", "Janela de publicação inválida.");
      const distribution: Distribution = {
        id: `dist-${requestId}`,
        orgId: actor.orgId,
        editionId: edition.id,
        digest: edition.digest,
        roles,
        from: c.from,
        until: c.until,
        createdBy: actor.userId,
        createdAt: now,
      };
      return {
        ok: true,
        id: distribution.id,
        mutation: { kind: "distribution", distribution },
        // A publicação vale para o estado editorial lido: suspensão concorrente no catálogo a derruba.
        guards: edition.origin.kind === "aft" ? ["catalog"] : [],
      };
    }
    case "withdraw": {
      if (actor.kind !== "member" || !policy.distributorRoles.has(actor.role))
        return deny("forbidden", "Retirar publicação cabe ao RH da organização.");
      const d = state.distributions.find(
        (x) => x.id === c.distributionId && x.orgId === actor.orgId,
      );
      if (!d) return deny("not_found", "Publicação indisponível.");
      if (d.withdrawnAt !== undefined) return deny("conflict", "Publicação já retirada.");
      return {
        ok: true,
        id: d.id,
        mutation: { kind: "withdraw", id: d.id, orgId: actor.orgId, by: actor.userId, at: now },
      };
    }
  }
}

function visibleToActor(edition: Edition, actor: Exclude<Actor, { kind: "system" }>) {
  if (edition.origin.kind === "aft") return true;
  return actor.kind === "member" && actor.orgId === edition.origin.orgId;
}

/** Visão do RH: o que a organização pode curar, sem dados de outras organizações nem de pessoas. */
export function curationView(
  state: AftState,
  orgId: string,
  facts: Pick<AccessFacts, "now" | "aftLicensed">,
) {
  const editions = Object.values(state.editions)
    .filter((e) => (e.origin.kind === "aft" ? facts.aftLicensed : e.origin.orgId === orgId))
    .map((e) => ({
      ...participantView(e),
      digest: e.digest,
      status: editionStatus(state, e.id, facts.now),
      selected: (state.selections[orgId] ?? []).includes(e.id),
    }));
  const distributions = state.distributions
    .filter((d) => d.orgId === orgId)
    .map(({ id, editionId, roles, from, until, withdrawnAt }) => ({
      id,
      editionId,
      roles: [...roles],
      from,
      until,
      // "Ativa" resulta da política atual, não do agendamento: edição suspensa ou vencida bloqueia.
      state:
        withdrawnAt !== undefined
          ? "withdrawn"
          : editionStatus(state, editionId, facts.now) !== "approved"
            ? "blocked"
            : facts.now < from
              ? "scheduled"
              : facts.now < until
                ? "active"
                : "ended",
    }));
  return { revision: state.revisions[`org:${orgId}`] ?? 0, editions, distributions };
}

// AFT · contrato de armazenamento da curadoria.
//
// Uma interface, duas implementações com a MESMA semântica, provada pelos mesmos testes:
//   - memória: `applyCommit` do motor, serializado;
//   - banco: RPCs `aft_read`, `aft_find_request` e `aft_commit`
//     (supabase/migrations/20261215120000_aft_curation.sql). O codec abaixo é o formato exato delas.
// A migration está na branch, mas não foi aplicada em nenhum ambiente compartilhado.
import {
  applyCommit,
  emptyAftState,
  type AftCommit,
  type AftState,
  type CommandResult,
  type Edition,
  type EditionEvent,
} from "@/engine/academia/aft-curation";

export interface AftStore {
  /** Estado do catálogo AFT + o da organização pedida (nunca o de outras). Sem `requests`. */
  read(scope: { orgId?: string }): Promise<AftState>;
  findRequest(
    actorKey: string,
    requestId: string,
  ): Promise<{ fingerprint: string; result: CommandResult } | null>;
  /** Compare-and-swap atômico por escopo e guardas, idempotente por ator e pedido. */
  commit(commit: AftCommit): Promise<CommandResult>;
}

/** Projeção por organização: catálogo AFT de todos; material, seleção e distribuição só da própria. */
export function scopeState(state: AftState, orgId: string | undefined): AftState {
  const own = (o: string) => orgId !== undefined && o === orgId;
  const editions = Object.fromEntries(
    Object.entries(state.editions).filter(
      ([, e]) => e.origin.kind === "aft" || own(e.origin.orgId),
    ),
  );
  return {
    revisions: Object.fromEntries(
      Object.entries(state.revisions).filter(
        ([k]) => k === "catalog" || (orgId !== undefined && k === `org:${orgId}`),
      ),
    ),
    editions,
    events: state.events.filter((e) => editions[e.editionId]),
    selections:
      orgId !== undefined && state.selections[orgId] ? { [orgId]: state.selections[orgId] } : {},
    distributions: state.distributions.filter((d) => own(d.orgId)),
    requests: {},
  };
}

export function createMemoryAftStore(initial: AftState = emptyAftState()): AftStore {
  const state = structuredClone(initial);
  let queue: Promise<unknown> = Promise.resolve();
  const serial = <R>(fn: () => R): Promise<R> => {
    const run = queue.then(fn);
    queue = run.catch(() => undefined);
    return run;
  };
  return {
    read: ({ orgId }) => serial(() => structuredClone(scopeState(state, orgId))),
    findRequest: (actorKey, requestId) =>
      serial(() => structuredClone(state.requests[`${actorKey}:${requestId}`] ?? null)),
    commit: (commit) => serial(() => applyCommit(state, structuredClone(commit))),
  };
}

// ─── Codec das RPCs (snake_case, horários ISO) ────────────────────────────────

const iso = (ms: number) => new Date(ms).toISOString();
const ms = (v: string) => {
  const t = Date.parse(v);
  if (Number.isNaN(t)) throw new Error("aft_snapshot_invalid_time");
  return t;
};

export interface AftSnapshotRow {
  revisions: { scope: string; revision: number }[];
  editions: {
    id: string;
    activity_ref: string;
    version: number;
    digest: string;
    origin_org_id: string | null;
    format: "text";
    title: string;
    summary: string;
    assets: string[];
    author_id: string;
    editorial: Edition["editorial"];
  }[];
  events: {
    edition_id: string;
    kind: "approve" | "suspend";
    digest: string | null;
    actor_id: string;
    through: string | null;
    reason: string | null;
    at: string;
  }[];
  selections: { org_id: string; edition_id: string }[];
  distributions: {
    id: string;
    org_id: string;
    edition_id: string;
    digest: string;
    roles: string[];
    starts_at: string;
    ends_at: string;
    created_by: string;
    created_at: string;
    withdrawn_at: string | null;
    withdrawn_by: string | null;
  }[];
}

/** Resposta de `aft_read(p_org)` → estado do motor. Linha malformada derruba a leitura inteira. */
export function stateFromSnapshot(row: AftSnapshotRow): AftState {
  const state = emptyAftState();
  for (const r of row.revisions) state.revisions[r.scope] = r.revision;
  for (const e of row.editions)
    state.editions[e.id] = {
      id: e.id,
      activityRef: e.activity_ref,
      version: e.version,
      digest: e.digest,
      origin: e.origin_org_id ? { kind: "org", orgId: e.origin_org_id } : { kind: "aft" },
      format: e.format,
      title: e.title,
      summary: e.summary,
      assets: e.assets,
      authorId: e.author_id,
      editorial: e.editorial,
    };
  for (const v of row.events) {
    if (v.kind === "approve") {
      if (!v.digest || !v.through) throw new Error("aft_snapshot_invalid_event");
      state.events.push({
        kind: "approve",
        editionId: v.edition_id,
        digest: v.digest,
        reviewerId: v.actor_id,
        at: ms(v.at),
        through: ms(v.through),
      });
    } else {
      state.events.push({
        kind: "suspend",
        editionId: v.edition_id,
        actorId: v.actor_id,
        at: ms(v.at),
        reason: v.reason ?? "",
      });
    }
  }
  for (const s of row.selections)
    state.selections[s.org_id] = [...(state.selections[s.org_id] ?? []), s.edition_id];
  for (const d of row.distributions)
    state.distributions.push({
      id: d.id,
      orgId: d.org_id,
      editionId: d.edition_id,
      digest: d.digest,
      roles: d.roles,
      from: ms(d.starts_at),
      until: ms(d.ends_at),
      createdBy: d.created_by,
      createdAt: ms(d.created_at),
      ...(d.withdrawn_at
        ? { withdrawnAt: ms(d.withdrawn_at), withdrawnBy: d.withdrawn_by ?? "" }
        : {}),
    });
  return state;
}

/** Estado do motor → formato de `aft_read` (usado nos testes de contrato e na conferência da RPC). */
export function snapshotFromState(state: AftState): AftSnapshotRow {
  return {
    revisions: Object.entries(state.revisions).map(([scope, revision]) => ({ scope, revision })),
    editions: Object.values(state.editions).map((e) => ({
      id: e.id,
      activity_ref: e.activityRef,
      version: e.version,
      digest: e.digest,
      origin_org_id: e.origin.kind === "org" ? e.origin.orgId : null,
      format: e.format,
      title: e.title,
      summary: e.summary,
      assets: [...e.assets],
      author_id: e.authorId,
      editorial: e.editorial,
    })),
    events: state.events.map(eventRow),
    selections: Object.entries(state.selections).flatMap(([org_id, ids]) =>
      ids.map((edition_id) => ({ org_id, edition_id })),
    ),
    distributions: state.distributions.map((d) => ({
      id: d.id,
      org_id: d.orgId,
      edition_id: d.editionId,
      digest: d.digest,
      roles: [...d.roles],
      starts_at: iso(d.from),
      ends_at: iso(d.until),
      created_by: d.createdBy,
      created_at: iso(d.createdAt),
      withdrawn_at: d.withdrawnAt !== undefined ? iso(d.withdrawnAt) : null,
      withdrawn_by: d.withdrawnBy ?? null,
    })),
  };
}

function eventRow(e: EditionEvent): AftSnapshotRow["events"][number] {
  return e.kind === "approve"
    ? {
        edition_id: e.editionId,
        kind: "approve",
        digest: e.digest,
        actor_id: e.reviewerId,
        through: iso(e.through),
        reason: null,
        at: iso(e.at),
      }
    : {
        edition_id: e.editionId,
        kind: "suspend",
        digest: null,
        actor_id: e.actorId,
        through: null,
        reason: e.reason,
        at: iso(e.at),
      };
}

export interface AftCommitArgs {
  p_scope: string;
  p_expected: number;
  p_guards: { scope: string; revision: number }[];
  p_actor_key: string;
  p_request_id: string;
  p_fingerprint: string;
  p_id: string;
  p_mutation: { table: string; op: "insert" | "withdraw"; row: Record<string, unknown> };
}

/** Commit do motor → argumentos de `aft_commit`. */
export function commitToRpcArgs(c: AftCommit): AftCommitArgs {
  const m = c.mutation;
  const snapshot = (state: AftState) => snapshotFromState(state);
  let mutation: AftCommitArgs["p_mutation"];
  switch (m.kind) {
    case "edition":
      mutation = {
        table: "aft_editions",
        op: "insert",
        row: snapshot({ ...emptyAftState(), editions: { [m.edition.id]: m.edition } }).editions[0],
      };
      break;
    case "event":
      mutation = { table: "aft_edition_events", op: "insert", row: eventRow(m.event) };
      break;
    case "selection":
      mutation = {
        table: "aft_selections",
        op: "insert",
        row: {
          org_id: m.orgId,
          edition_id: m.editionId,
          selected_by: m.by,
          selected_at: iso(m.at),
        },
      };
      break;
    case "distribution":
      mutation = {
        table: "aft_distributions",
        op: "insert",
        row: snapshot({ ...emptyAftState(), distributions: [m.distribution] }).distributions[0],
      };
      break;
    case "withdraw":
      mutation = {
        table: "aft_distributions",
        op: "withdraw",
        row: { id: m.id, org_id: m.orgId, withdrawn_by: m.by, withdrawn_at: iso(m.at) },
      };
      break;
  }
  return {
    p_scope: c.scope,
    p_expected: c.expectedRevision,
    p_guards: c.guards,
    p_actor_key: c.actorKey,
    p_request_id: c.requestId,
    p_fingerprint: c.fingerprint,
    p_id: c.id,
    p_mutation: mutation,
  };
}

/** Argumentos de `aft_commit` → commit do motor (lado do banco simulado nos testes de contrato). */
export function commitFromRpcArgs(a: AftCommitArgs): AftCommit {
  const row = a.p_mutation.row as never;
  let mutation: AftCommit["mutation"];
  const one = (partial: Partial<AftSnapshotRow>) =>
    stateFromSnapshot({
      revisions: [],
      editions: [],
      events: [],
      selections: [],
      distributions: [],
      ...partial,
    });
  switch (a.p_mutation.table) {
    case "aft_editions":
      mutation = { kind: "edition", edition: Object.values(one({ editions: [row] }).editions)[0] };
      break;
    case "aft_edition_events":
      mutation = { kind: "event", event: one({ events: [row] }).events[0] };
      break;
    case "aft_selections": {
      const r = a.p_mutation.row as {
        org_id: string;
        edition_id: string;
        selected_by: string;
        selected_at: string;
      };
      mutation = {
        kind: "selection",
        orgId: r.org_id,
        editionId: r.edition_id,
        by: r.selected_by,
        at: ms(r.selected_at),
      };
      break;
    }
    case "aft_distributions":
      if (a.p_mutation.op === "withdraw") {
        const r = a.p_mutation.row as {
          id: string;
          org_id: string;
          withdrawn_by: string;
          withdrawn_at: string;
        };
        mutation = {
          kind: "withdraw",
          id: r.id,
          orgId: r.org_id,
          by: r.withdrawn_by,
          at: ms(r.withdrawn_at),
        };
      } else
        mutation = {
          kind: "distribution",
          distribution: one({ distributions: [row] }).distributions[0],
        };
      break;
    default:
      throw new Error("aft_mutation_invalid");
  }
  return {
    scope: a.p_scope,
    expectedRevision: a.p_expected,
    guards: a.p_guards,
    actorKey: a.p_actor_key,
    requestId: a.p_request_id,
    fingerprint: a.p_fingerprint,
    id: a.p_id,
    mutation,
  };
}

// ─── Store do banco ───────────────────────────────────────────────────────────

/** Cliente mínimo (service role). Injetável nos testes; nunca importado por código de cliente. */
export interface AftRpcClient {
  rpc(fn: string, args: Record<string, unknown>): PromiseLike<{ data: unknown; error: unknown }>;
}

const commandResultShape = (x: unknown): x is CommandResult =>
  typeof x === "object" &&
  x !== null &&
  ((x as { ok?: unknown }).ok === true
    ? typeof (x as { revision?: unknown }).revision === "number"
    : (x as { ok?: unknown }).ok === false && typeof (x as { code?: unknown }).code === "string");

/**
 * Store sobre as RPCs `aft_read`, `aft_find_request` e `aft_commit` (migration
 * 20261215120000_aft_curation). Erro ou resposta fora do formato → exceção: o servidor transforma
 * em "indisponível", nunca em estado vazio.
 */
export function createSupabaseAftStore(client?: AftRpcClient): AftStore {
  const db = async (): Promise<AftRpcClient> =>
    client ??
    ((await import("@/integrations/supabase/client.server"))
      .supabaseAdmin as unknown as AftRpcClient);
  // Nomes literais em cada `.rpc(...)`: `bun run parity` precisa enxergar cada uso e exigir a
  // definição versionada correspondente em supabase/migrations.
  const unwrap = ({ data, error }: { data: unknown; error: unknown }, fn: string) => {
    if (error) throw new Error(`aft_rpc_failed:${fn}`);
    return data;
  };
  return {
    async read({ orgId }) {
      const data = unwrap(
        await (await db()).rpc("aft_read", { p_org: orgId ?? null }),
        "aft_read",
      ) as AftSnapshotRow | null;
      if (!data || !Array.isArray(data.editions)) throw new Error("aft_snapshot_invalid");
      return stateFromSnapshot(data);
    },
    async findRequest(actorKey, requestId) {
      const reply = await (
        await db()
      ).rpc("aft_find_request", {
        p_actor_key: actorKey,
        p_request_id: requestId,
      });
      const data = unwrap(reply, "aft_find_request") as {
        fingerprint?: unknown;
        result?: unknown;
      } | null;
      if (!data) return null;
      if (typeof data.fingerprint !== "string" || !commandResultShape(data.result))
        throw new Error("aft_request_invalid");
      return { fingerprint: data.fingerprint, result: data.result };
    },
    async commit(commit) {
      const data = unwrap(
        await (await db()).rpc("aft_commit", { ...commitToRpcArgs(commit) }),
        "aft_commit",
      );
      if (!commandResultShape(data)) throw new Error("aft_commit_invalid");
      return data;
    },
  };
}

/** Licença AFT da organização, lida de org_module_entitlements (decisão B). Falha → "unavailable". */
export async function readAftLicense(
  orgId: string,
  read?: (orgId: string) => Promise<{ data: { enabled?: unknown } | null; error: unknown }>,
): Promise<"licensed" | "unlicensed" | "unavailable"> {
  try {
    const query =
      read ??
      (async (org: string) => {
        const admin = (await import("@/integrations/supabase/client.server")).supabaseAdmin as any; // eslint-disable-line @typescript-eslint/no-explicit-any
        return admin
          .from("org_module_entitlements")
          .select("enabled")
          .eq("org_id", org)
          .eq("module", "AFT")
          .maybeSingle();
      });
    const { data, error } = await query(orgId);
    if (error) return "unavailable";
    return data?.enabled === true ? "licensed" : "unlicensed";
  } catch {
    return "unavailable";
  }
}

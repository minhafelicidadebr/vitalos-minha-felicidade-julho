// Curadoria da Academia Felicidade para Todos no painel do RH.
// A aprovação do conteúdo é da origem (IFT). Aqui o RH escolhe O QUE distribuir, PARA QUEM e QUANDO,
// e pode retirar. Cada ação vai ao servidor com a revisão lida e um identificador único: se outra
// pessoa mudou a curadoria antes, a ação é recusada e a lista é recarregada.
// Nenhum dado de pessoa aparece aqui: nem participação, nem conclusão, nem respostas.
import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen } from "lucide-react";
import { readAftCurationFn, runAftCommandFn } from "@/lib/api/aft-curation.functions";
import { supabase } from "@/integrations/supabase/client";

type EditionStatus = "not_found" | "review" | "approved" | "suspended" | "expired";
type DistributionState = "withdrawn" | "blocked" | "scheduled" | "active" | "ended";
export interface AftCurationView {
  revision: number;
  editions: {
    id: string;
    title: string;
    summary: string;
    digest: string;
    status: EditionStatus;
    selected: boolean;
  }[];
  distributions: {
    id: string;
    editionId: string;
    roles: string[];
    from: number;
    until: number;
    state: DistributionState;
  }[];
}
type Failure = { ok: false; category: string; error: string };
export type AftCurationOutcome = ({ ok: true } & AftCurationView) | Failure;
export type AftCommandOutcome = { ok: true; revision: number; id?: string } | Failure;
export type AftRhCommand =
  | { op: "select"; editionId: string }
  | {
      op: "distribute";
      editionId: string;
      digest: string;
      roles: string[];
      from: number;
      until: number;
    }
  | { op: "withdraw"; distributionId: string };

export interface AftCurationClient {
  read(accessToken: string): Promise<AftCurationOutcome>;
  run(
    accessToken: string,
    expectedRevision: number,
    command: AftRhCommand,
  ): Promise<AftCommandOutcome>;
}

const defaultClient: AftCurationClient = {
  read: (accessToken) =>
    readAftCurationFn({ data: { accessToken } }) as Promise<AftCurationOutcome>,
  run: (accessToken, expectedRevision, command) =>
    runAftCommandFn({
      data: {
        accessToken,
        actingAs: "member",
        requestId: crypto.randomUUID(),
        expectedRevision,
        command,
      },
    }) as Promise<AftCommandOutcome>,
};
const defaultToken = async () =>
  (await supabase.auth.getSession()).data.session?.access_token ?? null;

const STATUS_LABEL: Record<EditionStatus, string> = {
  approved: "Aprovada pela origem",
  review: "Em revisão pela origem",
  suspended: "Suspensa pela origem",
  expired: "Revisão vencida",
  not_found: "Indisponível",
};
const DIST_LABEL: Record<DistributionState, string> = {
  scheduled: "Agendada",
  active: "No ar",
  ended: "Encerrada",
  withdrawn: "Retirada",
  blocked: "Bloqueada pela origem",
};
const GENERIC = "Não foi possível carregar a curadoria agora.";
const DAY = 86_400_000;
const fmt = (ms: number) =>
  new Date(ms).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  });
/** `datetime-local` ↔ milissegundos no fuso do navegador. */
const toInput = (ms: number) => {
  const d = new Date(ms - new Date(ms).getTimezoneOffset() * 60_000);
  return d.toISOString().slice(0, 16);
};
const fromInput = (v: string) => (v ? new Date(v).getTime() : NaN);

export function AftCurationPanel({
  audienceRoles,
  getAccessToken = defaultToken,
  client = defaultClient,
  now = () => Date.now(),
}: {
  /** Papéis da própria organização, com rótulos do pack (nunca digitados aqui). */
  audienceRoles: { id: string; label: string }[];
  getAccessToken?: () => Promise<string | null>;
  client?: AftCurationClient;
  now?: () => number;
}) {
  const [state, setState] = useState<
    | { kind: "init" }
    | { kind: "loading" }
    | { kind: "hidden" }
    | { kind: "unavailable"; message: string }
    | { kind: "error"; message: string }
    | { kind: "ready"; view: AftCurationView }
  >({ kind: "init" });
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const alive = useRef(true);
  const deps = useRef({ getAccessToken, client });
  deps.current = { getAccessToken, client };

  const load = useCallback(async () => {
    try {
      const token = await deps.current.getAccessToken();
      if (!token)
        return (
          alive.current && setState({ kind: "error", message: "Sessão expirada. Entre novamente." })
        );
      const r = await deps.current.client.read(token);
      if (!alive.current) return;
      if (!r.ok)
        return setState(
          r.category === "disabled"
            ? { kind: "hidden" }
            : r.category === "backend"
              ? { kind: "unavailable", message: r.error }
              : { kind: "error", message: r.error || GENERIC },
        );
      setState({ kind: "ready", view: r });
    } catch {
      if (alive.current) setState({ kind: "error", message: GENERIC });
    }
  }, []);

  useEffect(() => {
    alive.current = true;
    void load();
    return () => {
      alive.current = false;
    };
  }, [load]);

  async function run(command: AftRhCommand, success: string) {
    if (state.kind !== "ready") return;
    setBusy(true);
    setNotice(null);
    try {
      const token = await deps.current.getAccessToken();
      const r = token ? await deps.current.client.run(token, state.view.revision, command) : null;
      setNotice(r?.ok ? success : (r?.error ?? "Sessão expirada. Entre novamente."));
    } catch {
      setNotice("A ação não pôde ser concluída. Nada foi alterado.");
    } finally {
      await load();
      if (alive.current) setBusy(false);
    }
  }

  // Capacidade desligada: o painel do RH não muda até a habilitação.
  // A primeira carga não reserva espaço, para não piscar com a capacidade desligada.
  if (state.kind === "hidden" || state.kind === "init") return null;
  return (
    <section
      aria-label="Curadoria da Academia Felicidade para Todos"
      aria-busy={state.kind === "loading" || busy}
      className="min-w-0 space-y-4 rounded-2xl border border-border/70 bg-card p-5 text-sm shadow-sm [overflow-wrap:anywhere]"
    >
      <header className="space-y-1">
        <h2 className="flex items-center gap-2 font-serif text-xl text-foreground">
          <BookOpen aria-hidden className="size-5 shrink-0 text-primary" />
          Academia Felicidade para Todos
        </h2>
        <p className="text-muted-foreground">
          A aprovação do conteúdo é da origem. Aqui você escolhe o que distribuir, para quem e por
          quanto tempo, e pode retirar a qualquer momento. Abrir uma atividade não conta como
          conclusão.
        </p>
      </header>

      {notice && (
        <p role="status" className="rounded-lg bg-muted px-3 py-2 text-muted-foreground">
          {notice}
        </p>
      )}
      {state.kind === "loading" && (
        <div aria-hidden className="space-y-2">
          <div className="h-5 w-1/2 rounded bg-muted motion-safe:animate-pulse" />
          <div className="h-16 rounded bg-muted motion-safe:animate-pulse" />
        </div>
      )}
      {state.kind === "unavailable" && <p className="text-muted-foreground">{state.message}</p>}
      {state.kind === "error" && (
        <div className="space-y-2">
          <p role="alert" className="text-muted-foreground">
            {state.message}
          </p>
          <button
            type="button"
            onClick={() => {
              setState({ kind: "loading" });
              void load();
            }}
            className="min-h-11 rounded-xl border border-border px-4 font-semibold focus-visible:ring-2 focus-visible:ring-ring"
          >
            Tentar novamente
          </button>
        </div>
      )}
      {state.kind === "ready" && (
        <Ready view={state.view} roles={audienceRoles} busy={busy} now={now} onRun={run} />
      )}
    </section>
  );
}

function Ready({
  view,
  roles,
  busy,
  now,
  onRun,
}: {
  view: AftCurationView;
  roles: { id: string; label: string }[];
  busy: boolean;
  now: () => number;
  onRun: (c: AftRhCommand, success: string) => void;
}) {
  const titles = new Map(view.editions.map((e) => [e.id, e.title]));
  const label = new Map(roles.map((r) => [r.id, r.label]));
  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <h3 className="font-semibold text-foreground">
          Edições disponíveis para a sua organização
        </h3>
        {view.editions.length === 0 ? (
          <p className="text-muted-foreground">
            Nenhuma edição disponível. A licença ou a aprovação da origem ainda não chegou.
          </p>
        ) : (
          <ul className="space-y-3">
            {view.editions.map((e) => (
              <li key={e.id} className="space-y-2 rounded-xl border border-border p-3">
                <p className="text-xs font-semibold text-primary">{STATUS_LABEL[e.status]}</p>
                <p className="font-semibold text-foreground">{e.title}</p>
                <p className="text-muted-foreground">{e.summary}</p>
                {e.status === "approved" && !e.selected && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      onRun(
                        { op: "select", editionId: e.id },
                        "Edição selecionada para a sua organização.",
                      )
                    }
                    className="min-h-11 rounded-xl border border-primary/40 px-4 font-semibold text-primary focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                  >
                    Selecionar edição
                  </button>
                )}
                {e.status === "approved" && e.selected && (
                  <PublishForm edition={e} roles={roles} busy={busy} now={now} onRun={onRun} />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="space-y-3">
        <h3 className="font-semibold text-foreground">Publicações</h3>
        {view.distributions.length === 0 ? (
          <p className="text-muted-foreground">Nada publicado no feed da sua organização.</p>
        ) : (
          <ul className="space-y-2">
            {view.distributions.map((d) => (
              <li
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border p-3"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">
                    {titles.get(d.editionId) ?? d.editionId} · {DIST_LABEL[d.state]}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {d.roles.map((r) => label.get(r) ?? r).join(", ")} · {fmt(d.from)} até{" "}
                    {fmt(d.until)}
                  </p>
                </div>
                {(d.state === "scheduled" || d.state === "active" || d.state === "blocked") && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      onRun(
                        { op: "withdraw", distributionId: d.id },
                        "Publicação retirada. Ela some do feed na próxima consulta.",
                      )
                    }
                    className="min-h-11 rounded-xl border border-border px-4 font-semibold focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                  >
                    Retirar
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function PublishForm({
  edition,
  roles,
  busy,
  now,
  onRun,
}: {
  edition: { id: string; digest: string; title: string };
  roles: { id: string; label: string }[];
  busy: boolean;
  now: () => number;
  onRun: (c: AftRhCommand, success: string) => void;
}) {
  const [picked, setPicked] = useState<string[]>(
    roles.some((r) => r.id === "COLABORADOR") ? ["COLABORADOR"] : [],
  );
  const [from, setFrom] = useState(() => toInput(now()));
  const [until, setUntil] = useState(() => toInput(now() + 7 * DAY));
  const start = fromInput(from);
  const end = fromInput(until);
  const problem =
    picked.length === 0
      ? "Escolha ao menos um público."
      : !(start < end)
        ? "O fim precisa ser depois do início."
        : end <= now()
          ? "O fim precisa estar no futuro."
          : null;
  const id = `aft-publicar-${edition.id}`;
  return (
    <form
      aria-labelledby={id}
      className="space-y-3 rounded-lg bg-muted/50 p-3"
      onSubmit={(ev) => {
        ev.preventDefault();
        if (problem) return;
        onRun(
          {
            op: "distribute",
            editionId: edition.id,
            digest: edition.digest,
            roles: picked,
            from: start,
            until: end,
          },
          "Publicação registrada. O feed mostra o destaque dentro do período escolhido.",
        );
      }}
    >
      <p id={id} className="font-semibold text-foreground">
        Publicar no feed
      </p>
      <fieldset className="space-y-1">
        <legend className="text-xs text-muted-foreground">Para quem</legend>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {roles.map((r) => (
            <label key={r.id} className="flex min-h-11 items-center gap-2">
              <input
                type="checkbox"
                checked={picked.includes(r.id)}
                onChange={(ev) =>
                  setPicked((p) => (ev.target.checked ? [...p, r.id] : p.filter((x) => x !== r.id)))
                }
                className="size-4"
              />
              {r.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="space-y-1">
          <span className="text-xs text-muted-foreground">Início</span>
          <input
            type="datetime-local"
            value={from}
            onChange={(ev) => setFrom(ev.target.value)}
            className="min-h-11 w-full rounded-lg border border-border bg-background px-2"
          />
        </label>
        <label className="space-y-1">
          <span className="text-xs text-muted-foreground">Fim</span>
          <input
            type="datetime-local"
            value={until}
            onChange={(ev) => setUntil(ev.target.value)}
            className="min-h-11 w-full rounded-lg border border-border bg-background px-2"
          />
        </label>
      </div>
      {problem && <p className="text-xs text-muted-foreground">{problem}</p>}
      <button
        type="submit"
        disabled={busy || Boolean(problem)}
        className="min-h-11 rounded-xl bg-primary px-4 font-semibold text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
      >
        Publicar
      </button>
    </form>
  );
}

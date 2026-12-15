// Destaque da Academia Felicidade para Todos no painel do colaborador.
// Um destaque por vez, escolhido pelo RH e aprovado pela origem. O servidor decide a elegibilidade a
// cada leitura e de novo ao abrir: um destaque retirado ou suspenso some na ação seguinte.
// Não registra conclusão nem progresso: abrir não é aprender. Não substitui a próxima ação METE.
// Capacidade desligada → não renderiza nada (a Academia segue igual). Recargas após uma ação
// mostram o estado "carregando"; a primeira carga não reserva espaço.
import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen } from "lucide-react";
import { openAftEditionFn, readAftFeedFn } from "@/lib/api/aft-curation.functions";
import { supabase } from "@/integrations/supabase/client";
import { hrefForActivity } from "./aft-activity";

export interface AftHighlightView {
  edition: { id: string; activityRef: string; title: string; summary: string };
  until: number;
}
type Failure = { ok: false; category: string; error: string; reason?: string };
export type AftFeedOutcome = { ok: true; highlight: AftHighlightView | null } | Failure;
export type AftOpenOutcome = { ok: true; edition: { id: string; activityRef: string } } | Failure;

export interface AftFeedClient {
  feed(accessToken: string): Promise<AftFeedOutcome>;
  open(accessToken: string, editionId: string): Promise<AftOpenOutcome>;
}

const defaultClient: AftFeedClient = {
  feed: (accessToken) => readAftFeedFn({ data: { accessToken } }) as Promise<AftFeedOutcome>,
  open: (accessToken, editionId) =>
    openAftEditionFn({
      data: { accessToken, editionId, purpose: "detail" },
    }) as Promise<AftOpenOutcome>,
};
const defaultToken = async () =>
  (await supabase.auth.getSession()).data.session?.access_token ?? null;

const GENERIC = "Não foi possível carregar o destaque da Academia agora.";

export function AftHighlight({
  getAccessToken = defaultToken,
  client = defaultClient,
  navigate = (href: string) => window.location.assign(href),
}: {
  getAccessToken?: () => Promise<string | null>;
  client?: AftFeedClient;
  navigate?: (href: string) => void;
}) {
  const [state, setState] = useState<
    | { kind: "init" }
    | { kind: "loading" }
    | { kind: "hidden" }
    | { kind: "error"; message: string }
    | { kind: "empty"; notice?: string }
    | { kind: "ready"; view: AftHighlightView; notice?: string }
  >({ kind: "init" });
  const [opening, setOpening] = useState(false);
  const alive = useRef(true);
  const deps = useRef({ getAccessToken, client });
  deps.current = { getAccessToken, client };

  const load = useCallback(async (notice?: string, initial = false) => {
    if (!initial) setState({ kind: "loading" });
    try {
      const token = await deps.current.getAccessToken();
      if (!token) return alive.current && setState({ kind: "hidden" });
      const r = await deps.current.client.feed(token);
      if (!alive.current) return;
      if (!r.ok)
        return setState(
          r.category === "disabled"
            ? { kind: "hidden" }
            : { kind: "error", message: r.error || GENERIC },
        );
      setState(
        r.highlight ? { kind: "ready", view: r.highlight, notice } : { kind: "empty", notice },
      );
    } catch {
      if (alive.current) setState({ kind: "error", message: GENERIC });
    }
  }, []);

  useEffect(() => {
    alive.current = true;
    void load(undefined, true);
    return () => {
      alive.current = false;
    };
  }, [load]);

  async function start(view: AftHighlightView) {
    setOpening(true);
    try {
      const token = await deps.current.getAccessToken();
      const r = token ? await deps.current.client.open(token, view.edition.id) : null;
      const href = r?.ok ? hrefForActivity(r.edition.activityRef) : null;
      if (r?.ok && href) return navigate(href);
      // Retirado, suspenso ou fora da janela entre a leitura e o clique: recarrega com o motivo.
      await load(r && !r.ok ? r.error : "Esta atividade não está disponível agora.");
    } catch {
      await load(GENERIC);
    } finally {
      if (alive.current) setOpening(false);
    }
  }

  // Primeira carga sem placeholder: com a capacidade desligada, o painel não pisca nem muda.
  if (state.kind === "hidden" || state.kind === "init") return null;
  return (
    <section
      aria-label="Destaque da Academia Felicidade para Todos"
      aria-busy={state.kind === "loading"}
      className="min-w-0 rounded-2xl border border-border bg-card p-4 text-sm text-card-foreground shadow-sm [overflow-wrap:anywhere] sm:p-5"
    >
      <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-primary">
        <BookOpen aria-hidden className="size-4 shrink-0" />
        Academia Felicidade para Todos
      </p>
      {state.kind === "loading" && (
        <div className="mt-3 space-y-2" aria-hidden>
          <div className="h-5 w-2/3 rounded bg-muted motion-safe:animate-pulse" />
          <div className="h-4 w-full rounded bg-muted motion-safe:animate-pulse" />
        </div>
      )}
      {(state.kind === "empty" || state.kind === "ready") && state.notice && (
        <p role="status" className="mt-2 rounded-lg bg-muted px-3 py-2 text-muted-foreground">
          {state.notice}
        </p>
      )}
      {state.kind === "error" && (
        <div className="mt-2 space-y-2">
          <p role="alert" className="text-muted-foreground">
            {state.message}
          </p>
          <button
            type="button"
            onClick={() => void load()}
            className="min-h-11 rounded-xl border border-border px-4 font-semibold focus-visible:ring-2 focus-visible:ring-ring"
          >
            Tentar novamente
          </button>
        </div>
      )}
      {state.kind === "empty" && (
        <p className="mt-2 text-muted-foreground">Nenhum destaque da Academia para você agora.</p>
      )}
      {state.kind === "ready" && (
        <div className="mt-2 space-y-2">
          <p className="text-xs text-muted-foreground">Escolha do RH da sua organização</p>
          <h3 className="font-serif text-xl leading-tight">{state.view.edition.title}</h3>
          <p className="text-muted-foreground">{state.view.edition.summary}</p>
          <p className="text-xs text-muted-foreground">
            Disponível até{" "}
            {new Date(state.view.until).toLocaleString("pt-BR", {
              dateStyle: "short",
              timeStyle: "short",
              timeZone: "America/Sao_Paulo",
            })}
          </p>
          <button
            type="button"
            disabled={opening}
            onClick={() => void start(state.view)}
            className="min-h-11 rounded-xl bg-primary px-4 font-semibold text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
          >
            {opening ? "Conferindo acesso…" : "Começar"}
          </button>
        </div>
      )}
    </section>
  );
}

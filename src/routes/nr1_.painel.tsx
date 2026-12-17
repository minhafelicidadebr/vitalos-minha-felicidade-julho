import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { AppShell } from "@/app/shell/AppShell";
import { currentIvoAccessToken } from "@/components/ivo/ivo-session";
import { PainelShell } from "@/components/nr1/painel/PainelShell";
import { PainelTodoModule } from "@/components/nr1/painel/PainelTodoModule";
import { PainelOverview } from "@/components/nr1/painel/PainelOverview";
import { usePainelModules } from "@/components/nr1/painel/use-painel-modules";
import { PAINEL_COPY } from "@/domain/nr1/painel-copy";
import type { PainelGroView } from "@/lib/nr1/painel-gro.contract";
import { loadPainelGroFn, saveGroRiskActionFn } from "@/lib/api/painel-gro.functions";

// Painel do Ciclo GRO (RH e SST designado). Casca com 4 fases e 14 módulos; módulos que ainda não
// existem abrem aqui (`?modulo=`) no estado "a fazer". Todo número vem de `loadPainelGroFn`, que
// resolve papel e organização no servidor; `?demo=1` pede a fixture sintética pelo mesmo contrato.
export const Route = createFileRoute("/nr1_/painel")({
  validateSearch: z.object({
    ciclo: z.string().regex(/^(20[0-9]{2}|2100)-T[1-4]$/).optional(),
    modulo: z.string().max(40).optional(),
    demo: z.union([z.literal(1), z.literal("1"), z.literal(true)]).optional(),
  }),
  head: () => ({ meta: [{ title: PAINEL_COPY.pageTitle }] }),
  component: PainelPage,
});

type Status = "loading" | "ready" | "denied" | "error";

function PainelPage() {
  const search = Route.useSearch();
  const modules = usePainelModules();
  const demo = search.demo !== undefined;
  const [status, setStatus] = useState<Status>("loading");
  const [view, setView] = useState<PainelGroView | null>(null);
  const [message, setMessage] = useState<string | undefined>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setStatus("loading");
    void (async () => {
      try {
        const accessToken = demo ? undefined : await currentIvoAccessToken();
        const out = await loadPainelGroFn({ data: { accessToken: accessToken ?? undefined, cycle: search.ciclo, demo: demo || undefined } });
        if (!active) return;
        if (out.ok) {
          setView(out.view);
          setStatus("ready");
          return;
        }
        setView(null);
        setMessage(out.error);
        setStatus(out.category === "backend" ? "error" : "denied");
      } catch {
        if (!active) return;
        setMessage(undefined);
        setStatus("error");
      }
    })();
    return () => {
      active = false;
    };
  }, [demo, search.ciclo, attempt]);

  // "Salvar no plano" (P4): grava pelo servidor e recarrega o painel sem piscar a tela.
  const saveAction = async (dimensionId: string) => {
    const accessToken = await currentIvoAccessToken();
    if (!accessToken) return { ok: false as const, error: PAINEL_COPY.semSessao };
    try {
      const out = await saveGroRiskActionFn({ data: { accessToken, cycle: search.ciclo, dimensionId } });
      if (!out.ok) return { ok: false as const, error: out.error };
      const fresh = await loadPainelGroFn({ data: { accessToken, cycle: search.ciclo } });
      if (fresh.ok) setView(fresh.view);
      return out;
    } catch {
      return { ok: false as const, error: PAINEL_COPY.falhaGravacao };
    }
  };

  const todo = modules.find((m) => m.id === search.modulo && m.destination.kind === "a_fazer");

  return (
    <AppShell>
      <PainelShell modules={modules} activeId={todo?.id ?? "visao"} orgName={view?.orgName}>
        {todo ? (
          <PainelTodoModule module={todo} />
        ) : status === "loading" ? (
          <div role="status" aria-live="polite" className="space-y-4">
            <span className="sr-only">{PAINEL_COPY.states.loading}</span>
            <div className="h-36 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              {Array.from({ length: 5 }, (_, i) => (
                <div key={i} className="h-24 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />
              ))}
            </div>
          </div>
        ) : status === "ready" && view ? (
          <PainelOverview view={view} onSaveAction={demo ? undefined : saveAction} />
        ) : (
          <section role="alert" className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <h1 className="font-serif text-2xl font-semibold">{status === "denied" ? PAINEL_COPY.states.deniedTitle : PAINEL_COPY.states.errorTitle}</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{message ?? PAINEL_COPY.states.errorBody}</p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {status === "error" && (
                <button type="button" onClick={() => setAttempt((n) => n + 1)} className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground">
                  {PAINEL_COPY.states.retry}
                </button>
              )}
              {!demo && (
                <Link to="/nr1/painel" search={{ demo: 1 }} className="inline-flex min-h-11 items-center rounded-xl border border-border px-4 text-xs font-bold hover:border-primary">
                  {PAINEL_COPY.states.demoCta}
                </Link>
              )}
              {status === "denied" && (
                <Link to="/entrar" className="inline-flex min-h-11 items-center px-2 text-xs text-primary underline">
                  {PAINEL_COPY.states.signIn}
                </Link>
              )}
            </div>
          </section>
        )}
      </PainelShell>
    </AppShell>
  );
}

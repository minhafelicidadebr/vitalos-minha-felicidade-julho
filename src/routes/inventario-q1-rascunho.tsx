import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { AppShell } from "@/app/shell/AppShell";
import { currentIvoAccessToken } from "@/components/ivo/ivo-session";
import { Q1Onda1Workspace, type Onda1Status } from "@/components/nr1/Q1Onda1Workspace";
import type { Onda1RoleView } from "@/domain/nr1/q1-onda1-audience";
import { ONDA1_COPY } from "@/domain/nr1/q1-onda1-copy";
import { loadOnda1RoleViewFn } from "@/lib/api/onda1-role-view.functions";

// Rascunho SINTÉTICO da Onda 1 NR-1 pela visão do papel (E1 triagem, E3 adesão, E4 inventário,
// E5 devolutiva). O servidor resolve o papel pela sessão e só devolve as seções desse papel.
// `cenario=diferenca` troca a população sintética da triagem (só tem efeito para o SST).
export const Route = createFileRoute("/inventario-q1-rascunho")({
  validateSearch: z.object({ cenario: z.enum(["base", "diferenca"]).optional() }),
  head: () => ({ meta: [{ title: "Inventário psicossocial · rascunho · VitalOS" }] }),
  component: InventoryDraftPage,
});

function InventoryDraftPage() {
  const search = Route.useSearch();
  const [status, setStatus] = useState<Onda1Status>("loading");
  const [view, setView] = useState<Onda1RoleView | null>(null);
  const [message, setMessage] = useState<string | undefined>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setStatus("loading");
    void (async () => {
      try {
        const accessToken = await currentIvoAccessToken();
        const out = await loadOnda1RoleViewFn({ data: { accessToken, scenario: search.cenario } });
        if (!active) return;
        if (out.ok) {
          setView(out.view);
          setStatus("ready");
          return;
        }
        setView(null);
        setMessage(out.error);
        setStatus(out.category === "unauthenticated" || out.category === "forbidden" ? "denied" : "error");
      } catch {
        if (!active) return;
        setMessage(undefined);
        setStatus("error");
      }
    })();
    return () => {
      active = false;
    };
  }, [search.cenario, attempt]);
  return (
    <AppShell>
      <div className="mx-auto max-w-4xl min-w-0 space-y-5 px-4 py-6 sm:py-10">
        {view?.audience === "sst" ? (
          <Link to="/sst" className="inline-flex min-h-11 items-center rounded-md text-sm text-primary underline">
            Voltar ao SST
          </Link>
        ) : (
          <Link to="/" className="inline-flex min-h-11 items-center rounded-md text-sm text-primary underline">
            Voltar ao início
          </Link>
        )}
        <header className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Domínio B · rascunho sintético</p>
          <h1 className="font-serif text-3xl">{ONDA1_COPY.title}</h1>
          <p className="text-muted-foreground">{ONDA1_COPY.intro}</p>
        </header>
        <Q1Onda1Workspace status={status} view={view} message={message} onRetry={() => setAttempt((n) => n + 1)} />
        {status === "denied" && (
          <Link to="/entrar" className="inline-flex min-h-11 items-center text-sm text-primary underline">
            Entrar com outra conta
          </Link>
        )}
      </div>
    </AppShell>
  );
}

import { operateProtectedPendingFn } from "@/lib/api/protected-pending.functions";
import type { PendingSubmit } from "@/components/nr1/ProtectedPendingCard";
import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { AppShell } from "@/app/shell/AppShell";
import { currentIvoAccessToken } from "@/components/ivo/ivo-session";
import { Q1Onda1Workspace, type Onda1Status } from "@/components/nr1/Q1Onda1Workspace";
import type { Onda1RoleView } from "@/domain/nr1/q1-onda1-audience";
import { ONDA1_COPY } from "@/domain/nr1/q1-onda1-copy";
import { loadOnda1RoleViewFn } from "@/lib/api/onda1-role-view.functions";
import { operateHazardRegisterFn } from "@/lib/api/hazard-register.functions";
import type { HazardSubmit } from "@/components/nr1/Q1Onda2Panels";

// Rascunho SINTÉTICO da Onda 1 NR-1 pela visão do papel (E1 triagem, E3 adesão, E4 inventário,
// E5 devolutiva). O servidor resolve o papel pela sessão e só devolve as seções desse papel.
// `cenario` troca o cenário sintético do ensaio: base/diferenca (C com n < 5), completo (nenhum
// recorte suprimido) e varios (B e C com n < 5). Rodada N.
export const Route = createFileRoute("/inventario-q1-rascunho")({
  validateSearch: z.object({
    cenario: z.enum(["base", "diferenca", "completo", "varios"]).optional(),
    ciclo: z.string().regex(/^(20[0-9]{2}|2100)-T[1-4]$/).optional(),
  }),
  head: () => ({ meta: [{ title: "Inventário psicossocial · rascunho · VitalOS" }] }),
  component: InventoryDraftPage,
});

export function InventoryDraftPage() {
  // strict:false: a mesma tela também abre dentro do Painel do Ciclo GRO (/nr1/painel/$modulo).
  const search = useSearch({ strict: false }) as { ciclo?: string; cenario?: "base" | "diferenca" | "completo" | "varios" };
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
        const out = await loadOnda1RoleViewFn({ data: { accessToken, cycle: search.ciclo, scenario: search.cenario } });
        if (!active) return;
        if (out.ok) {
          setView(out.view);
          setStatus("ready");
          return;
        }
        setView(null);
        setMessage(out.error);
        setStatus(
          out.category === "unauthenticated" || out.category === "forbidden" || out.category === "not_designated" || out.category === "module_disabled"
            ? "denied"
            : "error",
        );
      } catch {
        if (!active) return;
        setMessage(undefined);
        setStatus("error");
      }
    })();
    return () => {
      active = false;
    };
  }, [search.cenario, search.ciclo, attempt]);
  // Comandos do registro de perigos: o servidor resolve papel e organização; a tela só relê a visão.
  const onHazard: HazardSubmit = async (command) => {
    const accessToken = await currentIvoAccessToken();
    if (!accessToken || !view) return { ok: false, reason: "unauthenticated" };
    const r = await operateHazardRegisterFn({ data: { accessToken, cycle: view.cycleKey, command } });
    if (r.ok) setAttempt((n) => n + 1);
    return r.ok ? { ok: true } : { ok: false, reason: r.reason };
  };
  const onPending: PendingSubmit = async (destination) => {
    const accessToken = await currentIvoAccessToken();
    if (!accessToken || !view) return { ok: false, reason: "unauthenticated" };
    const r = await operateProtectedPendingFn({ data: { accessToken, cycle: view.cycleKey, destination: destination as "escuta_coletiva" } });
    if (r.ok) setAttempt((n) => n + 1);
    return r.ok ? { ok: true } : { ok: false, reason: r.reason };
  };
  return (
    <AppShell>
      <div className="mx-auto max-w-4xl min-w-0 space-y-5 px-4 py-6 sm:py-10">
        {view?.audience === "sst_designado" ? (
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
        <Q1Onda1Workspace status={status} view={view} message={message} onRetry={() => setAttempt((n) => n + 1)} onHazard={view && view.audience !== "trabalhador" ? onHazard : undefined} onPending={view?.audience === "sst_designado" ? onPending : undefined} />
        {status === "denied" && (
          <Link to="/entrar" className="inline-flex min-h-11 items-center text-sm text-primary underline">
            Entrar com outra conta
          </Link>
        )}
      </div>
    </AppShell>
  );
}

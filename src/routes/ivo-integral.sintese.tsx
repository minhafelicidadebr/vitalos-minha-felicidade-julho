import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AppShell } from "@/app/shell/AppShell";
import { IvoAccessNotice, IvoLoading } from "@/components/ivo/IvoAccessNotice";
import { Q5SynthesisPanel } from "@/components/ivo/Q5SynthesisPanel";
import { currentIvoAccessToken } from "@/components/ivo/ivo-session";
import { loadFibtActionLoopFn } from "@/lib/api/ivo-action-loop.functions";
import { buildQ5EvidenceContract } from "@/engine/q5/q5-evidence-contract";
import { cycleOfInstant, formatCycleKey } from "@/domain/ivo/cycle-key";
import { q5AccessMessage } from "@/lib/ivo/q5-access-copy";
import { proposeNextCycle } from "@/lib/ivo/q5-next-cycle";
import { q5RecordsFromPlans } from "@/lib/ivo/q5-records";
import type { LoadFibtActionLoopOutcome } from "@/lib/ivo/ivo-views";

// Q5 institucional: síntese de leitura do ciclo, montada do plano de ações já autorizado pelo servidor
// (mesma fonte e mesmo filtro por papel das ações do ciclo). Não grava nada.

export const Route = createFileRoute("/ivo-integral/sintese")({
  head: () => ({ meta: [{ title: "Síntese do ciclo · Q5 — IVO integral" }] }),
  component: IvoSinteseRoute,
});

type PageState =
  | { state: "loading" }
  | { state: "network_error" }
  | { state: "done"; outcome: LoadFibtActionLoopOutcome };

function IvoSinteseRoute() {
  const [page, setPage] = useState<PageState>({ state: "loading" });

  const load = useCallback(async () => {
    setPage({ state: "loading" });
    try {
      const accessToken = await currentIvoAccessToken();
      setPage({ state: "done", outcome: await loadFibtActionLoopFn({ data: { accessToken } }) });
    } catch {
      setPage({ state: "network_error" });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const outcome = page.state === "done" ? page.outcome : null;

  const view = useMemo(() => {
    if (!outcome?.ok) return null;
    const plans = outcome.plans;
    // Ciclo da síntese: o do plano mais recente; sem plano, o ciclo corrente.
    const latest = [...plans].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))[0];
    const cycleKey = latest?.cycleKeyCanonical ?? latest?.cycleKey ?? formatCycleKey(cycleOfInstant(new Date().toISOString()));
    const inCycle = plans.filter((p) => (p.cycleKeyCanonical ?? p.cycleKey) === cycleKey);
    const actions = inCycle.flatMap((p) => p.actions);
    const learningStamps = actions.flatMap((a) => a.evidence.learning.map((e) => e.recordedAt)).sort();
    return {
      cycleKey,
      contract: buildQ5EvidenceContract({
        cycleKey,
        generatedAt: new Date().toISOString(),
        records: q5RecordsFromPlans(plans, cycleKey),
      }),
      learning: { count: learningStamps.length, latest: learningStamps[learningStamps.length - 1] ?? null },
      proposals: proposeNextCycle(actions),
    };
  }, [outcome]);

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6 px-4 pb-28 pt-8">
        <nav aria-label="Navegação da experiência IVO" className="text-sm">
          <a href="/ivo-integral" className="inline-flex min-h-11 items-center text-primary underline-offset-2 hover:underline">
            ← Visão IVO
          </a>
        </nav>
        <header>
          <p className="text-[10px] uppercase tracking-[0.32em] text-muted-foreground">Q5 · Síntese do ciclo</p>
          <h1 className="mt-2 font-serif text-3xl text-foreground">
            {view ? `Síntese do ciclo ${view.cycleKey}` : "Síntese do ciclo"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            O que foi decidido, executado, aprendido e observado, em campos separados. Execução registrada não é efeito.
          </p>
        </header>

        <div aria-live="polite">
          {page.state === "loading" ? <IvoLoading label="Carregando os registros autorizados do ciclo…" /> : null}
          {page.state === "network_error" ? (
            <IvoAccessNotice
              category="backend"
              message="Falha de comunicação com o servidor. Nenhum dado foi exibido no lugar."
              redirectTo="/ivo-integral/sintese"
              onRetry={() => void load()}
            />
          ) : null}
          {outcome && !outcome.ok ? (
            <IvoAccessNotice
              category={outcome.category}
              message={q5AccessMessage(outcome.category, outcome.error)}
              redirectTo="/ivo-integral/sintese"
              onRetry={() => void load()}
            />
          ) : null}
        </div>

        {outcome?.ok && view ? (
          <Q5SynthesisPanel
            contract={view.contract}
            learning={view.learning}
            proposals={view.proposals}
            scope={outcome.viewerScope === "own_actions" ? "own_actions" : "all"}
          />
        ) : null}
      </div>
    </AppShell>
  );
}

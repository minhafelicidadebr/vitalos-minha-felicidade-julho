import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, ClipboardList, Eye } from "lucide-react";
import { IvoAccessNotice, IvoLoading } from "@/components/ivo/IvoAccessNotice";
import { currentIvoAccessToken } from "@/components/ivo/ivo-session";
import { formatDay } from "@/components/ivo/Q5SynthesisPanel";
import { loadFibtActionLoopFn } from "@/lib/api/ivo-action-loop.functions";
import { leaderAccessMessage } from "@/lib/ivo/q5-access-copy";
import { buildLeaderWork, type LeaderActionItem, type LeaderWork } from "@/lib/ivo/leader-work";
import { todayInSaoPaulo } from "@/lib/ivo/local-date";
import type { LoadFibtActionLoopOutcome } from "@/lib/ivo/ivo-views";
import type { RealOrgSession } from "@/app/identity/useRealOrgSession";
import { MeteMapCard } from "@/app/dashboards/MeteMapCard";
import type { CycleProgress } from "@/engine/season/mete-map";

// Entrada da liderança com conta institucional. Só ações atribuídas a esta pessoa (o servidor filtra),
// o que registrar, o que acompanhar e o caminho da síntese. Nenhum dado de demonstração, nenhum IVO da
// equipe, nenhuma comparação entre pessoas.

const STATUS_LABEL: Record<string, string> = {
  planejada: "Planejada",
  em_execucao: "Em execução",
  concluida: "Concluída",
  em_vigilancia: "Em vigilância",
  interrompida: "Interrompida",
};

function ActionCard({ item, emphasis }: { item: LeaderActionItem; emphasis?: boolean }) {
  const a = item.action;
  return (
    <li
      className={`rounded-xl border p-4 text-sm ${emphasis ? "border-amber-500/50 bg-amber-500/5" : "border-border bg-card"}`}
    >
      <p className="flex flex-wrap items-center gap-2 font-medium text-foreground">
        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
          {STATUS_LABEL[a.status] ?? a.status}
        </span>
        <span className="min-w-0">
          {a.source.factorName}
          {a.source.cohortLabel ? ` · ${a.source.cohortLabel}` : ""}
        </span>
      </p>
      <p className="mt-1 text-muted-foreground">{item.nextStep}</p>
      <dl className="mt-2 grid gap-x-4 gap-y-1 text-xs sm:grid-cols-3">
        <div>
          <dt className="text-muted-foreground">Revisão</dt>
          <dd>{formatDay(a.dueOn) ?? "Ainda não definida"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">O que acompanhar</dt>
          <dd>
            {a.executionMetric
              ? `${a.executionMetric.label} (${a.executionMetric.unit})`
              : "Ainda não definido"}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Registros de execução</dt>
          <dd>{a.evidence.execution.length}</dd>
        </div>
      </dl>
    </li>
  );
}

/** Progresso do ciclo a partir do que a liderança já vê (as ações atribuídas a ela). */
function leaderProgress(work: LeaderWork): CycleProgress {
  if (work.total === 0) return "none";
  return work.attention.length + work.following.length > 0 ? "open" : "done";
}

export function LeaderWorkPanel({
  work,
  name,
  orgName,
  roleLabel,
}: {
  work: LeaderWork;
  name: string | null;
  orgName: string;
  roleLabel: string;
}) {
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 pb-28 pt-8 sm:px-6">
      <header className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Visão de trabalho · {roleLabel}
        </p>
        <h1 className="mt-1 font-serif text-2xl text-foreground">Olá{name ? `, ${name}` : ""}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {orgName}
          {work.cycleKey ? ` · ciclo ${work.cycleKey}` : ""}
        </p>
      </header>

      <section
        aria-labelledby="lw-next"
        className="rounded-xl border border-primary/30 bg-primary/5 p-4"
      >
        <h2 id="lw-next" className="flex items-center gap-2 text-sm font-semibold">
          {work.attention.length ? (
            <AlertCircle className="h-4 w-4 text-amber-500" aria-hidden />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden />
          )}
          Próximo passo
        </h2>
        <p className="mt-1 text-sm">{work.headline}</p>
        <div className="mt-3 flex flex-wrap gap-x-4">
          <a
            href="/ivo-integral/acoes"
            className="inline-flex min-h-11 items-center gap-1 font-medium text-primary underline"
          >
            {work.total ? "Registrar nas ações do ciclo" : "Abrir ações do ciclo"}{" "}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </a>
          <a
            href="/ivo-integral/sintese"
            className="inline-flex min-h-11 items-center gap-1 text-primary underline"
          >
            <Eye className="h-4 w-4" aria-hidden /> Ver a síntese do ciclo
          </a>
        </div>
      </section>

      <p className="px-1 text-sm text-muted-foreground">
        Sua responsabilidade aqui: acompanhar as ações que o RH atribuiu a você e registrar o que
        foi feito. Esta tela não mostra pontuação de pessoas nem compara equipes.
      </p>

      <MeteMapCard role="lideranca" progress={leaderProgress(work)} />

      {work.attention.length > 0 && (
        <section aria-labelledby="lw-att" className="space-y-2">
          <h2 id="lw-att" className="text-sm font-semibold">
            Pede atenção
          </h2>
          <ul className="space-y-2">
            {work.attention.map((i) => (
              <ActionCard key={i.action.id} item={i} emphasis />
            ))}
          </ul>
        </section>
      )}
      {work.following.length > 0 && (
        <section aria-labelledby="lw-fol" className="space-y-2">
          <h2 id="lw-fol" className="flex items-center gap-2 text-sm font-semibold">
            <ClipboardList className="h-4 w-4" aria-hidden /> Em acompanhamento
          </h2>
          <ul className="space-y-2">
            {work.following.map((i) => (
              <ActionCard key={i.action.id} item={i} />
            ))}
          </ul>
        </section>
      )}
      {work.done.length > 0 && (
        <section aria-labelledby="lw-done" className="space-y-2">
          <h2 id="lw-done" className="text-sm font-semibold">
            Concluídas
          </h2>
          <ul className="space-y-2">
            {work.done.map((i) => (
              <ActionCard key={i.action.id} item={i} />
            ))}
          </ul>
        </section>
      )}
      {work.total === 0 && (
        <div role="status" className="rounded-xl border border-dashed border-border p-5 text-sm">
          <p className="font-medium">Nenhuma ação atribuída a você neste ciclo.</p>
          <p className="mt-1 text-muted-foreground">
            O RH atribui as ações a partir da leitura publicada. Quando houver uma, ela aparece aqui
            com o que registrar.
          </p>
        </div>
      )}
    </div>
  );
}

type State =
  { s: "loading" } | { s: "network_error" } | { s: "done"; outcome: LoadFibtActionLoopOutcome };

export function RealLiderDashboard({ org, roleLabel }: { org: RealOrgSession; roleLabel: string }) {
  const [state, setState] = useState<State>({ s: "loading" });
  const load = useCallback(async () => {
    setState({ s: "loading" });
    try {
      const accessToken = await currentIvoAccessToken();
      setState({ s: "done", outcome: await loadFibtActionLoopFn({ data: { accessToken } }) });
    } catch {
      setState({ s: "network_error" });
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const work = useMemo(
    () =>
      state.s === "done" && state.outcome.ok
        ? buildLeaderWork(state.outcome.plans, todayInSaoPaulo())
        : null,
    [state],
  );

  if (state.s === "loading")
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <IvoLoading label="Carregando as ações atribuídas a você…" />
      </div>
    );
  if (state.s === "network_error") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <IvoAccessNotice
          category="backend"
          message="Falha de comunicação com o servidor. Nenhum dado foi exibido no lugar."
          redirectTo="/lider"
          onRetry={() => void load()}
        />
      </div>
    );
  }
  if (!state.outcome.ok) {
    return (
      <div className="mx-auto max-w-3xl space-y-3 px-4 py-8">
        <IvoAccessNotice
          category={state.outcome.category}
          message={leaderAccessMessage(state.outcome.category, state.outcome.error)}
          redirectTo="/lider"
          onRetry={() => void load()}
        />
        {state.outcome.category !== "forbidden" && (
          <p className="text-sm text-muted-foreground">
            Próximo passo:{" "}
            <a className="text-primary underline" href="/academia">
              continue pela Academia
            </a>{" "}
            enquanto o acesso é conferido.
          </p>
        )}
      </div>
    );
  }
  return (
    <LeaderWorkPanel
      work={work!}
      name={org.displayName}
      orgName={org.orgName}
      roleLabel={roleLabel}
    />
  );
}

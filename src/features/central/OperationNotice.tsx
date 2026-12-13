import { executiveDecision, type ExecutiveSummary } from "@/lib/guide/executive-summary";
import { rhChecks, rhPriorities, type RhAttention } from "@/lib/guide/rh-attention";
import type { NextOperation } from "@/lib/guide/next-operation";

export function OperationNotice({
  operation,
  retry,
}: {
  operation: NextOperation;
  retry?: () => void;
}) {
  const { action, reason, signal } = operation;
  return (
    <section
      aria-label="Próximo passo"
      data-operation={signal}
      className="min-w-0 space-y-2 rounded-xl border border-primary/30 bg-primary/5 p-4"
      aria-live="polite"
    >
      <h2 className="text-sm font-semibold">Próximo passo</h2>
      {action && signal === "feedback" && operation.executive && (
        <ExecutiveReview summary={operation.executive} />
      )}
      {action && operation.attention && (signal === "assigned" || signal === "interrupted") && (
        <Attention attention={operation.attention} />
      )}
      {action &&
        operation.rhAttention &&
        (signal === "active" || signal === "draft" || signal === "interrupted") && (
          <RhReview summary={operation.rhAttention} />
        )}
      <p className="break-words text-sm">{reason}</p>
      {action && (
        <a
          href={action.href}
          data-primary="true"
          className="inline-flex min-h-11 max-w-full items-center justify-center rounded-md bg-primary px-4 text-center text-sm font-medium text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {action.label}
        </a>
      )}
      {signal === "error" && retry && (
        <button type="button" className="min-h-11 underline" onClick={retry}>
          Tentar novamente
        </button>
      )}
    </section>
  );
}

const labels = {
  interrompida: "Revisar interrupção com o RH",
  prazo_vencido: "Prazo de revisão vencido",
  hoje: "Revisão hoje",
  proxima: "Revisão nos próximos três dias",
  sem_evidencia: "Em andamento sem registro de execução",
  sem_prazo: "Prazo de revisão a confirmar",
} satisfies Record<NonNullable<NextOperation["attention"]>["priority"], string>;

function Attention({ attention }: { attention: NonNullable<NextOperation["attention"]> }) {
  const { priority, count, total, asOf } = attention;
  const urgent = priority === "interrompida" || priority === "prazo_vencido" || priority === "hoje";
  return (
    <div
      className={`min-w-0 rounded-lg border-l-4 bg-background px-3 py-2 ${urgent ? "border-amber-600" : "border-primary"}`}
    >
      <p className="break-words text-sm font-semibold">
        {labels[priority]} · {count} {count === 1 ? "medida" : "medidas"}
      </p>
      <p className="text-xs text-muted-foreground">
        {total > count ? `Outras medidas que pedem atenção · ${total - count}. ` : ""}Consulta de{" "}
        <time dateTime={asOf}>{asOf.split("-").reverse().join("/")}</time>
      </p>
    </div>
  );
}

function RhReview({ summary }: { summary: RhAttention }) {
  const priorities = rhPriorities(summary);
  if (!summary.pending && !summary.done) return null;
  return (
    <div className="space-y-2 rounded-lg border-l-4 border-primary bg-background p-3 text-sm">
      <p className="text-xs text-muted-foreground">
        Campanha publicada · {summary.stage === "draft" ? "Plano em elaboração" : "Plano ativo"} ·{" "}
        <time dateTime={summary.asOf}>{summary.asOf.split("-").reverse().join("/")}</time>
      </p>
      {summary.pending > 0 && (
        <>
          <p className="font-semibold">
            {summary.pending}{" "}
            {summary.pending === 1 ? "medida pede atenção" : "medidas pedem atenção"}
          </p>
          <ul className="flex flex-wrap gap-2">
            {priorities.map((key) => (
              <li key={key} className="rounded-md bg-muted px-2 py-1">
                {rhChecks[key][0]} · <strong>{summary.counts[key]}</strong>
              </li>
            ))}
          </ul>
          {priorities.reduce((sum, key) => sum + summary.counts[key], 0) > summary.pending && (
            <p className="text-xs text-muted-foreground">Uma medida pode ter várias pendências.</p>
          )}
        </>
      )}
      {summary.done > 0 && (
        <p>Medidas concluídas · {summary.done}. A conclusão não comprova eficácia.</p>
      )}
    </div>
  );
}

function ExecutiveReview({ summary }: { summary: ExecutiveSummary }) {
  const { cycles, total, counts, recorded } = summary;
  return (
    <div className="space-y-4 rounded-xl border bg-background p-4 text-sm">
      <h3 className="font-semibold text-primary">Q2 · Devolutiva coletiva</h3>
      {total > 0 && (
        <>
          <p>
            Planos ativos · {cycles} {cycles === 1 ? "ciclo" : "ciclos"} · {total}{" "}
            {total === 1 ? "medida" : "medidas"}
          </p>
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {(
              [
                ["Planejadas", counts.planejada],
                ["Em execução", counts.em_execucao],
                ["Interrompidas", counts.interrompida],
                ["Em vigilância", counts.em_vigilancia],
                ["Concluídas", counts.concluida],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="min-w-0 rounded-lg bg-muted/60 p-3">
                <dt className="break-words text-xs">{label}</dt>
                <dd className="font-serif text-2xl tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <p>
            Com registro de execução · {recorded} de {total}. Esta contagem pode incluir medidas em
            diferentes etapas.
          </p>
        </>
      )}
      <div className="border-l-2 border-primary pl-3">
        <p className="font-semibold">Pauta sugerida para a direção</p>
        <p>{executiveDecision(summary)}</p>
      </div>
      <p className="text-muted-foreground">
        Esta síntese não comprova eficácia. Para avaliar mudanças, confira o indicador, a cobertura
        e os períodos comparados.
      </p>
    </div>
  );
}

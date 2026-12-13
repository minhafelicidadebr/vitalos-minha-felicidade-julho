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
      {action && operation.attention && (signal === "assigned" || signal === "interrupted") && (
        <Attention attention={operation.attention} />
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

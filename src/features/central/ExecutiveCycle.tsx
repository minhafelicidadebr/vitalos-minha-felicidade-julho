import type { CentralOutcome } from "@/lib/central/central-context.server";
import { CentralGuidance } from "./CentralGuidance";
import { OperationNotice } from "./OperationNotice";

export function ExecutiveCycle({
  data,
  retry,
}: {
  data: CentralOutcome | null;
  retry: () => void;
}) {
  if (!data) return <p role="status">Consultando a devolutiva coletiva…</p>;
  if (!data.ok || data.context.perspective !== "direcao" || !data.context.operation) {
    return (
      <div role="alert">
        <p>Não foi possível confirmar a consulta para a direção.</p>
        <button className="min-h-11 underline focus-visible:ring-2" type="button" onClick={retry}>
          Consultar novamente
        </button>
      </div>
    );
  }
  return (
    <>
      <OperationNotice operation={data.context.operation} retry={retry} />
      <CentralGuidance data={data} dashboard />
    </>
  );
}

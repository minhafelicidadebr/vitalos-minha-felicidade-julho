import { Download } from "lucide-react";
import { COLUNAS_FIG39, inventarioFig39ParaCsv, type CelulaFig39, type InventarioFig39 } from "@/engine/nr1/inventory-fig39-engine";
import { GRO_COPY } from "@/domain/nr1/gro-copy";

function Celula({ c }: { c: CelulaFig39 }) {
  if (c.estado === "preenchido") return <>{c.valor}</>;
  if (c.estado === "protegido")
    return (
      <span className="inline-flex rounded-md bg-secondary px-1.5 py-0.5 text-xs font-medium text-secondary-foreground" title={GRO_COPY.protegidoHint} data-cell="protegido">
        {GRO_COPY.protegido}
      </span>
    );
  return (
    <span className="inline-flex flex-col gap-0.5" data-cell="pendente">
      <span className="w-fit rounded-md border border-accent/60 px-1.5 py-0.5 text-xs font-medium text-foreground">{GRO_COPY.pendente}</span>
      <span className="text-xs text-muted-foreground">{c.motivo}</span>
    </span>
  );
}

export function downloadCsv(inv: InventarioFig39) {
  const blob = new Blob([inventarioFig39ParaCsv(inv)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `inventario-fig39-${inv.versao.replace(/[^\w.-]+/g, "_")}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function InventarioFig39Table({ inv, caption, onDownload = downloadCsv }: { inv: InventarioFig39; caption: string; onDownload?: (inv: InventarioFig39) => void }) {
  const pendentes = inv.completude.reduce((s, c) => s + c.pendente, 0);
  const protegidos = inv.completude.reduce((s, c) => s + c.protegido, 0);
  return (
    <div className="min-w-0 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {inv.identificacao.organizacao} · {inv.identificacao.estabelecimento} · {inv.linhas.length} linhas · {pendentes} células pendentes · {protegidos} protegidas
        </p>
        <button
          type="button"
          onClick={() => onDownload(inv)}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-medium hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Download aria-hidden className="size-4" /> Baixar CSV
        </button>
      </div>
      <div className="max-w-full overflow-x-auto rounded-lg border border-border" tabIndex={0} role="region" aria-label={caption}>
        <table className="min-w-[1800px] border-collapse text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-secondary/60">
            <tr>
              <th scope="col" className="sticky left-0 bg-secondary px-3 py-2 font-semibold">Grupo · fator</th>
              {COLUNAS_FIG39.map(([id, titulo]) => (
                <th key={id} scope="col" className="px-3 py-2 align-bottom font-semibold">{titulo}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {inv.linhas.map((l) => (
              <tr key={`${l.groupId}:${l.dimensionId}`} className="border-t border-border align-top">
                <th scope="row" className="sticky left-0 bg-card px-3 py-2 font-medium">
                  {l.grupo}
                  <span className="block text-xs font-normal text-muted-foreground">{l.dimensao}</span>
                </th>
                {COLUNAS_FIG39.map(([id]) => (
                  <td key={id} className="px-3 py-2">
                    <Celula c={l.celulas[id]} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// W2 · Cabeçalho de cada módulo do painel: folhas da árvore GRO que ele cumpre, com a situação, o
// subitem do Guia e a evidência que falta. Recolhido por padrão (não compete com a tarefa da tela).
import { BookMarked } from "lucide-react";
import { ARVORE_GRO_Q1_V1, type SituacaoGro } from "@/domain/nr1/gro-tree/arvore-gro";
import { SITUACAO_LABEL, SITUACAO_SIGNIFICADO } from "@/domain/nr1/gro-tree/arvore-gro-document";
import { folhasDoModulo, PAINEL_GUIA_COPY as C } from "@/domain/nr1/painel-guia-mte";
import { cn } from "@/lib/utils";

const TONE: Record<SituacaoGro, string> = {
  diferencial: "bg-primary text-primary-foreground",
  ja_fazemos: "bg-secondary text-secondary-foreground",
  parcial: "border border-accent text-foreground",
  lacuna: "border border-dashed border-border text-muted-foreground",
};

export function PainelGuiaHeader({ moduleId }: { moduleId: string }) {
  const folhas = folhasDoModulo(moduleId);
  if (folhas.length === 0) return null;
  return (
    <details data-guia-modulo={moduleId} className="group rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs shadow-xs">
      <summary className="flex min-h-9 cursor-pointer list-none flex-wrap items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <BookMarked className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-primary">{C.eyebrow}</span>
        <span className="font-semibold">{C.summary(folhas.length)}</span>
        <span className="flex flex-wrap gap-1">
          {folhas.map((f) => (
            <span key={f.id} className={cn("rounded px-1.5 py-0.5 font-mono text-[10px] font-bold", TONE[f.situacao])} title={`${f.titulo} · ${SITUACAO_LABEL[f.situacao]}`}>
              {f.id}
              <span className="sr-only"> · {SITUACAO_LABEL[f.situacao]}</span>
            </span>
          ))}
        </span>
      </summary>
      <ul className="mt-3 grid gap-2.5 md:grid-cols-2">
        {folhas.map((f) => {
          const fechada = f.situacao === "ja_fazemos" || f.situacao === "diferencial";
          return (
            <li key={f.id} data-folha={f.id} className="rounded-lg border border-border bg-background p-3">
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold">
                  {f.id} · {f.titulo}
                </p>
                <span className={cn("shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold", TONE[f.situacao])}>{SITUACAO_LABEL[f.situacao]}</span>
              </div>
              <p className="mt-1 text-muted-foreground">{SITUACAO_SIGNIFICADO[f.situacao]}</p>
              <dl className="mt-2 space-y-1">
                <div className="flex gap-1.5">
                  <dt className="shrink-0 font-semibold">{C.subitem}:</dt>
                  <dd className="text-muted-foreground">{f.exigencia}</dd>
                </div>
                <div className="flex gap-1.5">
                  <dt className="shrink-0 font-semibold">{fechada ? C.temos : C.falta}:</dt>
                  <dd className="text-muted-foreground">{f.evidencia}</dd>
                </div>
              </dl>
              {!fechada && <p className="mt-1.5 font-mono text-[10px] text-muted-foreground">{C.fatias(f.fatias)}</p>}
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[11px] text-muted-foreground">
        {C.scope} {C.versao(ARVORE_GRO_Q1_V1.versao, ARVORE_GRO_Q1_V1.data)}
      </p>
    </details>
  );
}

import {
  DIMENSION_COVERAGE_LABEL,
  canDescribeEligibility,
  type DimensionCoverageState,
  type IvoCoverage,
} from "@/engine/ivo/ivo-coverage";
import { Layers, Info } from "lucide-react";

// Cobertura por dimensão (ADR-005). Mostra ESTADO e MOTIVO, nunca número: enquanto
// não houver mapeamento aprovado e método aprovado, o IVO não tem valor. Estado é
// sempre texto (não só cor); "sem número" é dito, não presumido.
const TONE: Record<DimensionCoverageState, string> = {
  sem_medicao: "border-border",
  suprimido: "border-amber-600/50",
  nao_coberto: "border-dashed border-muted-foreground/50",
  mapeamento_pendente: "border-sky-600/40",
  metodo_pendente: "border-sky-600/40",
  validade_incerta: "border-amber-600/50",
  desatualizado: "border-amber-600/50",
  elegivel: "border-emerald-600/50",
};

export function IvoCoveragePanel({ coverage }: { coverage: IvoCoverage }) {
  const eligible = canDescribeEligibility(coverage);
  const protectedGroup = coverage.dimensions.some((d) => d.state === "suprimido");
  return (
    <section
      aria-labelledby="ivo-cobertura-title"
      className="min-w-0 space-y-4 rounded-xl border border-border bg-background p-4 sm:p-6"
    >
      <div>
        <h2
          id="ivo-cobertura-title"
          className="flex items-center gap-2 font-serif text-xl text-foreground"
        >
          <Layers aria-hidden="true" className="size-5 shrink-0 text-primary" />
          Cobertura por dimensão
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Mostra o que a leitura publicada permite afirmar sobre cada dimensão. Ausência, proteção e
          pendência não são zero.
        </p>
      </div>
      <div className="rounded-lg border-l-4 border-primary bg-primary/5 p-4 text-sm">
        <h3 className="font-semibold">Como usar esta leitura</h3>
        {protectedGroup && (
          <p>
            Preserve o sigilo dos grupos protegidos. Evite cruzar recortes para tentar identificar
            respostas.
          </p>
        )}
        <p>
          {eligible
            ? "Confira o método aprovado antes de interpretar o índice. A elegibilidade por si só não indica evolução."
            : "Use apenas os resultados publicados de cada instrumento. Aguarde a elegibilidade do índice para classificar ou comparar a vitalidade da organização."}
        </p>
      </div>
      <details className="rounded-lg border px-4 text-sm">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold focus-visible:ring-2">
          Como as lentes compõem o IVO?
        </summary>
        <ol className="grid gap-3 pb-4 md:grid-cols-3">
          <li className="rounded-lg bg-muted/50 p-3">
            <strong className="block text-primary">Instrumento</strong>
            Cada lente tem sua escala. Um resultado publicado da FIB-T descreve o instrumento de
            origem.
          </li>
          <li className="rounded-lg bg-muted/50 p-3">
            <strong className="block text-primary">Dimensão</strong>
            Só um mapeamento aprovado permite associar um resultado publicado a uma dimensão.
            Recortes protegidos ficam de fora.
          </li>
          <li className="rounded-lg bg-muted/50 p-3">
            <strong className="block text-primary">Índice composto</strong>O cálculo exige cobertura
            das quatro dimensões e método aprovado. Este painel verifica os requisitos e não calcula
            pontuação.
          </li>
        </ol>
        <div className="mb-4 space-y-2 rounded-lg border-l-4 border-primary bg-primary/5 p-3">
          <h3 className="font-semibold">Comparação entre períodos não verificada</h3>
          <p>
            Uma leitura isolada não indica melhora ou piora. A data da consulta não substitui a data
            da medição.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Confira os períodos de medição e a validade de cada leitura.</li>
            <li>
              Verifique se população, cobertura e critérios de proteção permitem a comparação.
            </li>
            <li>
              Confirme a compatibilidade das versões do instrumento, dos mapeamentos e do método de
              cálculo.
            </li>
          </ul>
        </div>
      </details>
      <details className="rounded-lg border px-4 text-sm">
        <summary className="cursor-pointer py-3 font-semibold focus-visible:ring-2">
          Como preparar a reunião de decisão
        </summary>
        <dl className="grid gap-3 pb-4 sm:grid-cols-2">
          <div>
            <dt className="font-semibold">RH · Delimite a leitura</dt>
            <dd>
              Identifique instrumento, período e cobertura. Separe os achados publicados das
              hipóteses que ainda exigem verificação.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Direção · Combine a revisão</dt>
            <dd>
              Para cada medida, definam responsável, prazo e evidência de execução. Marquem quando
              será possível avaliar o efeito.
            </dd>
          </div>
        </dl>
      </details>
      <ul className="grid gap-3 md:grid-cols-2">
        {coverage.dimensions.map((d) => (
          <li
            key={d.dimension}
            className={`min-w-0 space-y-2 break-words rounded-lg border bg-muted/10 p-4 text-sm leading-relaxed ${TONE[d.state]}`}
          >
            <p className="font-medium text-foreground">{d.label}</p>
            <p className="mt-1 text-foreground">
              <span className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                Situação:{" "}
              </span>
              {DIMENSION_COVERAGE_LABEL[d.state]}
            </p>
            <p className="mt-1 text-muted-foreground">{d.reason}</p>
            {d.state === "elegivel" && !eligible && (
              <p className="font-medium">Esta dimensão isolada não libera o índice.</p>
            )}
          </li>
        ))}
      </ul>
      <div
        role="note"
        className="space-y-2 rounded-lg border border-dashed border-muted-foreground/40 bg-muted/20 p-4 text-sm leading-relaxed"
      >
        <div className="flex items-center gap-2 font-semibold">
          <Info aria-hidden="true" className="size-4 shrink-0 text-primary" />
          Limites de interpretação
        </div>
        <p className="font-medium text-foreground">
          {eligible
            ? "Índice IVO: elegível para cálculo pelo método aprovado"
            : "Índice IVO: sem número"}
        </p>
        {coverage.indexBlockers.length > 0 ? (
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-muted-foreground">
            {coverage.indexBlockers.map((blocker) => (
              <li key={blocker}>{blocker}</li>
            ))}
          </ul>
        ) : null}
        <p className="mt-1 text-xs text-muted-foreground">
          {coverage.stalenessPolicy === "nao_definida"
            ? "A janela de validade das leituras ainda não foi definida; nenhuma leitura é tratada como desatualizada."
            : coverage.stalenessPolicy === "invalida"
              ? "Não foi possível verificar a janela de validade. Confira a data de referência e o prazo do método."
              : "Janela de validade definida pelo método vigente."}
        </p>
      </div>
    </section>
  );
}

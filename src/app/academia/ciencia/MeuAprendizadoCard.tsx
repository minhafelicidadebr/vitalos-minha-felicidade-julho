// Cartão compacto "Meu aprendizado": uma ação principal, para a visão geral do colaborador.
// Usa o mesmo escopo e o mesmo armazenamento do bloco da Academia (nada novo é gravado aqui).
import { Link } from "@tanstack/react-router";
import { ArrowRight, RotateCcw } from "lucide-react";
import { nextAction } from "@/engine/learning/study-progress";
import { CATALOG } from "@/domain/academia/ciencia-em-pratica";
import { useStudyProgress, useStudyScope } from "./useStudyProgress";

const IDS = CATALOG.map((c) => c.id);

const REASON = {
  review_due: "Revisão com um caso diferente disponível.",
  in_progress: "Retome de onde parou.",
  revisit: "Na revisão, uma decisão pediu ajuste: vale praticar de novo.",
  suggestion: "Sugestão para começar.",
} as const;

export function MeuAprendizadoCard() {
  const scope = useStudyScope();
  const { doc, notice, loaded } = useStudyProgress(scope.scope);
  if (!scope.ready || !loaded) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        Carregando Meu aprendizado…
      </p>
    );
  }
  const next = nextAction(doc, IDS, new Date(), IDS[0] ?? null);
  const record = next ? CATALOG.find((c) => c.id === next.activityId) : null;
  return (
    <section
      data-ciencia
      aria-labelledby="meu-aprendizado-card"
      className="rounded-xl border border-primary/30 bg-primary/5 p-4"
    >
      <h3 id="meu-aprendizado-card" className="flex items-center gap-2 text-sm font-semibold">
        <RotateCcw aria-hidden="true" className="size-4 text-primary" /> Meu aprendizado
      </h3>
      {next && record ? (
        <>
          <p className="mt-2 font-serif text-lg">{record.title}</p>
          <p className="text-sm text-muted-foreground">{REASON[next.kind]}</p>
          <Link
            to="/academia/ciencia"
            search={{
              estudo: record.id,
              modo: next.kind === "review_due" ? "revisao" : undefined,
              refazer: next.kind === "revisit" ? 1 : undefined,
            }}
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            {next.label} <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </>
      ) : (
        <p className="mt-2 text-sm">Os dois estudos foram concluídos e revisados.</p>
      )}
      <p className="mt-2 text-xs text-muted-foreground">
        {notice === "unavailable" ? "Progresso não salvo." : "Salvo neste navegador"} ·{" "}
        <Link
          to="/academia/ciencia"
          className="underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
        >
          ver todos os estudos
        </Link>
      </p>
    </section>
  );
}

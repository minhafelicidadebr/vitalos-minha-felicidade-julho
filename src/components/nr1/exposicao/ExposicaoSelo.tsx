// Selo de origem da exposição (W3): diz de onde veio a ordem dos drivers, a versão da matriz e o
// limite de leitura. Aparece em toda tela que ordena drivers pela exposição.
import { Database, FlaskConical, ShieldCheck } from "lucide-react";
import { EXPOSICAO_COPY as C } from "@/domain/nr1/exposicao-copy";
import type { ExposicaoQ1State } from "./use-exposicao-q1";

export function ExposicaoSelo({ state }: { state: ExposicaoQ1State }) {
  if (state.status === "loading") {
    return (
      <p role="status" className="text-xs text-muted-foreground">
        {C.loading}
      </p>
    );
  }
  if (state.status !== "ready") {
    return (
      <p role="alert" className="rounded-xl border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
        {state.message}
      </p>
    );
  }
  const e = state.exposicao;
  const demo = e.origem === "demo_setor";
  const Icon = demo ? FlaskConical : e.origem === "q1_publicado" ? Database : ShieldCheck;
  return (
    <div data-exposicao-origem={e.origem} className="rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs">
      <p className="flex flex-wrap items-center gap-2">
        <Icon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-primary">{C.eyebrow}</span>
        <span className={demo ? "rounded bg-accent px-1.5 py-0.5 font-bold text-accent-foreground" : "font-semibold"}>
          {demo ? C.demo : e.origem === "q1_publicado" ? C.real(e.ciclo, e.fechadoEm) : e.origem === "protegida" ? C.protegida : C.semMedicao}
        </span>
      </p>
      {(e.origem === "q1_publicado" || e.origem === "demo_setor") && e.protegidas > 0 && (
        <p className="mt-1 text-muted-foreground">{C.protegidas(e.protegidas)}</p>
      )}
      <p className="mt-1 text-muted-foreground">{C.matriz(e.matrixVersion)}</p>
    </div>
  );
}

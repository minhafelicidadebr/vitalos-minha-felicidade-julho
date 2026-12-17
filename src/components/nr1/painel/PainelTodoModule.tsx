// Módulo do painel que ainda não existe na VitalOS: fica no lugar, mostra a folha da árvore GRO
// que o libera e não mostra número nenhum (D0.3).
import { CircleDashed } from "lucide-react";
import { ARVORE_GRO_Q1_V1 } from "@/domain/nr1/gro-tree/arvore-gro";
import { PAINEL_COPY, type PainelModule } from "@/domain/nr1/painel-copy";

export function PainelTodoModule({ module }: { module: PainelModule }) {
  if (module.destination.kind !== "a_fazer") return null;
  const { leaf, why } = module.destination;
  const folha = ARVORE_GRO_Q1_V1.folhas.find((f) => f.id === leaf.folha);
  return (
    <section aria-labelledby="painel-todo-title" className="rounded-2xl border border-dashed border-border bg-card p-5 shadow-xs sm:p-6">
      <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
        <CircleDashed className="h-4 w-4" aria-hidden="true" />
        {PAINEL_COPY.todo.eyebrow}
      </p>
      <h1 id="painel-todo-title" className="mt-2 font-serif text-2xl font-semibold">
        {module.label}
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{why}</p>
      {folha && (
        <div className="mt-4 rounded-xl border border-border bg-background p-4 text-sm">
          <p className="font-semibold">{PAINEL_COPY.todo.leaf(folha.id, folha.titulo)}</p>
          <p className="mt-1 text-muted-foreground">{folha.exigencia}</p>
          <p className="mt-2 font-mono text-xs text-muted-foreground">{PAINEL_COPY.todo.fatias(leaf.fatias)}</p>
        </div>
      )}
      <p className="mt-4 text-xs text-muted-foreground">{PAINEL_COPY.todo.noValue}</p>
    </section>
  );
}

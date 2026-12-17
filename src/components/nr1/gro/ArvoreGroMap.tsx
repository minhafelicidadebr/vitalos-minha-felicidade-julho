import { ARVORE_GRO_Q1_V1, resumirArvoreGro, SITUACOES_GRO, type ArvoreGro } from "@/domain/nr1/gro-tree/arvore-gro";
import { SITUACAO_LABEL } from "@/domain/nr1/gro-tree/arvore-gro-document";

const TOM = {
  diferencial: "border-primary/40 bg-primary/10",
  ja_fazemos: "border-primary/25 bg-primary/5",
  parcial: "border-accent/50 bg-accent/10",
  lacuna: "border-border bg-secondary/60",
} as const;

/** G9 · mapa da árvore GRO lido do catálogo. Mostra onde há evidência — não atesta conformidade. */
export function ArvoreGroMap({ arvore = ARVORE_GRO_Q1_V1 }: { arvore?: ArvoreGro }) {
  const r = resumirArvoreGro(arvore);
  return (
    <div className="min-w-0 space-y-4">
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Folhas por situação">
        {SITUACOES_GRO.map((s) => (
          <li key={s} className={`rounded-lg border p-3 ${TOM[s]}`}>
            <span className="block text-2xl font-semibold">{r.porSituacao[s]}</span>
            <span className="text-sm">{SITUACAO_LABEL[s]}</span>
          </li>
        ))}
      </ul>
      <div className="space-y-2">
        {arvore.ramos.map((ramo) => (
          <details key={ramo.id} className="rounded-lg border border-border bg-card p-3">
            <summary className="min-h-11 cursor-pointer py-2 font-medium">
              {ramo.id}. {ramo.nome}
            </summary>
            <ul className="mt-2 space-y-2 text-sm">
              {arvore.folhas
                .filter((f) => f.ramo === ramo.id)
                .map((f) => (
                  <li key={f.id} className={`rounded-md border p-2 ${TOM[f.situacao]}`}>
                    <span className="font-medium">{f.id} · {f.titulo}</span> — {SITUACAO_LABEL[f.situacao]}
                    <span className="block text-xs text-muted-foreground">
                      {f.exigencia} · evidência: {f.evidencia}
                      {f.fatias.length > 0 && ` · fatias: ${f.fatias.join(", ")}`}
                    </span>
                  </li>
                ))}
            </ul>
          </details>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Catálogo {arvore.versao} · {arvore.data}</p>
    </div>
  );
}

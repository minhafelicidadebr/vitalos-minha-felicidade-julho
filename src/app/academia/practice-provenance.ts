export type PracticeOrigin = "curated" | "self-selected" | "trail";

export type PracticeContext =
  | { kind: "institutional-editorial" }
  | { kind: "published-reading"; reference: string }
  | { kind: "synthetic-reading"; reference: string };

export const practiceOriginLabel: Record<PracticeOrigin, string> = {
  curated: "Recomendado para seu perfil · Leitura fictícia",
  "self-selected": "Escolhido por você · Caso fictício",
  trail: "Continuação da trilha · Caso fictício",
};

export function describePracticeOrigin(origin: PracticeOrigin, context?: PracticeContext) {
  if (!context || origin !== "curated") return { label: practiceOriginLabel[origin] };
  switch (context.kind) {
    case "published-reading":
      return { label: "Prática aberta a partir de leitura publicada", reference: context.reference };
    case "synthetic-reading":
      return { label: "Prática aberta a partir de um vínculo sintético de teste", reference: context.reference };
    case "institutional-editorial":
      return { label: "Curadoria por perfil · Caso fictício" };
  }
}

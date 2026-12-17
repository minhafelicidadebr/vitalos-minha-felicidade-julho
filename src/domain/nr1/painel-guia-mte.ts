// W2 · Cada módulo do Painel do Ciclo GRO declara as folhas da Árvore GRO do Q1 (mapa G9, catálogo
// arvore-gro-q1.v1.json) que ele cumpre. Cada folha aparece em EXATAMENTE um módulo (teste). A
// situação é a da VitalOS frente ao Guia (diferencial, já fazemos, parcial, lacuna) — não é avaliação
// nem certificação da organização que usa o painel.
import { ARVORE_GRO_Q1_V1, type FolhaGro } from "./gro-tree/arvore-gro";

export const PAINEL_MODULE_FOLHAS: Readonly<Record<string, readonly string[]>> = {
  visao: ["3.4", "7.1", "7.2"],
  empresa: ["1.1", "1.2", "1.3", "1.4", "5.3"],
  unidades: ["3.1", "3.2", "8.3"],
  ciclos: ["2.3", "4.7"],
  aep: ["5.1"],
  aet: ["5.2"],
  riscos: ["4.2", "4.3", "4.5", "4.6"],
  criterios: ["4.1"],
  controles: ["6.1", "4.4"],
  plano: ["6.2", "6.3", "6.4", "6.5"],
  documentos: ["8.1", "8.2", "2.4", "2.5"],
  governanca: ["2.2"],
  trilhas: ["2.1"],
  matriz: ["3.3"],
  copiloto: ["3.5"],
};

export function folhasDoModulo(moduleId: string): FolhaGro[] {
  const ids = PAINEL_MODULE_FOLHAS[moduleId] ?? [];
  return ids.map((id) => ARVORE_GRO_Q1_V1.folhas.find((f) => f.id === id)).filter((f): f is FolhaGro => Boolean(f));
}

export const PAINEL_GUIA_COPY = {
  eyebrow: "Guia de GRO do MTE",
  summary: (n: number) => (n === 1 ? "1 folha da árvore GRO neste módulo" : `${n} folhas da árvore GRO neste módulo`),
  scope:
    "Situação da VitalOS frente a cada exigência (mapa vivo G9, versão do catálogo indicada). Não é avaliação nem certificação da sua organização; subitens a conferir na NR-1 vigente.",
  versao: (v: string, data: string) => `Catálogo ${v} · ${data}`,
  subitem: "Subitem",
  falta: "Evidência que fecha",
  temos: "Evidência produzida",
  fatias: (f: readonly string[]) => `Fecha com: ${f.join(", ")}`,
} as const;

// Textos da tela de rascunho NR-1 · Onda 1 (Domínio B). Nunca concluem representatividade,
// conformidade ou diagnóstico; dizem a origem de cada informação.

import type { CoverageCell } from "@/engine/nr1/coverage-engine";

export const ONDA1_COPY = {
  title: "Inventário psicossocial · rascunho",
  intro:
    "Cenário sintético para revisar o método antes da coleta real, que segue bloqueada. Material educativo de apoio ao SST: não substitui o PGR nem a avaliação de profissional habilitado.",
  coverageTitle: "Adesão por grupo",
  coverageNote: (refPct: number) =>
    `Adesão = respostas válidas ÷ quadro informado pela empresa. A referência de ${refPct}% é um parâmetro demonstrativo para aviso; não indica se o grupo está representado e nunca bloqueia a leitura.`,
  inventoryTitle: "Inventário (três elementos por linha)",
  inventoryNote:
    "Cada linha mostra de onde vem a informação. Só o que o SST validou é perigo identificado; sinal, hipótese e evidência observada orientam a conferência.",
  factorsTitle: "Quadro de fatores psicossociais",
  factorsSourcePending:
    "Lista de fatores em conferência: os nomes ainda serão conferidos com o texto oficial do guia do MTE, e o vínculo com as dimensões é hipótese a validar pelo SST.",
  listeningTitle: "Tarefas de escuta abertas",
  sentinelTitle: "Triagem protegida (itens de comportamentos ofensivos)",
  sentinelOff:
    "Protótipo desligado. A regra por tipo de relato ainda não foi aprovada; nenhum relato é contado, somado ou mostrado aqui. Situações de violência ou assédio seguem pelos canais da empresa.",
  criteriaTitle: "Critérios de avaliação",
  criteriaNote: (id: string) =>
    `Classificação calculada pelo contrato ${id} (matriz 4×4, severidade estrutural pelo crosswalk). O documento de critérios é gerado do mesmo contrato.`,
  loading: "Montando o rascunho sintético…",
  error: "Não foi possível montar o rascunho. Tente novamente.",
  retry: "Tentar novamente",
  empty: "Nenhum grupo declarado ainda. Cadastre os grupos de trabalho na preparação Q1 para começar o rascunho.",
  protectedGroup: "Grupo com menos de 5 respostas: sem leitura própria, para proteger quem respondeu.",
  perigoPending: "A descrever pelo SST",
  fontesHypothesis: "Hipótese (crosswalk)",
  fontesEvidence: "Evidência observada na preparação",
  fontesNone: "Sem dados",
} as const;

export function coverageCellText(cell: CoverageCell): string {
  switch (cell.state) {
    case "protected":
      return "Protegido (menos de 5 respostas ou para evitar dedução por diferença)";
    case "no_headcount":
      return "Quadro não informado — informe o número de pessoas do grupo";
    case "inconsistent":
      return "Aviso: o quadro informado é menor que as respostas — confira o cadastro";
    case "visible":
      return cell.warning === "below_reference"
        ? `${cell.ratePct}% de adesão · aviso: abaixo da referência demonstrativa; reforce o convite e a escuta`
        : `${cell.ratePct}% de adesão`;
  }
}

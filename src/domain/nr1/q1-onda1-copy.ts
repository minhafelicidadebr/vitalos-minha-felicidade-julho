// Textos da tela de rascunho NR-1 · Onda 1 (Domínio B). Nunca concluem representatividade,
// conformidade ou diagnóstico; dizem a origem de cada informação.

import type { CoverageCell } from "@/engine/nr1/coverage-engine";
import type { SentinelDisclosure } from "@/engine/nr1/sentinel-triage-engine";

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
  factorsSource:
    "Fatores conferidos com a listagem exemplificativa do guia do MTE sobre fatores de riscos psicossociais (2025, p. 7). A lista não esgota os perigos da organização, e o vínculo com as dimensões do questionário é hipótese a validar pelo SST.",
  listeningTitle: "Tarefas de escuta abertas",
  sentinelTitle: "Triagem protegida (itens de comportamentos ofensivos)",
  sentinelSynthetic:
    "Ensaio sintético: qualquer resposta \"sim\" nos itens 20 a 23 aciona a triagem protegida, sem regra de frequência. Nada é contado nem somado; grupo com menos de 5 respostas não diz se houve relato.",
  sentinelNotPublished: "Sem publicação nesta rodada: a triagem só sai com pelo menos 5 respostas no total.",
  sentinelRealOff:
    "Na coleta real o recurso segue desligado até aprovação metodológica. Situações de violência ou assédio seguem pelos canais da empresa.",
  criteriaTitle: "Critérios de avaliação",
  criteriaNote: (id: string) =>
    `Classificação calculada pelo contrato ${id} (matriz 4×4, severidade estrutural pelo crosswalk). O documento de critérios é gerado do mesmo contrato.`,
  loading: "Montando o rascunho sintético…",
  denied: "Este rascunho não está disponível para a sua conta.",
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

export function sentinelDisclosureText(d: SentinelDisclosure): string {
  switch (d.state) {
    case "protected":
      return "Protegido (menos de 5 respostas): nada é dito sobre relatos neste grupo";
    case "withheld":
      return "Não divulgado: o total revelaria, por diferença, um grupo protegido";
    case "not_disclosed":
      return "Não divulgado nesta publicação";
    case "triage_required":
      return "Há relato a acolher pela triagem protegida (sem contagem)";
    case "no_triage_signal":
      return "Sem relato para triagem nesta coleta sintética";
  }
}

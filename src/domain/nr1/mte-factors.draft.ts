// Quadro de fatores de risco psicossocial — RASCUNHO (E4).
//
// ESTADO DA FONTE: a lista abaixo NÃO foi conferida contra o texto oficial do Guia do MTE
// (o repositório não guarda o guia; a tentativa de ler a cópia oficial no gov.br em 09/12/2026
// não encontrou o arquivo). Os rótulos são transcrição de trabalho e ficam marcados como
// pendentes até conferência literal com o guia oficial (arquivo + hash), registrada em
// docs/vitalos/decisions/Q1_NR1_PENDENCIAS_2026-12-09.md. A tela mostra esse estado.
//
// O vínculo fator → dimensão COPSOQ e fator → controle da preparação é HIPÓTESE VitalOS para
// organizar o rascunho; não é mapeamento oficial e precisa de validação do SST designado.
// Fatores sem dimensão correspondente na bateria ficam "Sem dados" até haver escuta.

import type { FactorMapping } from "@/engine/nr1/inventory-draft-engine";

export const MTE_FACTORS_DRAFT_STATUS = {
  id: "mte-fatores.rascunho.v0",
  sourceCheck: "pendente_conferencia_textual" as const,
  mappingStatus: "hipotese_vitalos_a_validar_pelo_sst" as const,
};

export const MTE_FACTORS_DRAFT: Array<FactorMapping & { label: string }> = [
  { id: "assedio", label: "Assédio de qualquer natureza", dimensionIds: [], controlKeys: ["harassment", "listening", "conduct"] },
  { id: "gestao_mudancas", label: "Má gestão de mudanças organizacionais", dimensionIds: ["predictability", "insecurity"], controlKeys: ["communication"] },
  { id: "clareza_papel", label: "Baixa clareza de papel ou função", dimensionIds: ["role_clarity"], controlKeys: ["roles"] },
  { id: "recompensas", label: "Baixas recompensas e reconhecimento", dimensionIds: ["recognition"], controlKeys: ["recognition", "career"] },
  { id: "suporte", label: "Falta de suporte ou apoio no trabalho", dimensionIds: ["social_support", "leadership_quality"], controlKeys: ["support", "leadership"] },
  { id: "controle", label: "Baixo controle no trabalho ou falta de autonomia", dimensionIds: ["influence"], controlKeys: ["participation", "flexibility"] },
  { id: "justica", label: "Baixa justiça organizacional", dimensionIds: ["recognition"], controlKeys: ["career", "feedback"] },
  { id: "eventos_violentos", label: "Eventos violentos ou traumáticos", dimensionIds: [], controlKeys: ["occupational"] },
  { id: "subcarga", label: "Baixa demanda no trabalho (subcarga)", dimensionIds: [], controlKeys: ["rotation"] },
  { id: "sobrecarga", label: "Excesso de demandas no trabalho (sobrecarga)", dimensionIds: ["demands_quant", "work_pace", "demands_emotional"], controlKeys: ["process", "breaks"] },
  { id: "relacionamentos", label: "Maus relacionamentos no local de trabalho", dimensionIds: ["community", "social_support"], controlKeys: ["mediation", "meetings"] },
  { id: "comunicacao_dificil", label: "Trabalho em condições de difícil comunicação", dimensionIds: [], controlKeys: ["engagement"] },
  { id: "remoto_isolado", label: "Trabalho remoto e isolado", dimensionIds: [], controlKeys: ["flexibility"] },
];

export const FACTOR_STATE_LABEL = {
  identificado: "Identificado",
  indicios: "Indícios",
  nao_identificado: "Não identificado",
  sem_dados: "Sem dados",
} as const;

export const INVENTORY_LAYER_LABEL = {
  sinal: "Sinal (dado agregado)",
  hipotese: "Hipótese (driver / crosswalk)",
  evidencia_observada: "Evidência observada (preparação Q1)",
  perigo_validado: "Perigo validado pelo SST",
  sem_dados: "Sem dados",
} as const;

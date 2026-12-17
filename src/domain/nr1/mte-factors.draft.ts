// Quadro de fatores de risco psicossociais — RASCUNHO (E4).
//
// FONTE CONFERIDA (09/12/2026): MTE, "NR-1 · Gerenciamento de riscos ocupacionais (GRO) · Guia de
// informações sobre os Fatores de Riscos Psicossociais Relacionados ao Trabalho", Brasília, 2025,
// p. 7, "Listagem exemplificativa de fatores de risco psicossociais relacionados ao trabalho".
// URL: https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/guia-nr-01-revisado.pdf
// SHA-256 do PDF baixado: 6f713c2b73743516794ec591a7e98daeecbdfc6ca7e19877b682d29b8c21a063.
// Rótulos e possíveis consequências transcritos LITERALMENTE, na ordem do guia (inclusive
// "Más relacionamentos"). A lista é EXEMPLIFICATIVA: não esgota os perigos da organização.
//
// O vínculo fator → dimensão COPSOQ e fator → controle da preparação é HIPÓTESE VitalOS para
// organizar o rascunho; não é mapeamento oficial e precisa de validação do SST designado.
// Fatores sem dimensão correspondente na bateria ficam "Sem dados" até haver escuta.

import type { FactorMapping } from "@/engine/nr1/inventory-draft-engine";

export const MTE_FACTORS_DRAFT_STATUS = {
  id: "mte-fatores.rascunho.v1",
  sourceCheck: "conferido_texto_oficial" as const,
  source: {
    title: "Guia de informações sobre os Fatores de Riscos Psicossociais Relacionados ao Trabalho (MTE, 2025)",
    page: 7,
    accessedOn: "2026-12-09",
    sha256: "6f713c2b73743516794ec591a7e98daeecbdfc6ca7e19877b682d29b8c21a063",
    listNature: "exemplificativa" as const,
  },
  mappingStatus: "hipotese_vitalos_a_validar_pelo_sst" as const,
};

export const MTE_FACTORS_DRAFT: Array<FactorMapping & { label: string; officialConsequence: string }> = [
  { id: "assedio", label: "Assédio de qualquer natureza no trabalho", officialConsequence: "Transtorno mental", dimensionIds: [], controlKeys: ["harassment", "listening", "conduct"] },
  { id: "gestao_mudancas", label: "Má gestão de mudanças organizacionais", officialConsequence: "Transtorno mental; DORT", dimensionIds: ["predictability", "insecurity"], controlKeys: ["communication"] },
  { id: "clareza_papel", label: "Baixa clareza de papel/função", officialConsequence: "Transtorno mental", dimensionIds: ["role_clarity"], controlKeys: ["roles"] },
  { id: "recompensas", label: "Baixas recompensas e reconhecimento", officialConsequence: "Transtorno mental", dimensionIds: ["recognition"], controlKeys: ["recognition", "career"] },
  { id: "suporte", label: "Falta de suporte/apoio no trabalho", officialConsequence: "Transtorno mental", dimensionIds: ["social_support", "leadership_quality"], controlKeys: ["support", "leadership"] },
  { id: "controle", label: "Baixo controle no trabalho/Falta de autonomia", officialConsequence: "Transtorno mental; DORT", dimensionIds: ["influence"], controlKeys: ["participation", "flexibility"] },
  { id: "justica", label: "Baixa justiça organizacional", officialConsequence: "Transtorno mental", dimensionIds: ["recognition"], controlKeys: ["career", "feedback"] },
  { id: "eventos_violentos", label: "Eventos violentos ou traumáticos", officialConsequence: "Transtorno mental", dimensionIds: [], controlKeys: ["occupational"] },
  { id: "subcarga", label: "Baixa demanda no trabalho (subcarga)", officialConsequence: "Transtorno mental", dimensionIds: [], controlKeys: ["rotation"] },
  { id: "sobrecarga", label: "Excesso de demandas no trabalho (sobrecarga)", officialConsequence: "Transtorno mental; DORT", dimensionIds: ["demands_quant", "work_pace", "demands_emotional"], controlKeys: ["process", "breaks"] },
  { id: "relacionamentos", label: "Más relacionamentos no local de trabalho", officialConsequence: "Transtorno mental", dimensionIds: ["community", "social_support"], controlKeys: ["mediation", "meetings"] },
  { id: "comunicacao_dificil", label: "Trabalho em condições de difícil comunicação", officialConsequence: "Transtorno mental", dimensionIds: [], controlKeys: ["engagement"] },
  { id: "remoto_isolado", label: "Trabalho remoto e isolado", officialConsequence: "Transtorno mental; Fadiga", dimensionIds: [], controlKeys: ["flexibility"] },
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

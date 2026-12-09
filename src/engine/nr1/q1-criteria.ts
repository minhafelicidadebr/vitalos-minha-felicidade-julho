// Q1 · Critérios executáveis de avaliação de risco (NR-1 1.5.4.4.2.2) — contrato versionado.
//
// Este registro é a ÚNICA fonte dos números que o motor usa para classificar risco
// psicossocial: faixas de probabilidade, origem da severidade, matriz, níveis, prioridade,
// prazos e regra de tolerabilidade. O `pgr-engine` lê daqui; o documento de critérios
// (`docs/vitalos/criterios/Q1_CRITERIOS_V1.md`) é GERADO daqui pela camada de domínio; um
// teste de paridade falha se cálculo e documento divergirem.
//
// v1 = transcrição exata do comportamento já existente (Onda 1, 09/12/2026). Nenhum número
// mudou. Qualquer mudança de número exige NOVA versão (q1-criteria.v2), nunca edição desta —
// ondas antigas e o pré-teste Q1–Q2 continuam lidos pela v1.
//
// Engine ≠ Domínio: só códigos e números; rótulos de tela/documento vivem em `src/domain`.
// A matriz é 4×4 (probabilidade 1–4 × severidade 1–4 → pontuação 1..16). Os cortes são
// critério de gestão VitalOS, não parte do instrumento COPSOQ nem corte publicado da II-Br, e
// nenhuma fonte oficial conferida os sustenta (ver `methodStatus`).

export type CriteriaProbabilityBand = "baixa" | "media" | "alta" | "muito_alta";
export type CriteriaSeverityBand = "leve" | "moderada" | "alta" | "severa";
export type CriteriaRiskLevel = "baixo" | "moderado" | "alto" | "critico";
export type CriteriaPriority = "altissima" | "alta" | "moderada" | "baixa";

/** Classificação dos cortes frente às fontes oficiais. Nunca "sustentado" sem fonte registrada. */
export type CriteriaCutStatus = "criterio_interno_pendente_revisao_metodologica" | "sustentado_por_fonte_oficial";
export type CriteriaMethodGap =
  | "probabilidade_sem_eficacia_das_medidas"
  | "severidade_sem_magnitude_por_perigo"
  | "prioridade_sem_numero_de_trabalhadores";

export interface Q1Criteria {
  id: string;
  version: number;
  status: "vigente";
  /** Escala da carga de entrada: 0..100, alto = pior (exposição agregada da dimensão). */
  loadScale: { min: number; max: number };
  /** Probabilidade: primeira faixa cujo `minLoad` ≤ carga (ordem decrescente). */
  probability: ReadonlyArray<{ band: CriteriaProbabilityBand; score: number; minLoad: number }>;
  /** Severidade: origem ESTRUTURAL — célula prioritária mais forte do driver no crosswalk. */
  severity: {
    origin: "crosswalk_celula_prioritaria";
    rules: ReadonlyArray<{
      when: "critical" | "P0" | "P1" | "P2_ou_sem_celula";
      score: number;
      band: CriteriaSeverityBand;
    }>;
  };
  matrix: { probabilityScores: readonly number[]; severityScores: readonly number[]; operation: "produto" };
  /** Nível: primeira faixa cujo `minScore` ≤ pontuação (ordem decrescente). */
  levels: ReadonlyArray<{ level: CriteriaRiskLevel; minScore: number }>;
  priorityByLevel: Readonly<Record<CriteriaRiskLevel, CriteriaPriority>>;
  deadlineByLevel: Readonly<Record<CriteriaRiskLevel, { months: number | null; kind: "imediato" | "teto_meses" | "continuo" }>>;
  tolerability: {
    /** Tolerável quando o risco residual estimado é este nível. */
    tolerableResidual: CriteriaRiskLevel;
    /** Redução do residual (em níveis) conforme execução de medidas de fonte. */
    residualDrop: { allSourceImplemented: number; partialImplemented: number; noSourceOrNone: number };
    /** Nível que sempre exige ação imediata, independentemente do residual. */
    immediateActionLevel: CriteriaRiskLevel;
  };
  /**
   * Estado metodológico (conferência de 09/12/2026). A NR-1 exige critérios documentados pela
   * organização, mas não prescreve faixas, matriz nem pontos de corte; por isso os cortes desta
   * versão são critério interno, pendente de revisão metodológica. Lacunas frente aos requisitos
   * mínimos ficam declaradas aqui e no documento gerado.
   */
  methodStatus: {
    probabilityCuts: CriteriaCutStatus;
    levelCuts: CriteriaCutStatus;
    deadlines: CriteriaCutStatus;
    gaps: readonly CriteriaMethodGap[];
  };
}

export const Q1_CRITERIA_V1: Q1Criteria = {
  id: "q1-criteria.v1",
  version: 1,
  status: "vigente",
  loadScale: { min: 0, max: 100 },
  probability: [
    { band: "muito_alta", score: 4, minLoad: 75 },
    { band: "alta", score: 3, minLoad: 60 },
    { band: "media", score: 2, minLoad: 40 },
    { band: "baixa", score: 1, minLoad: -Infinity },
  ],
  severity: {
    origin: "crosswalk_celula_prioritaria",
    rules: [
      { when: "critical", score: 4, band: "severa" },
      { when: "P0", score: 3, band: "alta" },
      { when: "P1", score: 2, band: "moderada" },
      { when: "P2_ou_sem_celula", score: 1, band: "leve" },
    ],
  },
  matrix: { probabilityScores: [1, 2, 3, 4], severityScores: [1, 2, 3, 4], operation: "produto" },
  levels: [
    { level: "critico", minScore: 12 },
    { level: "alto", minScore: 8 },
    { level: "moderado", minScore: 4 },
    { level: "baixo", minScore: -Infinity },
  ],
  priorityByLevel: { critico: "altissima", alto: "alta", moderado: "moderada", baixo: "baixa" },
  deadlineByLevel: {
    critico: { months: null, kind: "imediato" },
    alto: { months: 3, kind: "teto_meses" },
    moderado: { months: 9, kind: "teto_meses" },
    baixo: { months: null, kind: "continuo" },
  },
  tolerability: {
    tolerableResidual: "baixo",
    residualDrop: { allSourceImplemented: 2, partialImplemented: 1, noSourceOrNone: 0 },
    immediateActionLevel: "critico",
  },
  methodStatus: {
    probabilityCuts: "criterio_interno_pendente_revisao_metodologica",
    levelCuts: "criterio_interno_pendente_revisao_metodologica",
    deadlines: "criterio_interno_pendente_revisao_metodologica",
    gaps: [
      "probabilidade_sem_eficacia_das_medidas",
      "severidade_sem_magnitude_por_perigo",
      "prioridade_sem_numero_de_trabalhadores",
    ],
  },
};

/** Registro de versões. Ondas gravadas guardam o `id`; leitura sempre pela versão gravada. */
export const Q1_CRITERIA_REGISTRY: Readonly<Record<string, Q1Criteria>> = {
  [Q1_CRITERIA_V1.id]: Q1_CRITERIA_V1,
};

export function probabilityByCriteria(load: number, c: Q1Criteria = Q1_CRITERIA_V1) {
  const hit = c.probability.find((p) => load >= p.minLoad)!;
  return { band: hit.band, score: hit.score };
}

export function severityRuleScore(
  when: Q1Criteria["severity"]["rules"][number]["when"],
  c: Q1Criteria = Q1_CRITERIA_V1,
) {
  return c.severity.rules.find((r) => r.when === when)!;
}

export function severityBandForScore(score: number, c: Q1Criteria = Q1_CRITERIA_V1): CriteriaSeverityBand {
  // Maior regra cujo score ≤ score informado (scores fora de 1..4 caem nas pontas).
  const sorted = [...c.severity.rules].sort((a, b) => b.score - a.score);
  return (sorted.find((r) => score >= r.score) ?? sorted[sorted.length - 1]!).band;
}

export function levelByCriteria(score: number, c: Q1Criteria = Q1_CRITERIA_V1): CriteriaRiskLevel {
  return c.levels.find((l) => score >= l.minScore)!.level;
}

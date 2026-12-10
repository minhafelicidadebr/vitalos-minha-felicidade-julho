// Fixtures SINTÉTICAS da Onda 1 NR-1 (E3, E4, E5). Nenhum dado real; grupos fictícios.
// Cargas 0..100 agregadas (alto = pior), já depois do k-anonimato.

import type { CoverageRecorteInput } from "@/engine/nr1/coverage-engine";
import type { InventoryGroupInput, ObservedEvidence, SstReview } from "@/engine/nr1/inventory-draft-engine";
import type { SentinelPartition, SentinelRespondent } from "@/engine/nr1/sentinel-triage-engine";
import type { CycleStage } from "@/engine/nr1/hr-cycle-engine";

export const ONDA1_GROUP_LABEL: Record<string, string> = {
  turno_a: "Turno fictício A",
  turno_b: "Turno fictício B",
  equipe_c: "Equipe fictícia C",
};

/** Dimensões de exposição COPSOQ do crosswalk (desfechos ficam fora do inventário). */
export const ONDA1_DIMENSIONS = [
  "demands_quant",
  "work_pace",
  "demands_emotional",
  "influence",
  "meaning",
  "predictability",
  "role_clarity",
  "leadership_quality",
  "social_support",
  "recognition",
  "community",
  "insecurity",
];

export const ONDA1_GROUPS: InventoryGroupInput[] = [
  {
    groupId: "turno_a",
    visible: true,
    dimensions: [
      { dimensionId: "demands_quant", load: 72 },
      { dimensionId: "work_pace", load: 64 },
      { dimensionId: "demands_emotional", load: 38 },
      { dimensionId: "influence", load: 45 },
      { dimensionId: "meaning", load: 22 },
      { dimensionId: "predictability", load: 41 },
      { dimensionId: "role_clarity", load: 30 },
      { dimensionId: "leadership_quality", load: 35 },
      { dimensionId: "social_support", load: 28 },
      { dimensionId: "recognition", load: 52 },
      { dimensionId: "community", load: 18 },
      { dimensionId: "insecurity", load: 26 },
    ],
  },
  {
    groupId: "turno_b",
    visible: true,
    dimensions: [
      { dimensionId: "demands_quant", load: 48 },
      { dimensionId: "work_pace", load: 39 },
      { dimensionId: "demands_emotional", load: 33 },
      { dimensionId: "influence", load: 29 },
      { dimensionId: "meaning", load: 20 },
      { dimensionId: "predictability", load: 61 },
      { dimensionId: "role_clarity", load: 25 },
      { dimensionId: "leadership_quality", load: 31 },
      { dimensionId: "social_support", load: 27 },
      { dimensionId: "recognition", load: 36 },
      { dimensionId: "community", load: 21 },
      { dimensionId: "insecurity", load: 44 },
    ],
  },
  { groupId: "equipe_c", visible: false, dimensions: [] },
];

export const ONDA1_EVIDENCE: ObservedEvidence[] = [
  {
    groupId: "turno_a",
    controlKey: "breaks",
    coverage: "partial",
    source: "dialogue",
    gap: "A primeira hora do turno ficou sem cobertura para as pausas.",
  },
  { groupId: "turno_b", controlKey: "communication", coverage: "covered", source: "document", gap: null },
];

export const ONDA1_REVIEWS: SstReview[] = [
  {
    groupId: "turno_a",
    factorId: "sobrecarga",
    decision: "validado",
    hazardDescription:
      "Cenário sintético: ritmo sem pausa coberta na primeira hora do turno, com possível fadiga e tensão.",
    reviewedAt: "2027-02-10",
  },
];

export const ONDA1_COVERAGE: CoverageRecorteInput[] = [
  { key: "turno_a", responses: 14, headcount: 20 },
  { key: "turno_b", responses: 9, headcount: 18 },
  { key: "equipe_c", responses: 3, headcount: 6 },
];

// ─── E1 · população SINTÉTICA para a triagem protegida (itens 20–23) ─────────
// Só para o ensaio local: código 1 = "sim", 0 = "não". Grupos com as mesmas contagens da adesão.
// `base`: A tem um "sim" (visível), B nenhum, C (n = 3, protegido) um "sim".
// `diferenca`: só C tem "sim" — o total não pode sair, senão revelaria C por diferença.


/**
 * Cenários sintéticos do ensaio. `base`/`diferenca`: um grupo com n < 5 (C). `completo`: nenhum grupo
 * suprimido (leitura disponível). `varios`: dois grupos com n < 5 (B e C). Rodada N.
 */
export const ONDA1_SCENARIOS = ["base", "diferenca", "completo", "varios"] as const;
export type Onda1SentinelScenario = (typeof ONDA1_SCENARIOS)[number];

/** Adesão sintética por cenário (mesmos quadros; só as respostas mudam). */
export function onda1CoverageFor(scenario: Onda1SentinelScenario): CoverageRecorteInput[] {
  if (scenario === "completo") return ONDA1_COVERAGE.map((r) => (r.key === "equipe_c" ? { ...r, responses: 6 } : { ...r }));
  if (scenario === "varios") return ONDA1_COVERAGE.map((r) => (r.key === "turno_b" ? { ...r, responses: 3 } : { ...r }));
  return ONDA1_COVERAGE.map((r) => ({ ...r }));
}

function people(group: string, n: number, simAt: number[]): SentinelRespondent[] {
  return Array.from({ length: n }, (_, i) => ({
    recortes: { grupo: group },
    answers: { "20": 0, "21": simAt.includes(i) ? 1 : 0, "22": 0, "23": 0 },
  }));
}

export function onda1SentinelPopulation(scenario: Onda1SentinelScenario): SentinelRespondent[] {
  return [
    ...people("turno_a", 14, scenario === "diferenca" ? [] : [3]),
    ...people("turno_b", scenario === "varios" ? 3 : 9, []),
    ...people("equipe_c", scenario === "completo" ? 6 : 3, scenario === "completo" ? [] : [1]),
  ];
}

export const ONDA1_SENTINEL_PARTITIONS: SentinelPartition[] = [
  { id: "grupo", keys: ["turno_a", "turno_b", "equipe_c"] },
];

// ─── Onda 2 · marcos SINTÉTICOS do ciclo para a visão operacional do RH ─────
// Data de referência fixa para o cenário ser reproduzível. Designação do SST e registro de
// perigos vêm do banco; comunicado e marcos são do cenário de demonstração.
export const ONDA2_CYCLE_KEY = "2027-T1";
export const ONDA2_REFERENCE_DATE = "2027-02-20";
export const ONDA2_NOTICE_PUBLISHED = true;
export const ONDA2_MILESTONES: Array<{ stage: CycleStage; dueOn: string; done: boolean }> = [
  { stage: "preparacao", dueOn: "2027-01-31", done: true },
  { stage: "revisao_tecnica", dueOn: "2027-02-15", done: false },
  { stage: "coleta", dueOn: "2027-03-05", done: false },
  { stage: "inventario", dueOn: "2027-04-15", done: false },
  { stage: "plano_acao", dueOn: "2027-05-15", done: false },
  { stage: "devolutiva", dueOn: "2027-06-15", done: false },
];

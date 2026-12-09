// Fixtures SINTÉTICAS da Onda 1 NR-1 (E3, E4, E5). Nenhum dado real; grupos fictícios.
// Cargas 0..100 agregadas (alto = pior), já depois do k-anonimato.

import type { CoverageRecorteInput } from "@/engine/nr1/coverage-engine";
import type { InventoryGroupInput, ObservedEvidence, SstReview } from "@/engine/nr1/inventory-draft-engine";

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

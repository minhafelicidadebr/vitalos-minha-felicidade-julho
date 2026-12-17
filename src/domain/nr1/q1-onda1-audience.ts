// Q1 · contrato de acesso por papel (Onda 2). O papel vem SEMPRE do servidor: perfil da sessão,
// organização da sessão, módulo Q1 habilitado e, para o SST, DESIGNAÇÃO ativa no ciclo pedido.
// O cliente não escolhe papel, organização nem seção. Substitui o antigo "SST vê tudo" por
// listas fechadas: as chaves que cada papel pode receber estão fixadas abaixo e um teste compara
// a resposta real com elas. CIPA: nenhuma permissão nova nesta onda (perfil não mapeado = recusa).

import type { Onda1SentinelScenario } from "./q1-nr1-onda1.fixtures";
import type { ProtectedPending } from "@/engine/nr1/protected-pending-engine";
import type { PublishedCoverage, PublishedInventoryDraft, PublishedSentinel } from "@/engine/nr1/publication-projection";
import type { HazardManagementView, HazardSstView } from "@/engine/nr1/hazard-register-engine";
import type { HrCycleView } from "@/engine/nr1/hr-cycle-engine";
import type { GroRole, Q1Projection } from "@/domain/survey/q1-formative-feedback";

export type Q1Audience = "trabalhador" | "lideranca" | "rh" | "sst_designado";

export type Onda1Section =
  | "ciclo"
  | "devolutiva"
  | "adesao"
  | "perigos_gestao"
  | "perigos_sst"
  | "inventario"
  | "fatores"
  | "triagem"
  | "criterios";

/** Perfil da organização → papel. SST_PROFISSIONAL só vira `sst_designado` com designação no ciclo. */
export const Q1_PROFILE_ROLE: Readonly<Record<string, Exclude<Q1Audience, "sst_designado"> | "sst">> = {
  COLABORADOR: "trabalhador",
  LIDER_EQUIPE: "lideranca",
  RH_ADMIN: "rh",
  SST_PROFISSIONAL: "sst",
};

/**
 * Painel do Ciclo GRO · perfis que SÓ LEEM o painel (aprovado pela fundadora em 17/12/2026).
 * Não entram em Q1_PROFILE_ROLE: nenhuma outra tela do Q1 muda, e nenhuma escrita os aceita
 * (o banco recusa de novo em todas as RPCs de escrita do GRO).
 */
export const PAINEL_GRO_LEITURA_EXECUTIVA: readonly string[] = ["CHRO", "C_LEVEL"];

/**
 * CIPA lê SÓ a exposição agregada do Q1 (Matriz e catálogo de drivers do painel) — decisão da
 * fundadora em 17/12/2026. Não entra no Painel do Ciclo GRO, não lê a camada empírica e não grava
 * nada: todas as escritas continuam em `authorizePainelGroAccess`, que recusa este perfil.
 */
export const EXPOSICAO_Q1_LEITURA_CIPA: readonly string[] = ["CIPA_MEMBRO"];

export const ONDA1_SECTIONS: Readonly<Record<Q1Audience, readonly Onda1Section[]>> = {
  // Trabalhador: devolutiva do grupo e como participar. Nada por grupo, nenhuma contagem.
  trabalhador: ["devolutiva"],
  // Liderança: devolutiva, adesão publicável e perigos da organização sem autor nem evidência.
  lideranca: ["devolutiva", "adesao", "perigos_gestao"],
  // RH: começa por estado do ciclo, prazos e pendências; adesão só onde o recorte é publicável.
  rh: ["ciclo", "adesao", "perigos_gestao"],
  // SST designado no ciclo: conduz inventário e revisão de perigos; triagem só sintética.
  sst_designado: ["devolutiva", "adesao", "inventario", "fatores", "perigos_sst", "triagem", "criterios"],
};

export function feedbackRoleFor(a: Q1Audience): GroRole | null {
  return a === "sst_designado" ? "sst" : a === "rh" ? null : a;
}

/** Resposta do servidor: só as seções do papel, já agregadas e suprimidas. */
export interface Onda1RoleView {
  audience: Q1Audience;
  cycleKey: string;
  sections: Onda1Section[];
  feedback?: Q1Projection;
  groupLabel?: Record<string, string>;
  hrCycle?: HrCycleView & { referenceDate: string; synthetic: true };
  coverage?: PublishedCoverage;
  hazardsManagement?: HazardManagementView[];
  hazardsSst?: HazardSstView[];
  declaredGroups?: string[];
  /** SST designado: leitura por grupo publicada para todos ou retida para todos (tudo-ou-nada). */
  groupPublication?: "publicado" | "retido";
  inventory?: {
    draft: PublishedInventoryDraft;
    /** Cadastro de grupos expostos, na ordem declarada, sem atributo de publicação. */
    groups: Array<{ groupId: string }>;
    dimensionLabel: Record<string, string>;
    driverLabel: Record<string, string>;
  };
  /** Rodada N: sem `publication` nem `reason`; indisponibilidade de qualquer causa = estado neutro. */
  sentinel?: { scenario: Onda1SentinelScenario; result: PublishedSentinel };
  /** Só SST designado: pendência protegida constante (sem grupo, contagem nem sinal). */
  protectedPending?: ProtectedPending;
}

/** Chaves que NUNCA atravessam a fronteira, para nenhum papel (respostas brutas, contagens, pessoas). */
export const Q1_FORBIDDEN_KEYS: readonly string[] = [
  "answers",
  "respondents",
  "responses",
  "headcount",
  "rawResponses",
  "userId",
  "actorId",
  "reviewerId",
  "email",
  "orgId",
];

const FEEDBACK_KEYS = ["feedback", "synthetic", "cycle", "label", "state", "observation", "guidance"];
// Sem "reason": o motivo da supressão (n < k ou secundária) nunca sai do servidor.
const COVERAGE_KEYS = ["groupLabel", "coverage", "paramsId", "referencePct", "referenceStatus", "total", "recortes", "key", "cell", "state", "ratePct", "warning", "blocking"];
const MANAGEMENT_HAZARD_KEYS = ["hazardsManagement", "hazardId", "label", "possibleConsequence", "state", "version", "groups"];

/**
 * Lista EXATA de chaves (em qualquer nível) que cada papel recebe. O teste de contrato monta a
 * resposta real e exige igualdade com esta lista — campo novo só entra mudando o contrato.
 */
export const Q1_PAYLOAD_KEYS: Readonly<Record<Q1Audience, readonly string[]>> = {
  trabalhador: ["audience", "cycleKey", "sections", ...FEEDBACK_KEYS],
  lideranca: ["audience", "cycleKey", "sections", ...FEEDBACK_KEYS, ...COVERAGE_KEYS, ...MANAGEMENT_HAZARD_KEYS],
  rh: [
    "audience", "cycleKey", "sections",
    "hrCycle", "currentStage", "milestones", "stage", "dueOn", "status", "daysLeft", "pending", "id", "level", "count", "referenceDate", "synthetic",
    ...COVERAGE_KEYS, ...MANAGEMENT_HAZARD_KEYS,
  ],
  sst_designado: [
    "audience", "cycleKey", "sections", ...FEEDBACK_KEYS, ...COVERAGE_KEYS,
    "hazardsSst", "hazardId", "version", "content", "description", "possibleConsequence", "groupIds", "origin", "evidenceRef", "proposedBy", "history", "sequence", "from", "to", "byRole", "rationale", "at",
    "declaredGroups",
    "inventory", "draft", "status", "criteriaId", "lines", "groupId", "dimensionId", "factorIds", "signal", "load", "probability", "hypotheses", "driverId", "priority", "evidence", "controlKey", "source", "gap", "coverage", "validated", "factorId", "decision", "hazardDescription", "reviewedAt", "layer", "elements", "perigo", "fontes", "controlKeys", "driverIds", "grupo", "factors", "basis", "reviewedBySst", "listeningTask", "listeningTasks", "groups", "dimensionLabel", "driverLabel", "groupPublication",
    "sentinel", "scenario", "result", "configId", "calibration", "partitions", "partitionId", "disclosure",
    "protectedPending", "pendingId", "kind", "destination",
  ],
};

const LABEL_MAPS = new Set(["groupLabel", "dimensionLabel", "driverLabel"]);

/** Todas as chaves de campo, em qualquer nível. Chaves de mapas de rótulo são dados, não campos. */
export function collectKeys(value: unknown, out = new Set<string>(), labelMap = false): Set<string> {
  if (Array.isArray(value)) {
    for (const v of value) collectKeys(v, out);
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      if (!labelMap) out.add(k);
      collectKeys(v, out, !labelMap && LABEL_MAPS.has(k));
    }
  }
  return out;
}

/** Barreira na saída do servidor: chave proibida ou fora da lista do papel = nada sai. */
export function payloadViolations(audience: Q1Audience, payload: unknown): string[] {
  const allowed = new Set(Q1_PAYLOAD_KEYS[audience]);
  return [...collectKeys(payload)].filter((k) => Q1_FORBIDDEN_KEYS.includes(k) || !allowed.has(k)).sort();
}

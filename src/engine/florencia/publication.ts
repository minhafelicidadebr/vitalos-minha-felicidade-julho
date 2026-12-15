import type { FlorenciaTemplateId } from "./response-templates";

// Proposta de curadoria para revisão local. Cada chave identifica uma edição.
type Publication = { state: "published" | "withdrawn"; requiredSkill: string | null };
export const publications = {
  "prepare-safe-conversation-v1": {
    state: "published",
    requiredSkill: "SKILL-CONVERSATION-FACILITATOR",
  },
  "suggest-observation-v1": { state: "published", requiredSkill: "SKILL-EVOLVE-MONITOR" },
  "create-team-mission-v1": { state: "published", requiredSkill: "SKILL-INTERVENTION-PLANNER" },
  "organize-evidence-v1": { state: "published", requiredSkill: "SKILL-ESG-TRACE-ARCHITECT" },
  "central-2.1.0-Q1": { state: "published", requiredSkill: null },
  "central-2.1.0-Q2": { state: "published", requiredSkill: null },
} as const satisfies Record<FlorenciaTemplateId, Publication & { requiredSkill: string }> &
  Record<`central-2.1.0-${"Q1" | "Q2"}`, Publication & { requiredSkill: null }>;

for (const entry of Object.values(publications)) Object.freeze(entry);
Object.freeze(publications);

export function canPublish(
  entry: Publication | undefined,
  allowed: readonly string[] = [],
  candidates: readonly string[] = [],
) {
  if (entry?.state !== "published") return false;
  const skill = entry.requiredSkill;
  return skill === null || (allowed.includes(skill) && candidates.includes(skill));
}

import { createHash } from "node:crypto";
import { compileLibrary } from "./florencia-library";
import registry from "../src/domain/florencia/cta-registry.json";
import { CLAIM_REGISTRY, EVIDENCE_REGISTRY } from "../src/domain/evidence/registries";
import { resolveSkillStatusMap } from "../src/domain/florencia/skill-status-projection";
import { normalizeContextEnvelope } from "../src/engine/florencia/context-envelope";
import { resolveFlorenciaContext } from "../src/engine/florencia/cta-resolution";
import { evaluatePolicyGate } from "../src/engine/florencia/policy-gate";
import { buildResponseTemplate } from "../src/engine/florencia/response-templates";

export const digest = (data: unknown) =>
  createHash("sha256").update(JSON.stringify(data)).digest("hex");
const cases = ["baseline", "principal", "empty", "privacy", "route", "claim", "auxiliary"] as const;
export function laboratory() {
  const library = compileLibrary();
  return library.cards.map((card) => {
    const results = card.responses.flatMap((r) => {
      const c = registry.ctas.find((x) => x.cta_id === r.action)!;
      const cta = { ...c, ctaId: c.cta_id };
      const { context } = resolveFlorenciaContext(
        normalizeContextEnvelope({
          cta_id: c.cta_id,
          segment: "enterprise",
          role: "lider",
          route: "/voz-segura",
          section: r.claim.target_context,
          entity_refs: c.entityRefs,
          privacy_scope: "aggregate_only",
          product_status: "DEMO",
        }),
        cta,
      );
      if (!context) throw Error(r.action);
      return cases.map((name) => {
        const input = { ...context };
        const skills = { ...resolveSkillStatusMap() };
        if (name === "principal") skills[card.skill_id] = "ROADMAP";
        if (name === "auxiliary")
          for (const id of c.candidateSkillIds.slice(1)) skills[id] = "ROADMAP";
        if (name === "privacy") input.privacyScope = "self_private";
        if (name === "route") input.route = "/outra";
        const policyGate = evaluatePolicyGate(
          input,
          name === "claim" ? [] : CLAIM_REGISTRY.claims,
          EVIDENCE_REGISTRY,
          { allowedPrivacyScopes: ["aggregate_only"], skillStatus: name === "empty" ? {} : skills },
        );
        const response = buildResponseTemplate({ context: input, cta, policyGate });
        const expected = (
          {
            principal: "publication_unavailable",
            empty: "publication_unavailable",
            privacy: "privacy_scope_not_aggregate",
            route: "route_not_allowed",
            claim: "policy_gate_denied",
            baseline: "allowed",
            auxiliary: "allowed",
          } as const
        )[name];
        const actual = response.status === "blocked" ? response.reasonCode : "allowed";
        const pass =
          actual === expected &&
          (response.status === "blocked"
            ? response.usedClaimIds.length === 0
            : response.templateId === r.edition &&
              response.classification === "DEMO" &&
              response.usedClaimIds.includes(r.requiredClaimId) &&
              response.limitations.length > 0 &&
              response.requiresHumanReview === policyGate.requiresHumanReview);
        return { edition: r.edition, name, expected, actual, pass, hash: digest(response) };
      });
    });
    return {
      id: card.skill_id,
      name: card.name,
      version: card.version,
      status: card.status,
      fingerprint: digest([library.version, card, results]),
      sources: card.responses.map((r) => r.studyId),
      editions: card.responses.map((r) => r.edition),
      results,
    };
  });
}
if (import.meta.main) {
  const rows = laboratory();
  console.log(JSON.stringify(rows, null, 2));
  if (rows.some((r) => r.results.some((x) => !x.pass))) process.exitCode = 1;
}

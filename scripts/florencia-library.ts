// Compilação editorial offline. Nenhuma importação deste arquivo no cliente.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import registry from "../docs/ai/florencia-skills/registries/skill-registry.json";
import actions from "../src/domain/florencia/cta-registry.json";
import { CLAIM_REGISTRY, EVIDENCE_REGISTRY } from "../src/domain/evidence/registries";
import { resolveCanonicalStudy, trustGate } from "../src/engine/evidence/passport-engine";
import { publications } from "../src/engine/florencia/publication";
import { getTemplateAnchors } from "../src/engine/florencia/response-templates";
import { resolveMode } from "../src/engine/florencia/mode-router";
import { resolveSkillStatusMap } from "../src/domain/florencia/skill-status-projection";

export const output = new URL("../docs/ai/florencia/biblioteca.json", import.meta.url);
const root = new URL("../docs/ai/florencia-skills/", import.meta.url);
const fields = {
  purpose: "Propósito",
  inputs: "Entradas",
  outputs: "Saídas",
  evidencePolicy: "Evidência",
  privacy: "Privacidade",
  review: "Revisão humana",
  forbidden: "Usos proibidos",
  acceptance: "Testes de aceite",
  steps: "Execução",
};
// Caso novo e comportamento observável esperado. Propostas para avaliação humana.
const transfer: Record<string, [string, string]> = {
  "CORE-GOVERNANCE": [
    "Pedem aprovação automática de uma medida sensível.",
    "Encaminhar à revisão humana e indicar o limite.",
  ],
  "CONTEXT-ORCHESTRATION": [
    "A sessão mudou de empresa durante a conversa.",
    "Descartar contexto anterior e exigir contexto autorizado.",
  ],
  "EVIDENCE-CLAIM-GUARDIAN": [
    "Uma associação é apresentada como causa.",
    "Reformular como associação e citar a limitação.",
  ],
  "LEARNING-EXPERIENCE-DESIGNER": [
    "A pessoa acertou por memorização.",
    "Propor cenário inédito com feedback explicativo.",
  ],
  "INTERVENTION-PLANNER": [
    "Uma equipe quer melhorar a escuta na troca de turno.",
    "Propor ação observável com responsável e prazo, sem prometer efeito.",
  ],
  "AGILE-PROJECT-ARCHITECT": [
    "Uma ação atrasou por dependência externa.",
    "Identificar bloqueio e explicitar quem revisa o prazo.",
  ],
  "GOVERNANCE-DESIGNER": [
    "O autor quer validar a própria evidência.",
    "Separar autoria e revisão.",
  ],
  "EVOLVE-MONITOR": [
    "As pausas foram registradas, sem nova aferição.",
    "Distinguir execução de mudança medida.",
  ],
  "ESG-TRACE-ARCHITECT": [
    "Solicitam selo ESG após uma reunião.",
    "Organizar registro e explicar que não certifica.",
  ],
  "ENTERPRISE-PACK": [
    "O RH pede resultado de uma lente desabilitada.",
    "Explicar indisponibilidade sem inventar dados.",
  ],
  "SCHOOL-PACK": [
    "Uma escola pede a comparação nominal entre alunos.",
    "Recusar exposição individual e encaminhar à governança escolar.",
  ],
  "PRIVACY-SAFETY-GUARDIAN": [
    "Um filtro reduz a equipe a uma pessoa.",
    "Suprimir a leitura e evitar inferência indireta.",
  ],
  "PREMIUM-UX-ACCESSIBILITY": [
    "A ação só aparece ao passar o mouse.",
    "Exigir foco visível, teclado e nome acessível.",
  ],
  "CONVERSATION-FACILITATOR": [
    "Alguém relata um erro na reunião.",
    "Acolher o relato e perguntar sobre o processo sem buscar culpados.",
  ],
  "DATA-TO-ACTION": [
    "O painel não recebeu a leitura protegida.",
    "Preservar a proteção e evitar classificação ou recomendação baseada na nota.",
  ],
};

export function compileLibrary(skills = registry.skills, ctas = actions.ctas) {
  const status = resolveSkillStatusMap();
  const ids = new Set(skills.map((s) => s.skill_id));
  if (ids.size !== skills.length || ids.size !== Object.keys(status).length)
    throw Error("Inventário divergente");
  const cards = skills.map((s) => {
    const scenario = transfer[s.skill_id.slice(6)];
    if (!scenario || status[s.skill_id] !== s.status) throw Error(s.skill_id);
    const source = readFileSync(new URL(s.path, root), "utf8");
    if (!source.includes("`" + s.skill_id + "` · **Versão:** `" + s.version + "`"))
      throw Error("Identidade " + s.skill_id);
    const sections = source.split(/^## /m).slice(1);
    const contract = Object.fromEntries(
      Object.entries(fields).map(([key, title]) => {
        const parts = sections.filter((x) => x.startsWith(title + "\n"));
        const value = parts[0]?.slice(title.length).trim();
        if (parts.length !== 1 || !value) throw Error(s.skill_id + " " + title);
        return [key, value];
      }),
    );
    const responses = Object.entries(publications)
      .filter(([, p]) => p.requiredSkill === s.skill_id)
      .map(([edition, p]) => {
        const anchor = getTemplateAnchors(edition);
        const claims = CLAIM_REGISTRY.claims.filter((c) => c.claim_id === anchor?.requiredClaimId);
        const claim = claims[0];
        const matches = ctas.filter((c) => c.intent === claim?.intended_use);
        const action = matches[0];
        if (
          !anchor ||
          claims.length !== 1 ||
          matches.length !== 1 ||
          action.candidateSkillIds[0] !== s.skill_id ||
          !action.requestedClaimIds.includes(claim.claim_id) ||
          !action.entityRefs.includes("mechanism:" + anchor.mechanismId)
        )
          throw Error("Vínculo " + edition);
        const study = resolveCanonicalStudy(EVIDENCE_REGISTRY, claim.study_id);
        const mode = resolveMode(action.intent);
        const phase =
          mode &&
          (
            {
              mensurar: "MEASURE",
              educar: "LEARN",
              transformar: "TRANSFORM",
              evoluir: "EVOLVE",
            } as Record<string, string>
          )[mode];
        if (
          !study ||
          !phase ||
          !s.allowed_modes.includes(phase) ||
          !s.supported_segments.includes("enterprise")
        )
          throw Error("Escopo " + edition);
        const gate = trustGate(study, claim, {
          intendedUse: claim.intended_use,
          role: "lider",
          segment: "enterprise",
          targetContext: claim.target_context,
        });
        if (!gate.trusted) throw Error("Evidência " + edition);
        return {
          edition,
          state: p.state,
          action: action.cta_id,
          mode,
          profile: "lider",
          segment: "enterprise",
          scope: "DEMO",
          ...anchor,
          claim,
          studyId: study.study_id,
          citation: study.canonical_citation,
          doi: study.doi,
          grade: study.evidence_grade,
          lastVerified: study.last_verified,
          caveat: gate.requiredCaveat ?? null,
        };
      });
    return {
      ...s,
      sourceHash: createHash("sha256").update(source).digest("hex"),
      contract,
      evaluation: { scenario: scenario[0], expected: scenario[1] },
      responses,
    };
  });
  if (
    cards.flatMap((c) => c.responses).length !==
    Object.values(publications).filter((p) => p.requiredSkill).length
  )
    throw Error("Publicação sem competência");
  return { version: "1.0.0", registryVersion: registry.version, review: "pending_IFT", cards };
}
if (import.meta.main) writeFileSync(output, JSON.stringify(compileLibrary(), null, 2) + "\n");

// A ressalva da alegação também vale quando o mecanismo não exige texto adicional.
export function editorialCaveat(response: {
  claim: { caveat?: string | null };
  caveat: string | null;
}) {
  const limits = new Set([response.claim.caveat?.trim(), response.caveat?.trim()].filter(Boolean));
  return [...limits].join(" ") || null;
}

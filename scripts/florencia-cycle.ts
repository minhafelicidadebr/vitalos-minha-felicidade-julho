// Proposta offline de associação editorial. Não habilita skills ou operações.
import { compileLibrary } from "./florencia-library";
import { isSkillAvailable } from "../src/engine/florencia/skill-status";
import { syntheticCycle } from "../src/lib/central/operation.fixture";
import { ID } from "../src/lib/ivo/ivo-journey.fixture";
import type { GuideContextDeps } from "../src/lib/guide/guide-context.server";

const profiles = {
  rh: "RH_ADMIN",
  sst: "SST_PROFISSIONAL",
  lideranca: "LIDER_EQUIPE",
  colaborador: "COLABORADOR",
  direcao: "C_LEVEL",
};
export const scenarios = [
  ["rh", "Q1", "disabled", "CORE-GOVERNANCE", "MEASURE"],
  ["rh", "Q1", "no_wave", "CORE-GOVERNANCE", "MEASURE"],
  ["sst", "Q1", "review", "EVIDENCE-CLAIM-GUARDIAN", "MEASURE"],
  ["rh", "Q2", "available", "DATA-TO-ACTION", "MEASURE"],
  ["rh", "Q2", "draft", "INTERVENTION-PLANNER", "TRANSFORM"],
  ["rh", "Q2", "active", "AGILE-PROJECT-ARCHITECT", "TRANSFORM"],
  ["rh", "Q2", "interrupted", "EVOLVE-MONITOR", "EVOLVE"],
  ["lideranca", "Q2", "assigned", "AGILE-PROJECT-ARCHITECT", "TRANSFORM"],
  ["lideranca", "Q2", "interrupted", "EVOLVE-MONITOR", "EVOLVE"],
  ["colaborador", "Q2", "feedback", "PRIVACY-SAFETY-GUARDIAN", "LEARN"],
  ["direcao", "Q2", "feedback", "EVIDENCE-CLAIM-GUARDIAN", "EVOLVE"],
] as const;
export async function evaluateScenario([role, stage, signal]: (typeof scenarios)[number]) {
  const cycle = syntheticCycle();
  const deps: GuideContextDeps = {};
  if (role !== "rh")
    deps.authorize = async () => ({
      ok: true,
      role: profiles[role],
      orgId: "org-sintetica",
      userId: "pessoa",
    });
  if (stage === "Q1") {
    deps.readModules = async () => [
      { module: "Q1", enabled: true },
      { module: "Q2", enabled: signal === "no_wave" },
    ];
    deps.preparationScope = async () => "org-alfa";
    deps.review = async () => "review";
  } else if (role === "rh") await cycle.publish();
  if (role === "colaborador" || role === "direcao")
    deps.loadFeedback = async () => ({
      ok: true,
      plans: [
        {
          status: "active",
          cycle: "ciclo",
          actions: [
            { status: "planejada", hasExecutionRecord: false },
            ...(role === "direcao"
              ? [
                  { status: "concluida", hasExecutionRecord: true },
                  { status: "interrompida", hasExecutionRecord: true },
                  { status: "planejada", hasExecutionRecord: false },
                ]
              : []),
          ],
        },
      ],
    });
  if (["assigned", "interrupted", "active", "draft"].includes(signal))
    deps.loadLoop = async () => ({
      ok: true,
      viewerScope: role === "lideranca" ? "own_actions" : "organization",
      plans: [
        {
          status: signal === "draft" ? "draft" : "active",
          actions: [
            {
              id: "medida",
              title: "Exemplo",
              dueOn: null,
              status: signal === "interrupted" ? "interrompida" : "planejada",
              owner: { isCurrentUser: role === "lideranca" },
              source: { waveId: ID.waveAlfa },
            },
            ...(role === "lideranca"
              ? [
                  {
                    id: "vencida",
                    title: "Revisão",
                    dueOn: "2020-01-01",
                    status: "planejada",
                    owner: { isCurrentUser: true },
                  },
                ]
              : []),
          ],
        },
      ],
    });
  const data = await cycle.load(deps);
  if (
    !data.ok ||
    data.answer?.kind !== "supported" ||
    data.answer.signal !== signal ||
    data.answer.stage !== stage ||
    data.answer.perspective !== role
  )
    throw Error(
      "Divergência em " + [role, stage, signal] + " " + JSON.stringify(data.ok && data.answer),
    );
  return data;
}
export async function matrix() {
  const library = compileLibrary();
  const rows = [];
  for (const scenario of scenarios) {
    const [role, stage, signal, skill, mode] = scenario;
    const card = library.cards.find((c) => c.skill_id === "SKILL-" + skill);
    if (
      !card ||
      !isSkillAvailable(card.status) ||
      !card.allowed_modes.includes(mode) ||
      !card.supported_segments.includes("enterprise")
    )
      throw Error(skill);
    const data = await evaluateScenario(scenario);
    rows.push({
      role,
      stage,
      signal,
      mode,
      skill: card.skill_id,
      version: card.version,
      status: card.status,
      source: card.path,
      hash: card.sourceHash,
      route: data.context.operation?.action?.href,
      answer: data.answer,
      transfer: card.evaluation,
    });
  }
  const covered = new Set(rows.map((row) => row.role + "/" + row.stage));
  const gaps = Object.keys(profiles).flatMap((role) =>
    ["Q1", "Q2"]
      .filter((stage) => !covered.has(role + "/" + stage))
      .map((stage) => role + "/" + stage),
  );
  return {
    review: library.review,
    scenarios: rows.length,
    skills: new Set(rows.map((r) => r.skill)).size,
    gaps,
    rows,
  };
}
if (import.meta.main) console.log(JSON.stringify(await matrix(), null, 2));

// Onda 1/2 NR-1 · visão do rascunho por papel, montada no SERVIDOR.
//
// Acesso por organização, ciclo e designação (`authorizeQ1Access`): o papel decide quais seções
// são montadas e o que o papel não vê nem chega à resposta. Adesão e inventário saem calculados
// (supressão direta e por diferença aplicadas aqui), sem contagens de respostas nem quadro. A
// triagem protegida roda só para o SST DESIGNADO, com o contrato SINTÉTICO; o contrato real segue
// desligado. O registro de perigos vem do banco (somente-acréscimo). Antes de sair, a resposta
// passa pela barreira `payloadViolations` (lista exata de chaves do papel). Coleta real bloqueada.

import { computeCoverage } from "@/engine/nr1/coverage-engine";
import { buildInventoryDraft } from "@/engine/nr1/inventory-draft-engine";
import { SENTINEL_CONFIG_SYNTHETIC_V1 } from "@/engine/nr1/sentinel-triage-engine";
import { MTE_FACTORS_DRAFT } from "@/domain/nr1/mte-factors.draft";
import {
  ONDA1_SECTIONS,
  feedbackRoleFor,
  payloadViolations,
  type Onda1RoleView,
} from "@/domain/nr1/q1-onda1-audience";
export type { Onda1RoleView };
import {
  ONDA1_COVERAGE,
  ONDA1_DIMENSIONS,
  ONDA1_EVIDENCE,
  ONDA1_GROUPS,
  ONDA1_GROUP_LABEL,
  ONDA1_REVIEWS,
  ONDA1_SENTINEL_PARTITIONS,
  ONDA2_CYCLE_KEY,
  ONDA2_MILESTONES,
  ONDA2_NOTICE_PUBLISHED,
  ONDA2_REFERENCE_DATE,
  onda1SentinelPopulation,
  type Onda1SentinelScenario,
  onda1CoverageFor,
} from "@/domain/nr1/q1-nr1-onda1.fixtures";
import { syntheticQ1FeedbackExamples } from "@/domain/survey/q1-synthetic-feedback";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";
import { hazardStateCounts, projectHazardsForManagement } from "@/engine/nr1/hazard-register-engine";
import { buildHrCycleView } from "@/engine/nr1/hr-cycle-engine";
import { publishInventory } from "@/engine/nr1/publication-projection";
import { readProtectedPending, type PendingStore } from "./protected-pending.server";
import { maskInventoryGroups, publishSentinelAllOrNothing, splitCadastroPublicacao } from "@/engine/nr1/sst-group-separation";
import { authorizeQ1Access, type Q1AccessDeps, type Q1AccessRefusal } from "./q1-access.server";
import { readHazardRegister, type HazardStore } from "./hazard-register.server";
import { runSentinelTriage } from "./sentinel-triage.server";

export type Onda1RoleViewOutcome =
  | { ok: true; view: Onda1RoleView }
  | { ok: false; category: Q1AccessRefusal | "corrupted"; error: string };

export interface Onda1RoleViewDeps extends Q1AccessDeps {
  hazardStore?: HazardStore;
  pendingStore?: PendingStore;
}

export async function loadOnda1RoleView(
  input: { accessToken?: string; cycle?: string; scenario?: Onda1SentinelScenario },
  deps: Onda1RoleViewDeps = {},
): Promise<Onda1RoleViewOutcome> {
  const access = await authorizeQ1Access({ accessToken: input.accessToken, cycleKey: input.cycle ?? ONDA2_CYCLE_KEY }, deps);
  if (!access.ok) return access;
  const { audience, cycleKey } = access;

  const sections = [...ONDA1_SECTIONS[audience]];
  const view: Onda1RoleView = { audience, cycleKey, sections };
  if (feedbackRoleFor(audience)) view.feedback = syntheticQ1FeedbackExamples.available;

  const scenario = input.scenario ?? "base";
  const coverage = computeCoverage(onda1CoverageFor(scenario));
  // Recortes suprimidos (n < 5 ou por diferença) não saem do servidor: nem chave, nem motivo, nem
  // rótulo. Gestão só recebe rótulos de grupos publicáveis (S1). O SST designado recebe o CADASTRO
  // de grupos expostos (todos, na ordem declarada) separado do ESTADO DE PUBLICAÇÃO, com regra
  // tudo-ou-nada: com qualquer supressão, nenhum grupo tem leitura própria (S2, trata P-S-1).
  // Rodada N: a regra tudo-ou-nada vale para TODOS os papéis com adesão. Com qualquer recorte
  // suprimido, nenhum grupo tem leitura própria e o total fica indisponível; assim nem RH nem
  // liderança (que conhecem o cadastro) deduzem quantos ou quais grupos foram afetados.
  const split = splitCadastroPublicacao(ONDA1_GROUPS.map((g) => g.groupId), coverage);
  const cadastro = new Set(split.cadastro);
  if (audience === "sst_designado") view.groupPublication = split.publication;
  if (sections.includes("adesao")) {
    view.groupLabel = Object.fromEntries(split.cadastro.map((g) => [g, ONDA1_GROUP_LABEL[g] ?? g]));
    view.coverage = split.coverage;
  }

  if (sections.includes("perigos_gestao") || sections.includes("perigos_sst") || sections.includes("ciclo")) {
    const register = await readHazardRegister(access, deps.hazardStore);
    if (!register.ok)
      return register.reason === "corrupted"
        ? { ok: false, category: "corrupted", error: "O registro de perigos está inconsistente. Nada foi mostrado; acione o suporte." }
        : { ok: false, category: "backend", error: "O registro de perigos não pôde ser lido agora. Nada foi mostrado." };
    if (sections.includes("perigos_gestao")) view.hazardsManagement = projectHazardsForManagement(register.state, cadastro);
    if (sections.includes("perigos_sst")) {
      view.hazardsSst = register.state.hazards;
      view.declaredGroups = ONDA1_GROUPS.map((g) => g.groupId);
    }
    if (sections.includes("ciclo")) {
      let designated: boolean;
      try {
        designated = (await (deps.designatedReviewer ?? defaultReviewer)(access.orgId, cycleKey)) !== null;
      } catch {
        return { ok: false, category: "backend", error: "O estado do ciclo não pôde ser lido agora." };
      }
      view.hrCycle = {
        ...buildHrCycleView({
          cycleKey,
          today: ONDA2_REFERENCE_DATE,
          milestones: ONDA2_MILESTONES,
          sstDesignated: designated,
          noticePublished: ONDA2_NOTICE_PUBLISHED,
          collection: "bloqueada",
          hazardCounts: hazardStateCounts(register.state),
        }),
        referenceDate: ONDA2_REFERENCE_DATE,
        synthetic: true,
      };
    }
  }

  if (sections.includes("inventario")) {
    view.inventory = {
      draft: publishInventory(buildInventoryDraft({
        groups: maskInventoryGroups(
          ONDA1_GROUPS.map((g) => ({ ...g, visible: split.publication === "publicado" })),
          split.publication,
        ),
        dimensionIds: ONDA1_DIMENSIONS,
        registry: NR1_CROSSWALK,
        evidence: ONDA1_EVIDENCE,
        reviews: ONDA1_REVIEWS,
        factors: MTE_FACTORS_DRAFT,
      })),
      groups: split.cadastro.map((groupId) => ({ groupId })),
      dimensionLabel: Object.fromEntries(NR1_CROSSWALK.dimensions.map((d) => [d.id, d.label])),
      driverLabel: Object.fromEntries(NR1_CROSSWALK.drivers.map((d) => [d.id, d.label])),
    };
  }
  if (sections.includes("triagem")) {
    const run = await runSentinelTriage({
      config: SENTINEL_CONFIG_SYNTHETIC_V1,
      recordedConfigId: SENTINEL_CONFIG_SYNTHETIC_V1.id,
      loadRespondents: async () => onda1SentinelPopulation(scenario),
      partitions: ONDA1_SENTINEL_PARTITIONS,
      disclosurePartition: "grupo",
      lastPublishedN: null,
      dataOrigin: "synthetic",
    });
    if (!run.ok) return { ok: false, category: "backend", error: "A triagem sintética não pôde ser montada agora." };
    // Rodada N: decisão de publicação e motivo de desligamento ficam no servidor; o payload só tem
    // o resultado publicado ou o estado neutro.
    view.sentinel = { scenario, result: publishSentinelAllOrNothing(run.publication === "publish" ? run.result : null) };
    // Pendência protegida: sempre presente para o SST designado, com ou sem relato (rodada N).
    view.protectedPending = readProtectedPending(access, deps.pendingStore) ?? undefined;
  }
  // Projeção explícita + barreira de contrato: chave fora da lista do papel = nada sai.
  const out = JSON.parse(JSON.stringify(view)) as Onda1RoleView;
  if (payloadViolations(audience, out).length > 0)
    return { ok: false, category: "backend", error: "A resposta violou o contrato de acesso e foi bloqueada." };
  return { ok: true, view: out };
}

async function defaultReviewer(orgId: string, cycleKey: string): Promise<string | null> {
  // Mesma leitura usada na autorização (RPC q1_technical_review · inspect).
  const access = await import("./q1-access.server");
  return access.readDesignatedReviewer(orgId, cycleKey);
}

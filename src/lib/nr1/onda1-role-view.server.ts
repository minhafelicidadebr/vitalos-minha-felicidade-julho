// Onda 1 NR-1 · visão do rascunho SINTÉTICO por papel, montada no SERVIDOR.
//
// O papel vem do perfil da sessão (nunca do cliente) e decide quais seções são montadas: o que o
// papel não vê nem chega à resposta. Adesão e inventário saem já calculados (supressão direta e
// por diferença aplicadas aqui), sem contagens de respostas nem quadro. A triagem protegida roda
// só para o SST, com o contrato SINTÉTICO sobre a população sintética das fixtures; o contrato
// real continua desligado. Nenhuma leitura de banco além do perfil; a coleta real segue bloqueada.

import { computeCoverage } from "@/engine/nr1/coverage-engine";
import { buildInventoryDraft } from "@/engine/nr1/inventory-draft-engine";
import { SENTINEL_CONFIG_SYNTHETIC_V1 } from "@/engine/nr1/sentinel-triage-engine";
import { MTE_FACTORS_DRAFT } from "@/domain/nr1/mte-factors.draft";
import { ONDA1_SECTIONS, onda1AudienceFor, type Onda1RoleView } from "@/domain/nr1/q1-onda1-audience";
export type { Onda1RoleView };
import {
  ONDA1_COVERAGE,
  ONDA1_DIMENSIONS,
  ONDA1_EVIDENCE,
  ONDA1_GROUPS,
  ONDA1_GROUP_LABEL,
  ONDA1_REVIEWS,
  ONDA1_SENTINEL_PARTITIONS,
  onda1SentinelPopulation,
  type Onda1SentinelScenario,
} from "@/domain/nr1/q1-nr1-onda1.fixtures";
import { syntheticQ1FeedbackExamples } from "@/domain/survey/q1-synthetic-feedback";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";
import type { MembershipResult } from "@/lib/auth/authorize.server";
import { runSentinelTriage } from "./sentinel-triage.server";

export type Onda1RoleViewOutcome =
  | { ok: true; view: Onda1RoleView }
  | { ok: false; category: "unavailable" | "unauthenticated" | "forbidden" | "backend"; error: string };

export interface Onda1RoleViewDeps {
  identityState?: () => string;
  resolveMember?: (accessToken: string) => Promise<MembershipResult>;
}

export async function loadOnda1RoleView(
  input: { accessToken?: string; scenario?: Onda1SentinelScenario },
  deps: Onda1RoleViewDeps = {},
): Promise<Onda1RoleViewOutcome> {
  // Import tardio: o módulo fica testável sem ambiente configurado.
  const state = deps.identityState
    ? deps.identityState()
    : (await import("@/lib/identity/identity-boundary.server")).readIdentityBoundaryStatus().state;
  if (state !== "cloud")
    return { ok: false, category: "unavailable", error: "Não há backend autenticado neste ambiente. Nada foi montado." };
  if (!input.accessToken)
    return { ok: false, category: "unauthenticated", error: "Entre com a sua conta para ver o rascunho do seu papel." };

  let member: MembershipResult;
  try {
    member = await (deps.resolveMember ?? (await import("@/lib/auth/authorize.server")).resolveOrgMembership)(input.accessToken);
  } catch {
    return { ok: false, category: "backend", error: "Não foi possível validar a sessão agora. Nada foi montado." };
  }
  if (!member.ok)
    return member.reason === "invalid_session"
      ? { ok: false, category: "unauthenticated", error: "Sessão inválida ou expirada. Entre novamente." }
      : { ok: false, category: "forbidden", error: "Esta conta não está vinculada a uma organização." };

  const audience = onda1AudienceFor(member.membership.role);
  if (!audience)
    return {
      ok: false,
      category: "forbidden",
      error: "Este rascunho é aberto a trabalhador, liderança e SST. O seu papel ainda não tem visão definida aqui.",
    };

  const sections = [...ONDA1_SECTIONS[audience]];
  const view: Onda1RoleView = { audience, sections, feedback: syntheticQ1FeedbackExamples.available };
  if (sections.includes("adesao")) {
    view.groupLabel = { ...ONDA1_GROUP_LABEL };
    view.coverage = computeCoverage(ONDA1_COVERAGE);
  }
  if (sections.includes("inventario")) {
    view.inventory = {
      draft: buildInventoryDraft({
        groups: ONDA1_GROUPS,
        dimensionIds: ONDA1_DIMENSIONS,
        registry: NR1_CROSSWALK,
        evidence: ONDA1_EVIDENCE,
        reviews: ONDA1_REVIEWS,
        factors: MTE_FACTORS_DRAFT,
      }),
      groups: ONDA1_GROUPS.map((g) => ({ groupId: g.groupId, visible: g.visible })),
      dimensionLabel: Object.fromEntries(NR1_CROSSWALK.dimensions.map((d) => [d.id, d.label])),
      driverLabel: Object.fromEntries(NR1_CROSSWALK.drivers.map((d) => [d.id, d.label])),
    };
  }
  if (sections.includes("triagem")) {
    const scenario = input.scenario ?? "base";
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
    view.sentinel = { scenario, publication: run.publication, result: run.result };
  }
  // Projeção explícita: só dados serializáveis e já agregados atravessam a fronteira.
  return { ok: true, view: JSON.parse(JSON.stringify(view)) as Onda1RoleView };
}

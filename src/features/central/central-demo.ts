// Central · "Ver como…" (modo demonstração). Fixtures FICTÍCIAS, montadas no cliente a partir
// do que o servidor já entregou à sessão "plataforma": nenhuma chamada nova, nenhum CTA
// operacional (sem capacidade concedida e ambiente não verificado), nada gravado.
import type { GuideLens, GuidePerspective } from "@/domain/guide/guide-types";
import type { GuideServerContext, GuideTask } from "@/lib/guide/guide-entry";
import type { CentralReady } from "./CentralView";

export const DEMO_ORG = "Organização Exemplo Ltda. (fictícia)";
export const DEMO_SEAL = "Demonstração · dados fictícios";
/** Ambiente que nunca está em `verifiedIn`: nenhum selo vira "Disponível" na demonstração. */
export const DEMO_ENVIRONMENT = "demonstracao";
export const DEMO_PERSPECTIVES: GuidePerspective[] = ["rh", "lideranca", "sst", "direcao", "colaborador"];

const STAGE: Record<string, GuideLens> = { rh: "Q1", sst: "Q1", direcao: "Q1", lideranca: "Q2", colaborador: "Q2" };
const TASKS: Partial<Record<GuidePerspective, GuideTask[]>> = {
  rh: [{ lens: "Q1", id: "demo-rh-1", title: "Encaminhar a preparação ao SST designado", status: "planejada", dueOn: null, capability: "q1.preparacao", recipient: "SST designado" }],
  lideranca: [{ lens: "Q2", id: "demo-lid-1", title: "Registrar o que aconteceu na sua ação", status: "em_execucao", dueOn: null, capability: "q2.execucao_lideranca", recipient: "RH" }],
};

export function demoContext(perspective: GuidePerspective, roleLabel: string): GuideServerContext {
  return {
    perspective,
    roleLabel,
    availableLenses: ["Q1", "Q2"],
    activeStage: STAGE[perspective] ?? null,
    tasks: TASKS[perspective] ?? [],
    grantedCapabilities: [],
    environment: DEMO_ENVIRONMENT,
  };
}

/** Troca TODA a tela para a fixture do perfil; null se a sessão não pode demonstrar. */
export function buildDemoReady(real: CentralReady, perspective: GuidePerspective): CentralReady | null {
  if (!real.demoVoices) return null;
  const label = real.perspectives.find((p) => p.id === perspective)?.label ?? perspective;
  return {
    ok: true,
    context: demoContext(perspective, label),
    lenses: real.lenses.map(({ voice: _ignored, ...l }) => {
      const voice = real.demoVoices![l.lens]?.[perspective];
      return voice ? { ...l, voice } : l;
    }),
    perspectives: real.perspectives,
  };
}

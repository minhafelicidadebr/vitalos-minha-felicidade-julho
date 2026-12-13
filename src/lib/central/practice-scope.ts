import type { GuideServerContext } from "@/lib/guide/guide-entry";
import { canPublish, publications } from "@/engine/florencia/publication";

// Edições em revisão editorial. A aula da Central tem prioridade.
export function practiceScope(ctx: GuideServerContext) {
  const { activeStage, perspective, operation } = ctx;
  if (
    ctx.environment !== "local" ||
    ctx.unavailable ||
    !operation ||
    operation.action ||
    !["idle", "collecting", "no_data", "no_wave"].includes(operation.signal) ||
    (activeStage !== "Q1" && activeStage !== "Q2") ||
    !ctx.availableLenses.includes(activeStage) ||
    !canPublish(publications[`central-2.1.0-${activeStage}`]) ||
    perspective === "plataforma"
  )
    return null;
  return { role: perspective, lens: activeStage };
}

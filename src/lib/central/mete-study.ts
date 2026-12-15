import type { GuideServerContext } from "../guide/guide-entry";
import { canPublish, publications } from "@/engine/florencia/publication";
import { leaderSignal } from "../guide/leader-progress";

export const studyLenses = {
  lideranca: "Q1",
  colaborador: "Q1",
  direcao: "Q1",
  sst: "Q2",
} as const;
export function meteStudyScope(ctx: GuideServerContext) {
  const { perspective, operation } = ctx;
  if (
    ctx.environment !== "local" ||
    ctx.unavailable ||
    operation?.signal !== "idle" ||
    operation.action !== null ||
    perspective === "plataforma" ||
    perspective === "rh" ||
    !Object.hasOwn(studyLenses, perspective)
  )
    return null;
  if (perspective === "lideranca" && leaderSignal(ctx) !== "idle") return null;
  const lens = studyLenses[perspective];
  if (!ctx.availableLenses.includes(lens) || !canPublish(publications[`central-2.1.0-${lens}`]))
    return null;
  return { role: perspective, lens };
}

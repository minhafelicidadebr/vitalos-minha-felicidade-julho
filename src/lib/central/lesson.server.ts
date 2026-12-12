import type { GuideContent } from "@/domain/guide/guide-types";
import type { GuideServerContext } from "@/lib/guide/guide-entry";

// Edição editorial de referência, sem autorização de coleta ou certificação.
const edition = {
  version: "2.1.0",
  digest: "98d82fb0fd5b9d21c956631c1addd5e51634b53aed018f42b5f3ff855c03d40a",
  checks: { Q1: "revisao-abre-coleta", Q2: "quem-recebe" },
};
export async function projectLesson(
  source: GuideContent,
  scope: Pick<
    GuideServerContext,
    "perspective" | "activeStage" | "availableLenses" | "operation" | "unavailable" | "environment"
  >,
) {
  const { perspective, activeStage, operation } = scope;
  if (
    scope.unavailable ||
    scope.environment === "demonstracao" ||
    !operation ||
    (operation.signal === "disabled" &&
      !(activeStage === "Q1" && perspective === "rh" && operation.action)) ||
    ["denied", "error", "protected"].includes(operation.signal) ||
    !["rh", "lideranca", "sst", "direcao", "colaborador"].includes(perspective) ||
    (activeStage !== "Q1" && activeStage !== "Q2") ||
    !scope.availableLenses.includes(activeStage) ||
    source.version !== edition.version
  )
    return null;
  try {
    // Snapshot único para validar e projetar o mesmo conteúdo mesmo durante o await.
    const snapshot = JSON.stringify(source);
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(snapshot));
    const digest = Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join(
      "",
    );
    if (digest !== edition.digest) return null;
    const guide: GuideContent = JSON.parse(snapshot);
    const lens = guide.lenses.find((l) => l.lens === activeStage);
    if (!lens?.journey || lens.journey.checkId !== edition.checks[activeStage]) return null;
    const check = guide.checks.find((c) => c.id === lens.journey?.checkId);
    const cell = lens.matrix[perspective];
    if (!cell || !check) return null;
    return {
      perspective,
      lens: activeStage as "Q1" | "Q2",
      version: guide.version,
      source: guide.opening.title,
      check,
      example: guide.caseLabel,
      role: cell.who,
      handOff: cell.receives,
      limit: cell.condition,
      evidence: lens.journey.evidence,
    };
  } catch {
    return null;
  }
}
export type Lesson = NonNullable<Awaited<ReturnType<typeof projectLesson>>>;

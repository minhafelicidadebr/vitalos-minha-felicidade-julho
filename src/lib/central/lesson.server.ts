import { transfer } from "./transfer";
import { canPublish, publications } from "@/engine/florencia/publication";
import type { GuideContent } from "@/domain/guide/guide-types";
import type { GuideServerContext } from "@/lib/guide/guide-entry";

// Edição editorial de referência, sem autorização de coleta ou certificação.
const edition = {
  version: "2.1.0",
  digest: "98d82fb0fd5b9d21c956631c1addd5e51634b53aed018f42b5f3ff855c03d40a",
  transferDigest: {
    Q1: "f4e8397ae7a67fc01806267af61a520139cc79d6f0cb1e496d2756d48f4e60b7",
    Q2: "08bbf136b03aadf2993a765155463984e9d07ea972e59b41a1339074657a7376",
  },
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
    const snapshot = JSON.stringify(source);
    const exercise = JSON.stringify(transfer[activeStage]);
    const [digest, exerciseDigest] = await Promise.all([sha256(snapshot), sha256(exercise)]);
    if (
      !canPublish(publications[`central-2.1.0-${activeStage}`]) ||
      exerciseDigest !== edition.transferDigest[activeStage]
    )
      return null;
    if (digest !== edition.digest) return null;
    const guide: GuideContent = JSON.parse(snapshot);
    const lens = guide.lenses.find((l) => l.lens === activeStage);
    if (!lens?.journey || lens.journey.checkId !== edition.checks[activeStage]) return null;
    const check = guide.checks.find((c) => c.id === lens.journey?.checkId);
    const cell = lens.matrix[perspective];
    if (!cell || !check) return null;
    return {
      perspective,
      exerciseVersion: exerciseDigest.slice(0, 12),
      transfer: JSON.parse(exercise) as (typeof transfer)[typeof activeStage],
      lens: activeStage as "Q1" | "Q2",
      version: guide.version,
      source: guide.opening.title,
      check,
      example: guide.caseLabel,
      role:
        perspective === "sst" && operation.signal === "idle"
          ? "Exemplo de estudo, sem tarefa atribuída. " + cell.who
          : cell.who,
      handOff: cell.receives,
      limit: cell.condition,
      evidence: lens.journey.evidence,
    };
  } catch {
    return null;
  }
}
export type Lesson = NonNullable<Awaited<ReturnType<typeof projectLesson>>>;

async function sha256(value: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

import { expect, test } from "bun:test";
import {
  q4HandoverCollectiveSummary,
  q4HandoverEvidenceContract,
  q4HandoverReleasedSummary,
  updateQ4HandoverRehearsal as update,
  type Q4HandoverRehearsal,
} from "./q4-handover-evidence";

test("a devolutiva projeta somente os indicadores coletivos mesmo com campos extras na origem", () => {
  const first = {
    round: 1,
    reservedPassages: 4,
    outcome: { status: "not-measured", privateNote: "fixture-interna" },
  } as const;
  const followUp = {
    round: 2,
    reservedPassages: 5,
    outcome: { status: "observed", passagesWithoutNextStep: 0, personId: "fixture-pessoa" },
    privateNote: "fixture-interna",
  } as const;
  const state: Q4HandoverRehearsal = {
    stage: "reviewed", first, followUp, decision: "continue", released: false,
  };
  const summary = q4HandoverCollectiveSummary(state);
  expect(summary?.first).toEqual({
    round: 1, reservedPassages: 4, outcome: { status: "not-measured" },
  });
  expect(summary?.followUp).toEqual({
    round: 2, reservedPassages: 5, outcome: { status: "observed", passagesWithoutNextStep: 0 },
  });
  expect(JSON.stringify(summary)).not.toContain("fixture-");
});

test("preserva evidências e decisão diante de ações fora de ordem ou repetidas", () => {
  const initial = { stage: "agreement" } as const;
  const review = { type: "review", decision: "adjust" } as const;
  const followUp = { type: "record-follow-up", passagesWithoutNextStep: 2 } as const;
  expect(update(initial, review)).toBe(initial);
  const first = update(initial, { type: "record-first", count: 0 });
  expect(first).toEqual({
    stage: "evidence",
    first: { round: 1, reservedPassages: 0, outcome: { status: "not-measured" } },
  });
  expect(update(first, { type: "record-first", count: 4 })).toBe(first);
  expect(update(first, followUp)).toBe(first);
  const reviewed = update(first, review);
  const release = { type: "release-summary" } as const;
  expect(update(reviewed, release)).toBe(reviewed);
  expect(q4HandoverCollectiveSummary(reviewed)).toBeNull();
  expect(update(reviewed, { type: "review", decision: "continue" })).toBe(reviewed);
  const complete = update(reviewed, followUp);
  expect(complete).toMatchObject({
    decision: "adjust",
    followUp: { round: 2, outcome: { status: "observed", passagesWithoutNextStep: 2 } },
  });
  expect(update(complete, followUp)).toBe(complete);
  expect(q4HandoverReleasedSummary(complete)).toBeNull();
  const released = update(complete, release);
  expect(q4HandoverReleasedSummary(released)).toEqual(q4HandoverCollectiveSummary(complete));
  expect(update(released, release)).toBe(released);
  expect(q4HandoverReleasedSummary(update(released, { type: "reset" }))).toBeNull();
  expect(update(complete, { ...followUp, passagesWithoutNextStep: 0 })).toBe(complete);
  expect(q4HandoverCollectiveSummary(complete)).toMatchObject({
    provenance: q4HandoverEvidenceContract,
    decision: "adjust",
    nextReview: "investigate-handover",
    first: { reservedPassages: 0, outcome: { status: "not-measured" } },
  });
  const zeroOutcome = update(reviewed, { ...followUp, passagesWithoutNextStep: 0 });
  expect(q4HandoverCollectiveSummary(zeroOutcome)?.nextReview).toBe("repeat-observation");
  expect(update(complete, { type: "reset" })).toEqual(initial);
});

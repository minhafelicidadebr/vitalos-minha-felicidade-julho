import { q4CollectiveHandoverExample, q4CuriosityPractice } from "./q4-curiosity-practice";

export const q4HandoverEvidenceContract = {
  version: "0.1.0",
  source: "synthetic-q4-handover",
  practiceId: q4CuriosityPractice.id,
  practiceVersion: q4CuriosityPractice.version,
  agreementVersion: q4CollectiveHandoverExample.version,
  observedPassages: 5,
} as const;

type Decision = "continue" | "adjust";
type InitialCount = 0 | 4;
type InitialEvidence = {
  round: 1;
  reservedPassages: InitialCount;
  outcome: { status: "not-measured" };
};
type FollowUpEvidence = {
  round: 2;
  reservedPassages: 5;
  outcome: { status: "observed"; passagesWithoutNextStep: 0 | 2 };
};

export type Q4HandoverRehearsal =
  | { stage: "agreement" }
  | { stage: "evidence"; first: InitialEvidence }
  | {
      stage: "reviewed";
      first: InitialEvidence;
      decision: Decision;
      followUp: FollowUpEvidence | null;
      released: boolean;
    };

type RehearsalAction =
  | { type: "record-first"; count: InitialCount }
  | { type: "review"; decision: Decision }
  | { type: "record-follow-up"; passagesWithoutNextStep: 0 | 2 }
  | { type: "release-summary" }
  | { type: "reset" };

export function q4HandoverCollectiveSummary(state: Q4HandoverRehearsal) {
  if (state.stage !== "reviewed" || !state.followUp) return null;

  return {
    provenance: q4HandoverEvidenceContract,
    decision: state.decision,
    first: {
      round: state.first.round,
      reservedPassages: state.first.reservedPassages,
      outcome: { status: "not-measured" },
    },
    followUp: {
      round: state.followUp.round,
      reservedPassages: state.followUp.reservedPassages,
      outcome: {
        status: "observed",
        passagesWithoutNextStep: state.followUp.outcome.passagesWithoutNextStep,
      },
    },
    nextReview: state.followUp.outcome.passagesWithoutNextStep === 0
      ? "repeat-observation"
      : "investigate-handover",
  } as const;
}

export function q4HandoverReleasedSummary(state: Q4HandoverRehearsal) {
  return state.stage === "reviewed" && state.released ? q4HandoverCollectiveSummary(state) : null;
}

export function updateQ4HandoverRehearsal(
  state: Q4HandoverRehearsal,
  action: RehearsalAction,
): Q4HandoverRehearsal {
  switch (action.type) {
    case "record-first":
      if (state.stage !== "agreement") return state;
      return {
        stage: "evidence",
        first: { round: 1, reservedPassages: action.count, outcome: { status: "not-measured" } },
      };
    case "review":
      if (state.stage !== "evidence") return state;
      return {
        stage: "reviewed", first: state.first, decision: action.decision, followUp: null,
        released: false,
      };
    case "record-follow-up":
      if (state.stage !== "reviewed" || state.followUp) return state;
      return {
        ...state,
        followUp: {
          round: 2,
          reservedPassages: 5,
          outcome: {
            status: "observed",
            passagesWithoutNextStep: action.passagesWithoutNextStep,
          },
        },
      };
    case "release-summary":
      if (state.stage !== "reviewed" || !state.followUp || state.released) return state;
      return { ...state, released: true };
    case "reset":
      return { stage: "agreement" };
  }
}

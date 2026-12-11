import { expect, test } from "bun:test";
import {
  createQ4MemberScopeResolver,
  readQ4CollectiveSummary,
} from "../../lib/ivo/q4-collective-reading.server";
import {
  q4HandoverCollectiveSummary,
  q4HandoverReleasedSummary,
  updateQ4HandoverRehearsal,
  type Q4HandoverRehearsal,
} from "./q4-handover-evidence";

// Executable example of the proposed pilot matrix. All actors and scopes
// below are fixtures. This policy is deliberately confined to the test.
type Actor = {
  company: string;
  role: "member" | "designated-lead" | "lead" | "hr";
  team: string;
};
type Round = {
  company: string;
  team: string;
  enabled: boolean;
  state: Q4HandoverRehearsal;
};
type Command = Exclude<
  Parameters<typeof updateQ4HandoverRehearsal>[1],
  { type: "reset" }
>;

function simulateCommand(target: Round, actor: Actor, command: Command): Round {
  if (!target.enabled || target.company !== actor.company) return target;

  if (command.type === "review" || command.type === "release-summary") {
    if (actor.role !== "hr") return target;
  } else if (actor.role !== "designated-lead" || actor.team !== target.team) {
    return target;
  }

  const state = updateQ4HandoverRehearsal(target.state, command);
  return state === target.state ? target : { ...target, state };
}

function simulateMemberRead(target: Round, actor: Actor) {
  const resolveVerifiedMember = createQ4MemberScopeResolver(
    async ({ orgId }) => [{ orgId, teamId: actor.team }],
    async () => actor.role === "member"
      ? { ok: true, membership: { orgId: actor.company, userId: "fixture-member", role: "COLABORADOR" } }
      : { ok: false, reason: "no_profile" },
  );

  return readQ4CollectiveSummary("fixture", {
    resolveVerifiedMember,
    readQ4Entitlement: async (orgId) =>
      orgId === target.company && target.enabled ? "enabled" : "disabled",
    loadCollectiveRecord: async ({ orgId, teamId }) => {
      if (orgId !== target.company || teamId !== target.team) return null;
      const summary = q4HandoverReleasedSummary(target.state);
      return summary && {
        orgId,
        teamId,
        lens: "Q4",
        evidenceVersion: summary.provenance.version,
        status: "released",
        decision: summary.decision,
        observedPassages: summary.provenance.observedPassages,
        reservedPassages: summary.followUp.reservedPassages,
        passagesWithoutNextStep: summary.followUp.outcome.passagesWithoutNextStep,
      };
    },
  });
}

test("o ensaio da matriz proposta restringe registro, revisão e leitura ao escopo correto", async () => {
  const alfa: Round = { company: "alfa", team: "turno-a", enabled: true, state: { stage: "agreement" } };
  const beta: Round = { company: "beta", team: "turno-a", enabled: true, state: { stage: "agreement" } };
  const lead: Actor = { company: "alfa", team: "turno-a", role: "designated-lead" };
  const hr: Actor = { ...lead, role: "hr" };
  const member: Actor = { ...lead, role: "member" };
  const first: Command = { type: "record-first", count: 0 };
  const review: Command = { type: "review", decision: "adjust" };
  const followUp: Command = { type: "record-follow-up", passagesWithoutNextStep: 2 };
  const release: Command = { type: "release-summary" };

  expect(simulateCommand(beta, lead, first)).toBe(beta);
  expect(simulateCommand(alfa, { ...lead, team: "turno-b" }, first)).toBe(alfa);
  expect(simulateCommand(alfa, { ...lead, role: "lead" }, first)).toBe(alfa);
  expect(simulateCommand(alfa, { ...lead, role: "member" }, first)).toBe(alfa);
  expect(simulateCommand(alfa, hr, review)).toBe(alfa);
  const disabled = { ...alfa, enabled: false };
  expect(simulateCommand(disabled, lead, first)).toBe(disabled);

  const recorded = simulateCommand(alfa, lead, first);
  expect(recorded.state).toMatchObject({ first: { reservedPassages: 0 } });
  expect(simulateCommand(recorded, lead, review)).toBe(recorded);
  expect(simulateCommand(recorded, { ...hr, company: "beta" }, review)).toBe(recorded);
  const reviewed = simulateCommand(recorded, hr, review);
  expect(simulateCommand(reviewed, hr, release)).toBe(reviewed);
  expect(q4HandoverCollectiveSummary(reviewed.state)).toBeNull();
  const complete = simulateCommand(reviewed, lead, followUp);
  expect(q4HandoverCollectiveSummary(complete.state)).toMatchObject({
    decision: "adjust",
    followUp: { outcome: { passagesWithoutNextStep: 2 } },
  });
  expect(simulateCommand(complete, lead, followUp)).toBe(complete);
  expect(await simulateMemberRead(complete, member)).toEqual({ status: "unavailable" });
  expect(simulateCommand(complete, lead, release)).toBe(complete);
  expect(simulateCommand(complete, member, release)).toBe(complete);
  expect(simulateCommand(complete, { ...hr, company: "beta" }, release)).toBe(complete);
  const completeDisabled = { ...complete, enabled: false };
  expect(simulateCommand(completeDisabled, hr, release)).toBe(completeDisabled);

  const released = simulateCommand(complete, hr, release);
  expect(await simulateMemberRead(released, member)).toEqual({
    status: "available",
    summary: { observedPassages: 5, reservedPassages: 5, passagesWithoutNextStep: 2, decision: "adjust" },
  });
  for (const actor of [{ ...member, company: "beta" }, { ...member, team: "turno-b" }, lead]) {
    expect(await simulateMemberRead(released, actor)).toEqual({ status: "unavailable" });
  }
  expect(await simulateMemberRead({ ...released, enabled: false }, member)).toEqual({
    status: "unavailable",
  });
  expect(simulateCommand(released, hr, release)).toBe(released);
  expect(beta.state.stage).toBe("agreement");
});

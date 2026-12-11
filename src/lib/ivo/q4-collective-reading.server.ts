import type { MembershipResult, OrgMembership } from "@/lib/auth/authorize.server";

type TeamScope = Readonly<{ orgId: string; teamId: string }>;

type ReleasedRecord = TeamScope & {
  lens: string;
  evidenceVersion: string;
  status: "released" | "draft";
  observedPassages: number;
  reservedPassages: number;
  passagesWithoutNextStep: number;
  decision: "continue" | "adjust";
};

type ReadingDependencies = {
  resolveVerifiedMember(token: string): Promise<TeamScope | null>;
  readQ4Entitlement(orgId: string): Promise<"enabled" | "disabled" | "unavailable">;
  loadCollectiveRecord(scope: TeamScope): Promise<ReleasedRecord | null>;
};

const unavailable = { status: "unavailable" } as const;

export function createQ4MemberScopeResolver(
  resolveActiveTeams: (membership: Readonly<OrgMembership>) => Promise<readonly TeamScope[]>,
  resolveMembership: (token: string) => Promise<MembershipResult> = async (token) =>
    (await import("@/lib/auth/authorize.server")).resolveOrgMembership(token),
) {
  return async (token: string): Promise<TeamScope | null> => {
    const result = await resolveMembership(token);
    if (!result.ok) return null;

    const teams = await resolveActiveTeams(result.membership);
    if (teams.length !== 1) return null;
    const [team] = teams;
    if (team.orgId !== result.membership.orgId || !team.teamId.trim()) return null;

    return { orgId: result.membership.orgId, teamId: team.teamId };
  };
}

function validCount(value: number, total: number) {
  return Number.isSafeInteger(value) && value >= 0 && value <= total;
}

// Internal boundary. An adapter must resolve a verified, active membership and
// apply the approved publication rules before marking a record as released.
export async function readQ4CollectiveSummary(token: string | undefined, deps: ReadingDependencies) {
  if (!token?.trim()) return unavailable;

  try {
    const scope = await deps.resolveVerifiedMember(token);
    if (!scope?.orgId || !scope.teamId) return unavailable;
    if (await deps.readQ4Entitlement(scope.orgId) !== "enabled") return unavailable;

    const record = await deps.loadCollectiveRecord(scope);
    if (!record || record.status !== "released" || record.lens !== "Q4" ||
      record.evidenceVersion !== "0.1.0" ||
      record.orgId !== scope.orgId || record.teamId !== scope.teamId) return unavailable;

    const { observedPassages, reservedPassages, passagesWithoutNextStep, decision } = record;
    if (!Number.isSafeInteger(observedPassages) || observedPassages <= 0 ||
      !validCount(reservedPassages, observedPassages) ||
      !validCount(passagesWithoutNextStep, observedPassages) ||
      (decision !== "continue" && decision !== "adjust")) return unavailable;

    return {
      status: "available",
      summary: { observedPassages, reservedPassages, passagesWithoutNextStep, decision },
    } as const;
  } catch {
    return unavailable;
  }
}

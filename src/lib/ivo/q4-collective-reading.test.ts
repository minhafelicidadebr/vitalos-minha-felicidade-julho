import { expect, mock, test } from "bun:test";
import { createQ4MemberScopeResolver, readQ4CollectiveSummary } from "./q4-collective-reading.server";

const scope = { orgId: "alfa", teamId: "turno-a" };

test("resolve a equipe somente após autenticar e recusa vínculos ambíguos ou divergentes", async () => {
  const membership = { userId: "pessoa-fixture", orgId: "alfa", role: "COLABORADOR" };
  const verified = async () => ({ ok: true, membership }) as const;
  const activeTeams = mock(async () => [scope]);
  const invalid = createQ4MemberScopeResolver(activeTeams, async () => ({
    ok: false, reason: "invalid_session",
  }));
  expect(await invalid("fixture")).toBeNull();
  expect(activeTeams).not.toHaveBeenCalled();
  expect(await createQ4MemberScopeResolver(activeTeams, verified)("fixture")).toEqual(scope);
  expect(activeTeams).toHaveBeenCalledWith(membership);
  for (const teams of [[], [scope, { ...scope, teamId: "turno-b" }], [{ ...scope, orgId: "beta" }]]) {
    expect(await createQ4MemberScopeResolver(async () => teams, verified)("fixture")).toBeNull();
  }
});
const published = {
  ...scope,
  lens: "Q4",
  evidenceVersion: "0.1.0",
  status: "released",
  observedPassages: 5,
  reservedPassages: 4,
  passagesWithoutNextStep: 0,
  decision: "adjust",
  internalNote: "fixture",
} as const;

function dependencies() {
  return {
    resolveVerifiedMember: mock(async () => scope),
    readQ4Entitlement: mock(async () => "enabled" as const),
    loadCollectiveRecord: mock(async () => published),
  };
}

test("consulta somente o escopo verificado e projeta os campos coletivos", async () => {
  const deps = dependencies();
  expect(await readQ4CollectiveSummary("fixture", deps)).toEqual({
    status: "available",
    summary: { observedPassages: 5, reservedPassages: 4, passagesWithoutNextStep: 0, decision: "adjust" },
  });
  expect(deps.readQ4Entitlement).toHaveBeenCalledWith("alfa");
  expect(deps.loadCollectiveRecord).toHaveBeenCalledWith(scope);
});

test("duas empresas habilitadas ficam isoladas e a mesma sessão respeita desligamento posterior", async () => {
  const beta = { orgId: "beta", teamId: scope.teamId };
  const enabled = new Set([scope.orgId, beta.orgId]);
  let misrouteBeta = false;
  const deps = {
    resolveVerifiedMember: async (token: string) => {
      if (token === "fixture-alfa") return scope;
      if (token === "fixture-beta") return beta;
      return null;
    },
    readQ4Entitlement: async (orgId: string) =>
      enabled.has(orgId) ? "enabled" as const : "disabled" as const,
    loadCollectiveRecord: mock(async ({ orgId }: typeof scope) =>
      orgId === beta.orgId && !misrouteBeta
        ? { ...published, ...beta, reservedPassages: 1 }
        : published),
  };

  expect(await readQ4CollectiveSummary("fixture-alfa", deps)).toMatchObject({
    status: "available", summary: { reservedPassages: 4 },
  });
  expect(await readQ4CollectiveSummary("fixture-beta", deps)).toMatchObject({
    status: "available", summary: { reservedPassages: 1 },
  });
  misrouteBeta = true;
  expect(await readQ4CollectiveSummary("fixture-beta", deps)).toEqual({ status: "unavailable" });
  expect(deps.loadCollectiveRecord).toHaveBeenLastCalledWith(beta);
  misrouteBeta = false;

  enabled.delete(scope.orgId);
  deps.loadCollectiveRecord.mockClear();
  expect(await readQ4CollectiveSummary("fixture-alfa", deps)).toEqual({ status: "unavailable" });
  expect(deps.loadCollectiveRecord).not.toHaveBeenCalled();
  expect(await readQ4CollectiveSummary("fixture-beta", deps)).toMatchObject({
    status: "available", summary: { reservedPassages: 1 },
  });
});

test("recusa ausência de sessão, vínculo e habilitação sem consultar a evidência", async () => {
  const deps = dependencies();
  expect(await readQ4CollectiveSummary(undefined, deps)).toEqual({ status: "unavailable" });
  expect(deps.resolveVerifiedMember).not.toHaveBeenCalled();
  expect(await readQ4CollectiveSummary("fixture", {
    ...deps, resolveVerifiedMember: async () => null,
  })).toEqual({ status: "unavailable" });
  expect(deps.readQ4Entitlement).not.toHaveBeenCalled();
  for (const state of ["disabled", "unavailable"] as const) {
    expect(await readQ4CollectiveSummary("fixture", {
      ...deps, readQ4Entitlement: async () => state,
    })).toEqual({ status: "unavailable" });
  }
  expect(deps.loadCollectiveRecord).not.toHaveBeenCalled();
});

test("recusa rascunho, escopo divergente, contagem inválida e falha da consulta", async () => {
  const deps = dependencies();
  for (const record of [
    { ...published, status: "draft" as const },
    { ...published, orgId: "beta" },
    { ...published, teamId: "turno-b" },
    { ...published, lens: "Q2" },
    { ...published, evidenceVersion: "9.0.0" },
    { ...published, passagesWithoutNextStep: 6 },
    null,
  ]) {
    expect(await readQ4CollectiveSummary("fixture", {
      ...deps, loadCollectiveRecord: async () => record,
    })).toEqual({ status: "unavailable" });
  }
  expect(await readQ4CollectiveSummary("fixture", {
    ...deps, loadCollectiveRecord: async () => { throw new Error("fixture"); },
  })).toEqual({ status: "unavailable" });
});

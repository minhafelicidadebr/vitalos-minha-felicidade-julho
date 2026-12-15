// Contexto empresarial para a Academia: mesma fronteira da C2, projeção mínima, sem dado de pessoa.
import { describe, expect, test } from "bun:test";
import type { MembershipResult } from "@/lib/auth/authorize.server";
import { academiaContextSchema } from "@/lib/api/academia-context.functions";
import type {
  FibtActionLedgerStore,
  FibtLedgerItemRow,
  FibtLedgerSnapshot,
  FibtActionLoopDeps,
} from "./fibt-action-loop.server";
import { loadAcademiaContext } from "./academia-context.server";

const ADMIN: Record<string, MembershipResult> = {
  "t-rh": { ok: true, membership: { userId: "u-rh", orgId: "org-alfa", role: "RH_ADMIN" } },
};
const MEMBER: Record<string, MembershipResult> = {
  "t-colab": {
    ok: true,
    membership: { userId: "u-colab", orgId: "org-alfa", role: "COLABORADOR" },
  },
  "t-lider": {
    ok: true,
    membership: { userId: "u-lider", orgId: "org-alfa", role: "LIDER_EQUIPE" },
  },
  "t-sst": {
    ok: true,
    membership: { userId: "u-sst", orgId: "org-alfa", role: "SST_PROFISSIONAL" },
  },
  "t-beta": { ok: true, membership: { userId: "u-b", orgId: "org-beta", role: "COLABORADOR" } },
};
const AT = "2026-11-20T10:00:00.000Z";

function item(id: string, planId: string, rank: number, factor: string): FibtLedgerItemRow {
  return {
    id,
    planId,
    orgId: "org-alfa",
    rank,
    title: `Título secreto ${id}`,
    description: "Descrição com Fulana",
    effort: "medio",
    status: "em_execucao",
    ownerUserId: "u-lider",
    ownerRoleLabel: "Liderança de equipe",
    dueOn: "2026-12-10",
    metricLabel: "Encontros",
    metricBaseline: 0,
    metricTarget: 2,
    metricUnit: "encontros",
    sourceLensId: "fibt",
    sourceWaveId: "wave-1",
    sourceCohortId: "coorte-interna-9",
    sourceFactorId: factor,
    sourceInstrumentVersion: "1.0.0",
    sourcePublishedAt: "2026-11-15T00:00:00.000Z",
    createdAt: AT,
  };
}

function deps(withPlan = true): FibtActionLoopDeps {
  const snapshot: FibtLedgerSnapshot = {
    plans: withPlan
      ? [
          {
            id: "ativo",
            orgId: "org-alfa",
            cycleKey: "2026-T4",
            seasonName: "T4",
            status: "active",
            createdAt: AT,
            activatedAt: AT,
          },
        ]
      : [],
    items: withPlan ? [item("i2", "ativo", 2, "carga"), item("i1", "ativo", 1, "bem_estar")] : [],
    evidence: [],
    events: [],
    cohortLabels: { "coorte-interna-9": "Operações" },
  };
  const store = {
    loadFibtLedger: async (orgId: string) =>
      orgId === "org-alfa"
        ? structuredClone(snapshot)
        : { plans: [], items: [], evidence: [], events: [], cohortLabels: {} },
  } as unknown as FibtActionLedgerStore;
  return {
    moduleAccess: async (orgId) =>
      orgId === "org-alfa"
        ? { ok: true }
        : { ok: false, reason: "disabled", error: "Módulo não habilitado para esta empresa." },
    boundary: () => ({ hmlDeclared: false, attested: false, code: "HML_NOT_ENABLED" }),
    identity: () => ({
      requestedMode: "cloud",
      state: "cloud",
      realAuthentication: true,
      serverEnforced: true,
      reason: "cloud_ready",
    }),
    requireAdmin: async (t) =>
      ADMIN[t] ??
      (MEMBER[t] ? { ok: false, reason: "not_admin" } : { ok: false, reason: "invalid_session" }),
    resolveMember: async (t) => MEMBER[t] ?? ADMIN[t] ?? { ok: false, reason: "invalid_session" },
    capability: () => ({ enabled: true, source: "local_fixture" }),
    ledger: store,
  };
}

describe("contexto empresarial para a Academia", () => {
  test("todo membro recebe a mesma prioridade (menor rank), com a ação permitida ao seu papel", async () => {
    const expected: Record<string, [string, string]> = {
      "t-rh": ["registrar", "organizacao"],
      "t-lider": ["registrar", "proprias_acoes"],
      "t-colab": ["propor", "null"],
      "t-sst": ["explorar", "null"],
    };
    for (const [token, [acao, escopo]] of Object.entries(expected)) {
      const r = await loadAcademiaContext({ accessToken: token }, deps());
      expect(r.ok).toBe(true);
      if (!r.ok) continue;
      expect(r.context).toMatchObject({
        etapa: "Q2",
        origem: "leitura_publicada",
        acaoPermitida: acao,
      });
      expect(String(r.context.escopoDoRegistro)).toBe(escopo);
      expect(r.context.referenciaDaLeitura).toMatch(/^lp-[0-9a-f]{8}$/);
    }
  });

  test("sem plano: origem nenhuma e exploração educativa geral (não é falha)", async () => {
    const r = await loadAcademiaContext({ accessToken: "t-colab" }, deps(false));
    expect(r).toMatchObject({
      ok: true,
      context: { etapa: null, origem: "nenhuma", acaoPermitida: "propor" },
    });
  });

  test("a projeção não carrega título, descrição, responsável, indicador, recorte nem ids internos", async () => {
    const text = JSON.stringify(await loadAcademiaContext({ accessToken: "t-colab" }, deps()));
    for (const forbidden of [
      "Título secreto",
      "Fulana",
      "Liderança de equipe",
      "u-lider",
      "Encontros",
      "coorte-interna",
      "Operações",
      "wave-1",
      "org-alfa",
      "bem_estar",
    ]) {
      expect(text).not.toContain(forbidden);
    }
  });

  test("outra empresa sem módulo, sessão inválida e ausência de sessão não leem nada", async () => {
    expect(await loadAcademiaContext({ accessToken: "t-beta" }, deps())).toMatchObject({
      ok: false,
      category: "module_disabled",
    });
    expect(await loadAcademiaContext({ accessToken: "t-invalido-qualquer" }, deps())).toMatchObject(
      { ok: false, category: "unauthenticated" },
    );
    expect(await loadAcademiaContext({}, deps())).toMatchObject({ ok: false });
  });

  test("falha de leitura vira indisponível, nunca 'sem leitura'", async () => {
    const d = deps();
    d.ledger = {
      loadFibtLedger: async () => {
        throw new Error("db");
      },
    } as unknown as FibtActionLedgerStore;
    expect(await loadAcademiaContext({ accessToken: "t-colab" }, d)).toMatchObject({
      ok: false,
      category: "backend",
    });
  });

  test("o cliente não escolhe papel, organização nem prioridade: o esquema é estrito", () => {
    expect(academiaContextSchema.safeParse({ accessToken: "x".repeat(12) }).success).toBe(true);
    for (const extra of [
      { role: "RH_ADMIN" },
      { orgId: "org-beta" },
      { prioridade: "carga" },
      { etapa: "Q2" },
    ]) {
      expect(
        academiaContextSchema.safeParse({ accessToken: "x".repeat(12), ...extra }).success,
      ).toBe(false);
    }
  });
});

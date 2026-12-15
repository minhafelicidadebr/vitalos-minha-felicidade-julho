// Proposta Academia → Agir: papel e organização da sessão, confirmação explícita, nada gravado.
import { describe, expect, test } from "bun:test";
import type { MembershipResult } from "@/lib/auth/authorize.server";
import { academiaProposalSchema } from "@/lib/api/academia-proposal.functions";
import { deriveAcademiaContext, readingReference } from "@/engine/learning/academia-context";
import { academiaCandidateSchema, candidateToProposal } from "@/engine/learning/academia-proposal";
import { serverFactorLinks } from "@/engine/learning/factor-links";
import type { FibtActionLoopDeps } from "./fibt-action-loop.server";
import { validateAcademiaProposal } from "./academia-proposal.server";
import examples from "../../../docs/vitalos/academia/exemplos-integracao.json";

const member = (userId: string, role: string, orgId = "org-alfa"): MembershipResult => ({
  ok: true,
  membership: { userId, orgId, role },
});
const MEMBERS: Record<string, MembershipResult> = {
  "t-colab": member("u-colab", "COLABORADOR"),
  "t-lider": member("u-lider", "LIDER_EQUIPE"),
  "t-rh": member("u-rh", "RH_ADMIN"),
  "t-sst": member("u-sst", "SST_PROFISSIONAL"),
  "t-outra": member("u-x", "COLABORADOR", "org-sem-modulo"),
};
const deps: FibtActionLoopDeps = {
  profile: () => ({ kind: "institutional" }) as never,
  capability: () => ({ enabled: true }) as never,
  // Injetados para o teste não depender de `mock.module` deixado por outros arquivos da suíte.
  boundary: () => ({ hmlDeclared: false, attested: false, code: "HML_NOT_ENABLED" }),
  identity: () => ({
    requestedMode: "cloud",
    state: "cloud",
    realAuthentication: true,
    serverEnforced: true,
    reason: "cloud_ready",
  }),
  requireAdmin: async (token) => MEMBERS[token] ?? { ok: false, reason: "invalid_session" },
  resolveMember: async (token) => MEMBERS[token] ?? { ok: false, reason: "invalid_session" },
  moduleAccess: async (orgId) =>
    orgId === "org-alfa"
      ? { ok: true }
      : { ok: false, reason: "disabled", error: "Módulo não habilitado para esta empresa." },
};
const minuta = academiaCandidateSchema.parse(examples.minuta);
const run = (accessToken: string | undefined) =>
  validateAcademiaProposal({ accessToken, confirmadaPelaPessoa: true, minuta }, deps);

describe("validação da proposta da Academia", () => {
  test("colaborador encaminha; liderança e RH revisam; nada é persistido nem vira evidência", async () => {
    for (const [token, destino] of [
      ["t-colab", "encaminhar_para_revisao"],
      ["t-lider", "revisar_e_vincular"],
      ["t-rh", "revisar_e_vincular"],
    ] as const) {
      const out = await run(token);
      expect(out).toMatchObject({ ok: true, persisted: false, destino });
      if (out.ok) expect(out.proposta.countsAsEvidence).toBe(false);
    }
  });

  test("papel que só explora, sessão inválida e empresa sem o módulo são recusados", async () => {
    expect(await run("t-sst")).toMatchObject({ ok: false, category: "role" });
    expect((await run("t-forjado")).ok).toBe(false);
    expect((await run(undefined)).ok).toBe(false);
    expect(await run("t-outra")).toMatchObject({ ok: false, category: "module_disabled" });
  });

  test("papel, organização, plano, reflexão e falta de confirmação são recusados pelo esquema", () => {
    const base = { accessToken: "t-colab-123456", confirmadaPelaPessoa: true, minuta };
    expect(academiaProposalSchema.safeParse(base).success).toBe(true);
    for (const extra of [{ role: "RH_ADMIN" }, { orgId: "org-beta" }, { planId: "p1" }])
      expect(academiaProposalSchema.safeParse({ ...base, ...extra }).success).toBe(false);
    for (const extra of [{ reflexao: "texto privado" }, { ft: 3 }, { ownerUserId: "u-1" }])
      expect(
        academiaProposalSchema.safeParse({ ...base, minuta: { ...minuta, ...extra } }).success,
      ).toBe(false);
    expect(academiaProposalSchema.safeParse({ ...base, confirmadaPelaPessoa: false }).success).toBe(
      false,
    );
    expect(
      academiaProposalSchema.safeParse({
        ...base,
        minuta: { ...minuta, referenciaPublica: "javascript:alert(1)" },
      }).success,
    ).toBe(false);
  });

  test("texto acima do limite do contrato não é cortado em silêncio", () => {
    const long = (n: number) => "a".repeat(n);
    expect(
      candidateToProposal({
        ...minuta,
        condicao: long(200),
        alternativas: long(240),
        teste: long(240),
        indicadorDeExecucao: long(160),
        sinalAObservar: long(160),
        momentoDeRevisao: long(100),
      }),
    ).toBeNull();
  });
});

describe("referência da leitura que motivou a prática", () => {
  const action = {
    id: "a1",
    rank: 1,
    status: "em_execucao" as const,
    dueOn: null,
    source: { waveId: "w1", cohortId: "c1", factorId: "f1", factorName: "Fator sintético" },
  };
  const reference = readingReference(action.source);
  const links = serverFactorLinks({
    VITALOS_RUNTIME_ENV: "local",
    VITALOS_DB_TARGET: "local",
    VITALOS_ACADEMIA_SYNTHETIC_FACTOR: "Fator sintético",
  });
  const loaded: string[] = [];
  const withReading = {
    ...deps,
    factorLinks: links,
    ledger: {
      loadFibtLedger: async (orgId: string) => {
        loaded.push(orgId);
        return { plans: [], items: [], evidence: [], events: [], cohortLabels: {} };
      },
    } as never,
  };
  const send = (extra: object, override: object = {}) =>
    validateAcademiaProposal(
      {
        accessToken: "t-colab",
        confirmadaPelaPessoa: true,
        minuta: { ...minuta, origemDaPratica: "curadoria", ...extra },
      },
      { ...withReading, ...override },
    );

  test("referência que a sessão não recebe é recusada, sempre lida na organização da sessão", async () => {
    expect(await send({ referenciaDaLeitura: reference })).toMatchObject({
      ok: false,
      category: "reading_reference",
    });
    expect(new Set(loaded)).toEqual(new Set(["org-alfa"]));
  });

  test("formato livre é recusado; sem referência o livro de ações nem é lido", async () => {
    expect(
      academiaCandidateSchema.safeParse({ ...minuta, referenciaDaLeitura: "w1|c1|f1" }).success,
    ).toBe(false);
    loaded.length = 0;
    expect(await send({})).toMatchObject({ ok: true });
    expect(loaded).toEqual([]);
  });

  test("o vínculo sintético não existe fora de runtime e banco locais", () => {
    for (const env of [
      { VITALOS_RUNTIME_ENV: "production", VITALOS_DB_TARGET: "local" },
      { VITALOS_RUNTIME_ENV: "local", VITALOS_DB_TARGET: "remote" },
    ])
      expect(serverFactorLinks({ ...env, VITALOS_ACADEMIA_SYNTHETIC_FACTOR: "x" })).toEqual({});
  });

  test("a proposta aceita carrega a referência sem virar evidência", () => {
    const proposta = candidateToProposal({ ...minuta, referenciaDaLeitura: reference });
    expect(proposta?.source.referenciaDaLeitura).toBe(reference);
    expect(proposta?.description).toContain("associação editorial");
    expect(proposta?.countsAsEvidence).toBe(false);
  });
});

describe("exemplos de integração continuam verdadeiros", () => {
  test("cada contexto de exemplo é o que o contrato deriva hoje", () => {
    for (const example of examples.contextos) {
      const input = example.entrada as Parameters<typeof deriveAcademiaContext>[0];
      const source = input.plans[0]?.actions[0]?.source;
      expect(deriveAcademiaContext(input)).toEqual({
        ...example.saida,
        referenciaDaLeitura: source ? readingReference(source) : null,
      } as never);
    }
  });

  test("a minuta de exemplo vira proposta com todos os campos", () => {
    const proposta = candidateToProposal(minuta);
    expect(proposta?.source).toEqual({ kind: "academia", estudoId: "plano-se-entao" });
    for (const value of [minuta.condicao, minuta.teste, minuta.sinalAObservar, "escolha livre"])
      expect(proposta?.description).toContain(value);
  });
});

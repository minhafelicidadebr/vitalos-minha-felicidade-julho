import { describe, expect, test } from "bun:test";
import {
  allowedActionFor,
  deriveAcademiaContext,
  readingReference,
  signalFromContext,
  type ContextAction,
  type ContextPlan,
} from "./academia-context";
import {
  PLAN_EVIDENCE_EXCLUDED,
  academiaHandoffSchema,
  canReviewHandoff,
  canSubmitHandoff,
  handoffToPlanProposal,
} from "./academia-handoff";
import { recommendFromSignal } from "./study-progress";

const act = (o: Partial<ContextAction> & { id: string }): ContextAction => ({
  rank: 1,
  status: "em_execucao",
  dueOn: "2026-12-20",
  source: { waveId: "w1", cohortId: "c1", factorId: "bem_estar", factorName: "Bem-Estar" },
  ...o,
});
const plan = (status: ContextPlan["status"], actions: ContextAction[]): ContextPlan => ({
  status,
  actions,
});

describe("ação permitida por papel", () => {
  test("RH e CHRO registram na organização; liderança só nas próprias ações; colaborador propõe; demais exploram", () => {
    expect(allowedActionFor("RH_ADMIN")).toEqual({ acao: "registrar", escopo: "organizacao" });
    expect(allowedActionFor("CHRO")).toEqual({ acao: "registrar", escopo: "organizacao" });
    expect(allowedActionFor("LIDER_EQUIPE")).toEqual({
      acao: "registrar",
      escopo: "proprias_acoes",
    });
    expect(allowedActionFor("COLABORADOR")).toEqual({ acao: "propor", escopo: null });
    expect(allowedActionFor("EMBAIXADOR")).toEqual({ acao: "propor", escopo: null });
    for (const r of [
      "SST_PROFISSIONAL",
      "C_LEVEL",
      "HOLDING_ADMIN",
      "CIPA_MEMBRO",
      "QUALQUER",
      "",
      null,
      undefined,
    ])
      expect(allowedActionFor(r)).toEqual({ acao: "explorar", escopo: null });
  });
});

describe("contexto da prioridade", () => {
  test("sem plano ativo, ou só rascunho e encerrado: nenhuma leitura, exploração geral", () => {
    for (const plans of [
      [],
      [plan("draft", [act({ id: "a" })])],
      [plan("closed", [act({ id: "a" })])],
    ]) {
      const c = deriveAcademiaContext({ role: "COLABORADOR", plans });
      expect(c).toMatchObject({
        etapa: null,
        origem: "nenhuma",
        referenciaDaLeitura: null,
        fatorOuDimensaoPublicavel: null,
      });
      expect(c.motivo).toContain("exploração educativa geral");
    }
  });

  test("prioridade = menor rank entre as abertas; depois prazo; depois id (estável)", () => {
    const plans = [
      plan("active", [
        act({
          id: "b",
          rank: 2,
          source: { waveId: "w", cohortId: "c", factorId: "f2", factorName: "Carga" },
        }),
        act({
          id: "z",
          rank: 1,
          dueOn: "2026-12-30",
          source: { waveId: "w", cohortId: "c", factorId: "f3", factorName: "Voz" },
        }),
        act({
          id: "a",
          rank: 1,
          dueOn: "2026-12-10",
          source: { waveId: "w", cohortId: "c", factorId: "f4", factorName: "Clareza" },
        }),
        act({
          id: "x",
          rank: 0,
          status: "concluida",
          source: { waveId: "w", cohortId: "c", factorId: "f5", factorName: "Fechada" },
        }),
      ]),
    ];
    const c = deriveAcademiaContext({ role: "RH_ADMIN", plans });
    expect(c).toMatchObject({
      etapa: "Q2",
      origem: "leitura_publicada",
      fatorOuDimensaoPublicavel: "Clareza",
      acaoPermitida: "registrar",
      escopoDoRegistro: "organizacao",
    });
    expect(deriveAcademiaContext({ role: "RH_ADMIN", plans })).toEqual(c);
  });

  test("só ações concluídas: etapa Q5 (o que observar e avaliar)", () => {
    const c = deriveAcademiaContext({
      role: "LIDER_EQUIPE",
      plans: [plan("active", [act({ id: "a", status: "concluida" })])],
    });
    expect(c).toMatchObject({
      etapa: "Q5",
      origem: "leitura_publicada",
      acaoPermitida: "registrar",
      escopoDoRegistro: "proprias_acoes",
    });
    expect(c.motivo).toContain("o que ainda precisa ser avaliado");
  });

  test("a referência é opaca e estável e não carrega ids internos nem valores", () => {
    const a = readingReference({
      waveId: "w1",
      cohortId: "c1",
      factorId: "bem_estar",
      factorName: "Bem-Estar",
    });
    expect(a).toMatch(/^lp-[0-9a-f]{8}$/);
    expect(a).toBe(
      readingReference({
        waveId: "w1",
        cohortId: "c1",
        factorId: "bem_estar",
        factorName: "Outro nome",
      }),
    );
    expect(a).not.toBe(
      readingReference({
        waveId: "w1",
        cohortId: "c2",
        factorId: "bem_estar",
        factorName: "Bem-Estar",
      }),
    );
    const c = deriveAcademiaContext({
      role: "COLABORADOR",
      plans: [plan("active", [act({ id: "a" })])],
    });
    const text = JSON.stringify(c);
    for (const leak of ["w1", "c1", "bem_estar", '"a"', "2026-12-20"])
      expect(text).not.toContain(leak);
  });

  test("o motivo nunca promete efeito", () => {
    const c = deriveAcademiaContext({
      role: "COLABORADOR",
      plans: [plan("active", [act({ id: "a" })])],
    });
    expect(c.motivo).toContain("não prevê efeito");
    expect(c.motivo).not.toMatch(/garant|vai melhorar|impacto/i);
  });
});

describe("ponte para a recomendação da Academia", () => {
  const items = [
    {
      id: "radar-atencao",
      title: "Radar",
      theme: "organizar-foco",
      competency: "c",
      audience: ["colaborador"],
    },
  ];
  test("sem vínculo verificável o sinal é nulo e a recomendação cai na sugestão editorial identificada", () => {
    const ctx = deriveAcademiaContext({
      role: "COLABORADOR",
      plans: [plan("active", [act({ id: "a" })])],
    });
    expect(signalFromContext(ctx, "colaborador")).toBeNull();
    const r = recommendFromSignal(
      items,
      signalFromContext(ctx, "colaborador"),
      "colaborador",
      "em 1 dia",
    );
    expect(r).toMatchObject({ basis: "sugestao_editorial", chain: null });
  });
  test("com vínculo editorial explícito o sinal entra, com a cadeia explicável", () => {
    const ctx = deriveAcademiaContext({
      role: "COLABORADOR",
      plans: [plan("active", [act({ id: "a" })])],
    });
    const sig = signalFromContext(ctx, "colaborador", {
      "Bem-Estar": { theme: "organizar-foco", verifiableLink: "ficha-radar-v0.1" },
    });
    expect(sig).toMatchObject({ publishable: true, synthetic: false, theme: "organizar-foco" });
    const r = recommendFromSignal(items, sig, "colaborador", "em 1 dia");
    expect(r).toMatchObject({ basis: "sinal_autorizado", itemId: "radar-atencao" });
    expect(r!.note).toContain("não prevê efeito");
  });
  test("sem origem publicada não há sinal, mesmo com tabela de vínculos", () => {
    const ctx = deriveAcademiaContext({ role: "COLABORADOR", plans: [] });
    expect(
      signalFromContext(ctx, "colaborador", { "Bem-Estar": { theme: "t", verifiableLink: "l" } }),
    ).toBeNull();
  });
});

describe("minuta encaminhada pela pessoa (direção 2)", () => {
  const ok = {
    estudoId: "plano-se-entao",
    titulo: "Canal de urgências combinado",
    texto: "Se dois pedidos chegarem juntos, a equipe confirma a prioridade no canal combinado.",
    origem: "escolha_da_pessoa" as const,
  };

  test("só a escolha explícita da pessoa é aceita; campos extras e texto fora dos limites são recusados", () => {
    expect(academiaHandoffSchema.safeParse(ok).success).toBe(true);
    expect(academiaHandoffSchema.safeParse({ ...ok, origem: "automatico" }).success).toBe(false);
    expect(academiaHandoffSchema.safeParse({ ...ok, extra: "x" }).success).toBe(false);
    expect(academiaHandoffSchema.safeParse({ ...ok, texto: "curto" }).success).toBe(false);
    expect(academiaHandoffSchema.safeParse({ ...ok, texto: "x".repeat(1201) }).success).toBe(false);
    expect(academiaHandoffSchema.safeParse({ ...ok, estudoId: "../etc" }).success).toBe(false);
  });
  test("quem encaminha, quem revisa e quem só explora", () => {
    expect(canSubmitHandoff("COLABORADOR")).toBe(true);
    expect(canSubmitHandoff("RH_ADMIN")).toBe(false);
    expect(canReviewHandoff("RH_ADMIN")).toBe(true);
    expect(canReviewHandoff("LIDER_EQUIPE")).toBe(true);
    expect(canReviewHandoff("COLABORADOR")).toBe(false);
    expect(canReviewHandoff("SST_PROFISSIONAL")).toBe(false);
    expect(canSubmitHandoff("SST_PROFISSIONAL")).toBe(false);
  });
  test("vira proposta de ação para revisão, nunca evidência", () => {
    const p = handoffToPlanProposal(academiaHandoffSchema.parse(ok));
    expect(p).toMatchObject({
      kind: "proposta_de_acao",
      countsAsEvidence: false,
      source: { kind: "academia", estudoId: "plano-se-entao" },
    });
    expect(PLAN_EVIDENCE_EXCLUDED).toEqual([
      "conclusao_de_aula",
      "ft",
      "resposta_de_quiz",
      "reflexao_privada",
    ]);
  });
});

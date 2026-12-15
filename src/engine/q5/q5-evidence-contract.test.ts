import { describe, expect, test } from "bun:test";
import { buildQ5EvidenceContract, Q5_PHASE_ORDER, type Q5Record } from "./q5-evidence-contract";

const base = { cycleKey: "2026-T4", generatedAt: "2026-12-01T00:00:00.000Z" };
const origin = { lens: "Q2" as const, source: "plano de ação", reference: "ref-1" };
const rec = (over: Partial<Q5Record>): Q5Record => ({
  id: "r1",
  phase: "execution",
  statement: "Ação executada no recorte A.",
  origin,
  period: { from: "2026-10-01T00:00:00Z", to: "2026-11-01T00:00:00Z" },
  coverage: { kind: "organization_record" },
  ...over,
});
const section = (c: ReturnType<typeof buildQ5EvidenceContract>, p: string) => c.sections.find((s) => s.phase === p)!;

describe("contrato de evidências do Q5", () => {
  test("sempre devolve as quatro fases, em ordem fixa, cada uma com limitações", () => {
    const c = buildQ5EvidenceContract({ ...base, records: [] });
    expect(c.sections.map((s) => s.phase)).toEqual([...Q5_PHASE_ORDER]);
    for (const s of c.sections) {
      expect(s.limitations.length).toBeGreaterThan(0);
      expect(s.rows).toEqual([]);
      expect(s.emptyReason).toBeTruthy();
    }
  });

  test("cada linha aponta origem, período e cobertura; as fases não se misturam", () => {
    const c = buildQ5EvidenceContract({
      ...base,
      records: [rec({ id: "a" }), rec({ id: "b", phase: "decision", statement: "Plano ativado." })],
    });
    const ex = section(c, "execution").rows[0]!;
    expect(ex.origin).toEqual(origin);
    expect(ex.period.from).toBe("2026-10-01T00:00:00Z");
    expect(ex.coverage).toBe("Registro da organização");
    expect(section(c, "decision").rows.map((r) => r.id)).toEqual(["b"]);
    expect(section(c, "observed_change").rows).toEqual([]);
    expect(section(c, "evaluated_effect").rows).toEqual([]);
  });

  test("execução nunca vira efeito: a fase de efeito segue vazia e diz por quê", () => {
    const c = buildQ5EvidenceContract({ ...base, records: [rec({})] });
    expect(section(c, "evaluated_effect").emptyReason).toContain("Efeito não avaliado");
  });

  test("registro 'não avaliado' vira o texto da fase vazia, sem linha", () => {
    const c = buildQ5EvidenceContract({
      ...base,
      records: [rec({ id: "e", phase: "evaluated_effect", status: "not_evaluated", statement: "Eficácia não avaliada: falta critério." })],
    });
    expect(section(c, "evaluated_effect").rows).toEqual([]);
    expect(section(c, "evaluated_effect").emptyReason).toBe("Eficácia não avaliada: falta critério.");
  });

  test("efeito 'registrado' sem referência de protocolo não entra", () => {
    const c = buildQ5EvidenceContract({ ...base, records: [rec({ id: "e", phase: "evaluated_effect", statement: "Efeito observado no recorte." })] });
    expect(section(c, "evaluated_effect").rows).toEqual([]);
    expect(c.excluded).toEqual([{ id: "e", reason: "efeito_sem_protocolo" }]);
    const ok = buildQ5EvidenceContract({ ...base, records: [rec({ id: "e", phase: "evaluated_effect", statement: "Efeito avaliado no recorte.", protocolRef: "prot-1" })] });
    expect(section(ok, "evaluated_effect").rows.map((r) => r.id)).toEqual(["e"]);
  });

  test("k-anonymity: coorte abaixo do limiar ou sem contagem não entra e não expõe número", () => {
    const records = [
      rec({ id: "k4", phase: "observed_change", coverage: { kind: "cohort_reading", participants: 4 } }),
      rec({ id: "k0", phase: "observed_change", coverage: { kind: "cohort_reading", participants: null } }),
      rec({ id: "k5", phase: "observed_change", statement: "Média do fator subiu entre leituras.", coverage: { kind: "cohort_reading", participants: 5 } }),
    ];
    const c = buildQ5EvidenceContract({ ...base, records });
    expect(section(c, "observed_change").rows.map((r) => r.id)).toEqual(["k5"]);
    expect(c.excluded.map((e) => [e.id, e.reason])).toEqual([["k0", "abaixo_do_limiar_k"], ["k4", "abaixo_do_limiar_k"]]);
    const text = JSON.stringify(c);
    expect(text).not.toContain('"participants"');
    expect(section(c, "observed_change").rows[0]!.coverage).toContain("mínimo de 5");
  });

  test("sem origem, sem período ou sem cobertura: fora, com o motivo certo", () => {
    const c = buildQ5EvidenceContract({
      ...base,
      records: [
        rec({ id: "o", origin: null }),
        rec({ id: "p", period: { from: null, to: null } }),
        rec({ id: "c", coverage: { kind: "unknown" } }),
      ],
    });
    expect(Object.fromEntries(c.excluded.map((e) => [e.id, e.reason]))).toEqual({ o: "origem_ausente", p: "periodo_ausente", c: "cobertura_ausente" });
    expect(c.sections.every((s) => s.rows.length === 0)).toBe(true);
    expect(c.notices.some((n) => n.includes("3 registro(s) não entraram"))).toBe(true);
  });

  test("afirmação causal ou garantida não entra", () => {
    const c = buildQ5EvidenceContract({
      ...base,
      records: [
        rec({ id: "x1", statement: "O programa causou a melhora do clima." }),
        rec({ id: "x2", statement: "Impacto garantido na retenção." }),
        rec({ id: "x3", statement: "Comprovado que a medida funciona." }),
        rec({ id: "ok", statement: "Reuniões com pauta registrada passaram de 2 para 5 por mês." }),
      ],
    });
    expect(section(c, "execution").rows.map((r) => r.id)).toEqual(["ok"]);
    expect(c.excluded.map((e) => e.reason)).toEqual(["afirmacao_causal", "afirmacao_causal", "afirmacao_causal"]);
  });

  test("não avaliado fora da fase de efeito é registro inválido; fase desconhecida também", () => {
    const c = buildQ5EvidenceContract({
      ...base,
      records: [rec({ id: "n", status: "not_evaluated" }), rec({ id: "f", phase: "impact" as never })],
    });
    expect(c.excluded).toEqual([{ id: "f", reason: "fase_invalida" }, { id: "n", reason: "fase_invalida" }]);
  });

  test("determinístico: ordem de entrada não muda a saída; linhas ordenadas por período", () => {
    const a = rec({ id: "a", period: { from: "2026-11-01T00:00:00Z", to: null } });
    const b = rec({ id: "b", period: { from: "2026-10-01T00:00:00Z", to: null } });
    const one = buildQ5EvidenceContract({ ...base, records: [a, b] });
    const two = buildQ5EvidenceContract({ ...base, records: [b, a] });
    expect(JSON.stringify(one)).toBe(JSON.stringify(two));
    expect(section(one, "execution").rows.map((r) => r.id)).toEqual(["b", "a"]);
  });

  test("aviso permanente: mudança observada, sem promessa de impacto", () => {
    const c = buildQ5EvidenceContract({ ...base, records: [] });
    expect(c.notices[0]).toContain("mudança observada");
    expect(c.notices[0]).toContain("Não promete impacto");
  });
});

import { describe, expect, test } from "bun:test";
import { buildQ5EvidenceContract, type Q5Record } from "./q5-evidence-contract";
import { buildMemberFollowUp } from "./member-follow-up";

const NOW = "2026-12-01T12:00:00.000Z";
const origin = { lens: "Q2" as const, source: "registro do plano de ação", reference: "r1" };

const execution: Q5Record = {
  id: "e1",
  phase: "execution",
  statement:
    "Ação sobre Bem-Estar (Equipe alfa): em execução; 3 evidência(s) de execução registrada(s).",
  origin,
  period: { from: "2026-11-01", to: "2026-11-20" },
  coverage: { kind: "organization_record" },
};
const notEvaluated: Q5Record = {
  id: "v1",
  phase: "evaluated_effect",
  statement: "Eficácia não avaliada.",
  origin,
  period: { from: null, to: null },
  coverage: { kind: "organization_record" },
  status: "not_evaluated",
};
const observed = (
  participants: number | null,
  statement = "O fator Bem-Estar passou de 3,1 para 3,4 no recorte.",
): Q5Record => ({
  id: `o-${participants}`,
  phase: "observed_change",
  statement,
  origin,
  period: { from: "2026-07-01", to: "2026-11-30" },
  coverage: { kind: "cohort_reading", participants },
});

const follow = (records: Q5Record[]) =>
  buildMemberFollowUp(buildQ5EvidenceContract({ cycleKey: "2026-T4", generatedAt: NOW, records }));

describe("devolutiva da equipe · observado e ainda não avaliado", () => {
  test("sem comparação nem protocolo: as duas seções dizem por que estão vazias e o que falta", () => {
    const f = follow([execution, notEvaluated]);
    expect(f.cycle).toBe("2026-T4");
    expect(f.observed.title).toBe("O que foi observado");
    expect(f.observed.rows).toEqual([]);
    expect(f.observed.message).toContain("Ainda não há comparação");
    expect(f.toEvaluate.title).toBe("O que ainda precisa ser avaliado");
    expect(f.toEvaluate.rows).toEqual([]);
    expect(f.toEvaluate.message).toContain(
      "Concluir uma ação mostra que ela aconteceu, não que algo melhorou",
    );
    expect(f.toEvaluate.nextStep).toContain("protocolo de avaliação");
  });

  test("nunca vaza execução, contagem de evidência nem decisão", () => {
    const text = JSON.stringify(follow([execution, notEvaluated, observed(8)]));
    expect(text).not.toMatch(/evidência\(s\)|em execução|Plano de ação do ciclo ativado/i);
  });

  test("mudança observada só entra com coorte publicada (k ≥ 5) e sem linguagem causal", () => {
    expect(follow([observed(8)]).observed.rows[0]).toContain("passou de 3,1 para 3,4");
    expect(follow([observed(4)]).observed.rows).toEqual([]);
    expect(follow([observed(null)]).observed.rows).toEqual([]);
    expect(follow([observed(9, "O Bem-Estar melhorou graças a ação.")]).observed.rows).toEqual([]);
    expect(follow([observed(9, "Impacto garantido no Bem-Estar.")]).observed.rows).toEqual([]);
  });

  test("a linha de mudança observada carrega a cobertura, não um número solto", () => {
    expect(follow([observed(8)]).observed.rows[0]).toMatch(/Leitura publicada de coorte/);
  });
});

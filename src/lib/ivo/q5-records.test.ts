import { describe, expect, test } from "bun:test";
import { buildQ5EvidenceContract } from "@/engine/q5/q5-evidence-contract";
import type { FibtActionPlanView, FibtActionView } from "./ivo-views";
import { EFFICACY_NOT_EVALUATED_REASON } from "./ivo-views";
import { q5RecordsFromPlans } from "./q5-records";

function action(over: Partial<FibtActionView> = {}): FibtActionView {
  return {
    id: "acao-1",
    planId: "plano-1",
    rank: 1,
    title: "TÍTULO COM DADO SENSÍVEL",
    description: "DESCRIÇÃO LIVRE COM NOME DE PESSOA",
    effort: "baixo",
    status: "em_execucao",
    owner: null,
    dueOn: null,
    executionMetric: null,
    source: { lens: "fibt", waveId: "w", cohortId: "c", cohortLabel: "Equipe alfa", factorId: "bem_estar", factorName: "Bem-Estar", instrumentVersion: "1.0.0", publishedAt: "2026-10-01T00:00:00Z" },
    dimension: { status: "mapping_pending", dimensionIds: [] },
    evidence: {
      execution: [{ id: "e1", kind: "execution", content: "TEXTO LIVRE DA EVIDÊNCIA COM NOME", occurredOn: "2026-10-20", recordedAt: "2026-10-21T10:00:00Z" }],
      learning: [],
    },
    efficacy: { status: "not_evaluated", reason: EFFICACY_NOT_EVALUATED_REASON },
    timeline: [{ id: "t1", kind: "status_change", toStatus: "em_execucao", note: "NOTA LIVRE", occurredAt: "2026-10-15T09:00:00Z" }],
    addedLater: null,
    ...over,
  };
}
function plan(over: Partial<FibtActionPlanView> = {}): FibtActionPlanView {
  return {
    id: "plano-1",
    cycleKey: "2026-T4",
    cycleKeyCanonical: "2026-T4",
    status: "active",
    createdAt: "2026-10-01T00:00:00Z",
    activatedAt: "2026-10-05T00:00:00Z",
    closedAt: null,
    closedByRole: null,
    composition: "available",
    missingAccountability: 0,
    actions: [action()],
    ...over,
  };
}

describe("planos de ação → registros do Q5", () => {
  test("gera decisão, execução e 'efeito não avaliado' a partir do plano do ciclo", () => {
    const records = q5RecordsFromPlans([plan()], "2026-T4");
    expect(records.map((r) => r.phase).sort()).toEqual(["decision", "evaluated_effect", "execution"]);
    const c = buildQ5EvidenceContract({ cycleKey: "2026-T4", generatedAt: "2026-12-01T00:00:00Z", records });
    expect(c.sections.find((s) => s.phase === "decision")!.rows).toHaveLength(1);
    const exec = c.sections.find((s) => s.phase === "execution")!.rows[0]!;
    expect(exec.statement).toContain("Bem-Estar (Equipe alfa): em execução; 1 evidência(s)");
    expect(exec.period.from).toBe("2026-10-15T09:00:00Z");
    expect(c.sections.find((s) => s.phase === "evaluated_effect")!.emptyReason).toBe(EFFICACY_NOT_EVALUATED_REASON);
    expect(c.sections.find((s) => s.phase === "observed_change")!.rows).toEqual([]);
    expect(c.excluded).toEqual([]);
  });

  test("nunca leva título, descrição, nota ou conteúdo livre de evidência", () => {
    const text = JSON.stringify(q5RecordsFromPlans([plan()], "2026-T4"));
    for (const leak of ["TÍTULO COM DADO", "DESCRIÇÃO LIVRE", "NOME DE PESSOA", "TEXTO LIVRE DA EVIDÊNCIA", "NOTA LIVRE"]) {
      expect(text).not.toContain(leak);
    }
  });

  test("outro ciclo não entra; ação só planejada e sem evidência não vira execução", () => {
    expect(q5RecordsFromPlans([plan({ cycleKey: "2026-T3", cycleKeyCanonical: "2026-T3" })], "2026-T4")).toEqual([]);
    const idle = plan({ actions: [action({ status: "planejada", evidence: { execution: [], learning: [] }, timeline: [] })] });
    expect(q5RecordsFromPlans([idle], "2026-T4").map((r) => r.phase).sort()).toEqual(["decision", "evaluated_effect"]);
  });

  test("plano não ativado não gera decisão; recorte sem rótulo vira 'recorte protegido'", () => {
    const p = plan({ activatedAt: null, actions: [action({ source: { ...action().source, cohortLabel: null } })] });
    const records = q5RecordsFromPlans([p], "2026-T4");
    expect(records.some((r) => r.phase === "decision")).toBe(false);
    expect(records.find((r) => r.phase === "execution")!.statement).toContain("(recorte protegido)");
  });
});

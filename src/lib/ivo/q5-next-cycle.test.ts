import { describe, expect, test } from "bun:test";
import { proposeNextCycle } from "./q5-next-cycle";
import type { FibtActionView } from "./ivo-views";

const a = (over: Partial<FibtActionView>): FibtActionView =>
  ({
    id: "a1",
    planId: "p",
    rank: 1,
    title: "T",
    description: "D",
    effort: "baixo",
    status: "em_execucao",
    owner: null,
    dueOn: null,
    executionMetric: null,
    source: {
      lens: "fibt",
      waveId: "w",
      cohortId: "c",
      cohortLabel: "Equipe alfa",
      factorId: "f",
      factorName: "Bem-Estar",
      instrumentVersion: "1",
      publishedAt: "x",
    },
    dimension: { status: "mapping_pending", dimensionIds: [] },
    evidence: { execution: [], learning: [] },
    efficacy: { status: "not_evaluated", reason: "r" },
    timeline: [],
    addedLater: null,
    ...over,
  }) as FibtActionView;

describe("proposta de próximo ciclo", () => {
  test("cada estado vira manter, ajustar ou encerrar", () => {
    const by = (s: FibtActionView["status"]) => proposeNextCycle([a({ status: s })])[0]!.decision;
    expect(by("planejada")).toBe("manter");
    expect(by("em_execucao")).toBe("manter");
    expect(by("em_vigilancia")).toBe("manter");
    expect(by("concluida")).toBe("encerrar");
    expect(by("interrompida")).toBe("ajustar");
  });
  test("responsável, revisão e o que observar só aparecem quando registrados; nunca promete efeito", () => {
    const [bare] = proposeNextCycle([a({})]);
    expect([bare!.owner, bare!.reviewOn, bare!.observe]).toEqual([null, null, null]);
    const [full] = proposeNextCycle([
      a({
        owner: { roleLabel: "Liderança", isCurrentUser: false },
        dueOn: "2026-12-15",
        executionMetric: { label: "Reuniões com pauta", baseline: 2, target: 5, unit: "por mês" },
      }),
    ]);
    expect(full).toMatchObject({
      owner: "Liderança",
      reviewOn: "2026-12-15",
      observe: "Reuniões com pauta (por mês)",
    });
    expect(JSON.stringify(proposeNextCycle([a({ status: "concluida" })]))).not.toMatch(
      /melhorou|impacto garantido|comprovad/i,
    );
  });
});

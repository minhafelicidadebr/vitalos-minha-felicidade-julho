import { describe, expect, test } from "bun:test";
import { buildLeaderWork } from "./leader-work";
import type { FibtActionPlanView, FibtActionView } from "./ivo-views";

const act = (o: Partial<FibtActionView>): FibtActionView =>
  ({
    id: "a",
    planId: "p",
    rank: 1,
    title: "T",
    description: "",
    effort: "baixo",
    status: "em_execucao",
    owner: null,
    dueOn: "2027-01-10",
    executionMetric: null,
    source: {
      lens: "fibt",
      waveId: "w",
      cohortId: "c",
      cohortLabel: null,
      factorId: "f",
      factorName: "Bem-Estar",
      instrumentVersion: "1",
      publishedAt: "x",
    },
    dimension: { status: "mapping_pending", dimensionIds: [] },
    evidence: {
      execution: [
        {
          id: "e",
          kind: "execution",
          content: "x",
          occurredOn: "2026-11-01",
          recordedAt: "2026-11-01T00:00:00Z",
        },
      ],
      learning: [],
    },
    efficacy: { status: "not_evaluated", reason: "r" },
    timeline: [],
    addedLater: null,
    ...o,
  }) as FibtActionView;
const plan = (actions: FibtActionView[]): FibtActionPlanView =>
  ({
    id: "p",
    cycleKey: "2026-T4",
    cycleKeyCanonical: "2026-T4",
    status: "active",
    createdAt: "2026-10-01",
    activatedAt: "2026-10-02",
    closedAt: null,
    closedByRole: null,
    composition: "available",
    missingAccountability: 0,
    actions,
  }) as FibtActionPlanView;
const TODAY = "2026-12-01";

describe("visão de trabalho da liderança", () => {
  test("sem plano ou sem ações: estado útil, nada inventado", () => {
    const w = buildLeaderWork([], TODAY);
    expect(w.total).toBe(0);
    expect(w.headline).toContain("Ainda não há ações atribuídas");
    expect(buildLeaderWork([plan([])], TODAY).cycleKey).toBe("2026-T4");
  });
  test("o que pede atenção vem primeiro, por prioridade", () => {
    const w = buildLeaderWork(
      [
        plan([
          act({ id: "sem-prazo", status: "planejada", dueOn: null, rank: 1 }),
          act({ id: "vencida", dueOn: "2026-11-20", rank: 2 }),
          act({ id: "parada", status: "interrompida", rank: 3 }),
          act({ id: "sem-ev", evidence: { execution: [], learning: [] }, rank: 4 }),
          act({ id: "ok", rank: 5 }),
          act({ id: "fim", status: "concluida", rank: 6 }),
        ]),
      ],
      TODAY,
    );
    expect(w.attention.map((i) => i.action.id)).toEqual([
      "parada",
      "vencida",
      "sem-ev",
      "sem-prazo",
    ]);
    expect(w.following.map((i) => i.action.id)).toEqual(["ok"]);
    expect(w.done.map((i) => i.action.id)).toEqual(["fim"]);
    expect(w.headline).toBe("4 ações pedem sua atenção agora.");
  });
  test("tudo concluído aponta a síntese; sem ranking de pessoas", () => {
    const w = buildLeaderWork([plan([act({ status: "concluida" })])], TODAY);
    expect(w.headline).toContain("síntese");
    expect(JSON.stringify(w)).not.toMatch(/ranking|pontua/i);
  });
});

test("a fila acompanha o mapa mesmo com um encerramento posterior", () => {
  const active = plan([act({ dueOn: "2026-10-10" }), act({ id: "pausa", status: "interrompida" })]);
  const closed = { ...plan([act({})]), status: "closed" as const, createdAt: "2026-11-28" };
  expect(buildLeaderWork([closed, active], TODAY).attention[0]?.action.id).toBe("pausa");
  expect(buildLeaderWork([closed], TODAY).total).toBe(0);
});

test("janela de revisão atravessa a virada do ano sem ocultar evidência pendente", () => {
  const w = buildLeaderWork(
    [
      plan([
        act({ dueOn: "2027-01-02" }),
        act({ dueOn: "2026-12-30", evidence: { execution: [], learning: [] } }),
        act({ dueOn: "2027-01-03" }),
      ]),
    ],
    "2026-12-30",
  );
  expect(w.attention.map((i) => i.reason)).toEqual(["hoje", "proxima"]);
  expect(w.attention[0].nextStep).toContain("anote");
  expect(w.following.length).toBe(1);
});

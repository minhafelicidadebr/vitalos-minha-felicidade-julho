import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { buildLeaderWork } from "@/lib/ivo/leader-work";
import type { FibtActionPlanView, FibtActionView } from "@/lib/ivo/ivo-views";
import { LeaderWorkPanel } from "./RealLiderDashboard";

const act = (o: Partial<FibtActionView>): FibtActionView =>
  ({
    id: "a1",
    planId: "p",
    rank: 1,
    title: "T",
    description: "",
    effort: "baixo",
    status: "em_execucao",
    owner: null,
    dueOn: "2026-11-20",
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
    ...o,
  }) as FibtActionView;
const plan = (actions: FibtActionView[]) =>
  ({
    id: "p",
    cycleKey: "2026-T4",
    cycleKeyCanonical: "2026-T4",
    status: "active",
    createdAt: "2026-10-01",
    activatedAt: null,
    closedAt: null,
    closedByRole: null,
    composition: "available",
    missingAccountability: 0,
    actions,
  }) as FibtActionPlanView;

describe("LeaderWorkPanel", () => {
  test("a ação que pede atenção vem antes das explicações e não há dado de demonstração", () => {
    const work = buildLeaderWork([plan([act({})])], "2026-12-01");
    render(
      <LeaderWorkPanel work={work} name="Lia" orgName="Empresa Alfa" roleLabel="Líder de Equipe" />,
    );
    expect(screen.getByText("Olá, Lia")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "T", level: 3 })).toBeTruthy();
    expect(screen.getByText("1 ação pede sua atenção agora.")).toBeTruthy();
    expect(screen.getByText("Pede atenção")).toBeTruthy();
    expect(screen.getByText("20/11/2026")).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/Rafael|645|IVO da equipe/);
    // A síntese é navegação secundária, sem duplicação.
    expect(screen.getAllByRole("link", { name: /Ver a síntese do ciclo/ }).length).toBe(1);
    const next = screen.getByText("Resumo das atribuições");
    const duty = screen.getByText(/Sua responsabilidade aqui/);
    expect(next.compareDocumentPosition(duty) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  test("sem ações: estado útil com próximo passo", () => {
    render(
      <LeaderWorkPanel
        work={buildLeaderWork([], "2026-12-01")}
        name={null}
        orgName="Empresa Alfa"
        roleLabel="Líder de Equipe"
      />,
    );
    expect(screen.getByText("Nenhuma ação atribuída a você neste ciclo.")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Abrir ações do ciclo/ })).toBeTruthy();
  });
});

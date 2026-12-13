import { test, expect } from "bun:test";
import { render, fireEvent, within } from "@testing-library/react";
import { DashboardCycle } from "@/app/dashboards/DashboardCycle";
import { CentralView } from "@/features/central/CentralView";
import { syntheticCycle } from "./operation.fixture";
import { ID } from "@/lib/ivo/ivo-journey.fixture";
import { summarizeRh } from "../guide/rh-attention";
import type { GuideContextDeps } from "../guide/guide-context.server";

const today = "2027-01-10";
const item = (id: string, status = "planejada", waveId: string = ID.waveAlfa) => ({
  id,
  title: "Título confidencial",
  status,
  source: { waveId },
  owner: null,
  dueOn: null,
  executionMetric: null,
  evidence: { execution: [] },
});
const actions = [
  item("a"),
  {
    ...item("b", "em_execucao"),
    dueOn: "2027-01-09",
    owner: { isCurrentUser: false },
    executionMetric: {},
  },
  item("c", "concluida"),
  item("d", "interrompida", ID.waveBeta),
];
const deps: GuideContextDeps = {
  now: () => new Date("2027-01-11T02:00:00Z"),
  loadLoop: async () => ({
    ok: true,
    plans: [
      { status: "active", actions },
      { status: "draft", actions: [item("e")] },
    ],
  }),
};

test("RH · mesma leitura na Central e no painel, com pendências distintas e uma decisão", async () => {
  const cycle = syntheticCycle();
  cycle.start();
  const blocked = await cycle.load(deps);
  await cycle.publish();
  const data = await cycle.load(deps);
  if (!data.ok || !blocked.ok) throw Error("sessão");
  expect(blocked.context.operation?.rhAttention).toBeUndefined();
  expect(data.context.operation?.rhAttention).toEqual({
    stage: "active",
    pending: 2,
    done: 1,
    asOf: today,
    counts: {
      owner: 1,
      deadline: 1,
      metric: 1,
      record: 1,
      overdue: 1,
      interrupted: 0,
      today: 0,
      soon: 0,
    },
  });
  expect(JSON.stringify(data)).not.toContain("Título confidencial");
  const reports = [];
  for (const map of [true, false]) {
    const view = (d: typeof data) =>
      map ? (
        <DashboardCycle data={d} role="rh" />
      ) : (
        <CentralView
          state={{ kind: "ready", data: d }}
          nextStep={(r) => <NextStepCard context={r.context} />}
        />
      );
    const ui = render(view(data));
    const notice = ui.getByRole("region", { name: "Próximo passo" });
    expect(notice.textContent).toContain("2 medidas pedem atenção");
    expect(notice.textContent).toContain("não comprova eficácia");
    expect(notice.querySelectorAll("a")).toHaveLength(1);
    expect(notice.querySelector("a")?.getAttribute("href")).toBe("/ivo-integral/acoes");
    reports.push(notice.textContent);
    const panel = within(ui.getByRole("region", { name: /FlorêncIA/ }));
    fireEvent.click(panel.getByRole("button", { name: "Como me preparar?" }));
    expect(panel.getByText(/se o prazo precisa mudar/)).toBeTruthy();
    ui.rerender(view(blocked));
    expect(ui.queryByText(/medidas pedem atenção/)).toBeNull();
    expect(ui.queryByText(/se o prazo precisa mudar/)).toBeNull();
    ui.unmount();
  }
  expect(reports[0]).toBe(reports[1]);
  for (const override of [
    { environment: () => "producao" },
    { readModules: async () => [] },
    {
      readQ2: async () => {
        throw Error("offline");
      },
    },
    {
      loadLoop: async () => ({
        ok: true as const,
        viewerScope: "own_actions",
        plans: [{ status: "active", actions }],
      }),
    },
  ]) {
    const result = await cycle.load({ ...deps, ...override });
    if (!result.ok) throw Error("sessão");
    expect(result.context.operation?.rhAttention).toBeUndefined();
  }
});

import { NextStepCard } from "@/features/central/NextStepCard";
test("RH · rascunho, interrupção e dados desconhecidos têm tratamentos próprios", () => {
  const active = (a: typeof actions) =>
    summarizeRh([{ status: "active", actions: a }], ID.waveAlfa, "active", today);
  const draft = summarizeRh([{ status: "draft", actions }], ID.waveAlfa, "draft", today);
  expect(draft?.pending).toBe(1);
  expect(draft?.counts.overdue).toBe(0);
  expect(draft?.counts.record).toBe(0);
  expect(active([item("a", "interrompida")])?.counts.interrupted).toBe(1);
  expect(active([item("a"), item("a")])).toBeNull();
  expect(active([item("a", "em_vigilancia")])?.pending).toBe(0);
  const { executionMetric, evidence, ...partial } = actions[1];
  expect(executionMetric).toBeTruthy();
  expect(evidence).toBeDefined();
  const summary = summarizeRh(
    [{ status: "active", actions: [partial] }],
    ID.waveAlfa,
    "active",
    today,
  );
  expect(summary?.counts.metric).toBe(0);
  expect(summary?.counts.record).toBe(0);
});

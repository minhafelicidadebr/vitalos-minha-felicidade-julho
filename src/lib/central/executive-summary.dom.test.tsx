import { expect, test } from "bun:test";
import { render, fireEvent, within } from "@testing-library/react";
import { ExecutiveCycle } from "@/features/central/ExecutiveCycle";
import { CentralView } from "@/features/central/CentralView";
import { NextStepCard } from "@/features/central/NextStepCard";
import type { GuideContextDeps } from "../guide/guide-context.server";
import { syntheticCycle } from "./operation.fixture";

const session =
  (role = "C_LEVEL") =>
  async () => ({ ok: true as const, userId: "dir", orgId: "org-alfa", role });
const plan = (cycle: string, status: string, record: boolean) => ({
  cycle,
  status: "active",
  title: "reservado",
  actions: [{ status, hasExecutionRecord: record }],
});
const closed = { ...plan("reservado0", "concluida", true), status: "closed" };
const feedback =
  (...plans: unknown[]) =>
  async () => ({ ok: true, plans });
const deps: GuideContextDeps = {
  authorize: session(),
  loadFeedback: feedback(
    plan("reservado1", "planejada", false),
    plan("reservado2", "interrompida", true),
    closed,
  ),
};
test("Direção · mesma pauta, sem consulta administrativa ou detalhes de plano", async () => {
  const cycle = syntheticCycle();
  let calls = 0;
  const unexpected = async () => {
    calls++;
    throw Error("consulta administrativa");
  };
  const data = await cycle.load({ ...deps, loadLoop: unexpected, readQ2: unexpected });
  const empty = await cycle.load({ ...deps, loadFeedback: feedback() });
  expect(calls).toBe(0);
  if (!data.ok || !empty.ok) throw Error("sessão");
  expect(JSON.stringify(data)).not.toContain("reservado");
  expect(data.context.operation?.executive).toEqual({
    cycles: 2,
    total: 2,
    recorded: 1,
    counts: { planejada: 1, interrompida: 1, concluida: 0, em_vigilancia: 0, em_execucao: 0 },
  });
  for (const central of [true, false]) {
    const view = (value: typeof data) =>
      central ? (
        <CentralView
          state={{ kind: "ready", data: value }}
          nextStep={(r) => <NextStepCard context={r.context} />}
        />
      ) : (
        <ExecutiveCycle data={value} retry={() => {}} />
      );
    const ui = render(view(data));
    const chart = ui.getByRole("figure");
    expect(chart.textContent).toContain("Medidas por etapa");
    expect(Array.from(chart.querySelectorAll("dd"), (n) => n.textContent)).toEqual([
      "1 de 2",
      "0 de 2",
      "1 de 2",
      "0 de 2",
      "0 de 2",
    ]);
    expect(ui.getByText(/Com registro de execução · 1 de 2/)).toBeTruthy();
    expect(ui.getByText(/2 ciclos · 2 medidas/)).toBeTruthy();
    expect(
      within(ui.getByRole("region", { name: /Próximo passo/ }))
        .getByRole("link")
        .getAttribute("href"),
    ).toBe("/ivo-integral/q2");
    const panel = within(ui.getByRole("region", { name: /FlorêncIA/ }));
    fireEvent.click(panel.getByRole("button", { name: "Como me preparar?" }));
    expect(panel.getByText(/qual impedimento exige apoio/)).toBeTruthy();
    ui.rerender(view(empty));
    expect(ui.queryByRole("figure")).toBeNull();
    expect(ui.queryByText(/2 ciclos/)).toBeNull();
    expect(ui.queryAllByText(/qual impedimento exige apoio/)).toHaveLength(0);
    ui.unmount();
  }
});
test("Direção · falhas e outros escopos não revelam contagens", async () => {
  const cycle = syntheticCycle();
  for (const override of [
    { environment: () => "producao" },
    { authorize: session("COLABORADOR") },
    { readModules: async () => [] },
    { loadFeedback: feedback({}) },
    ...["backend", "denied"].map((category) => ({
      loadFeedback: async () => ({ ok: false, category }),
    })),
  ]) {
    const data = await cycle.load({ ...deps, ...override });
    if (!data.ok) throw Error("sessão");
    expect(data.context.operation?.executive).toBeUndefined();
  }
  const data = await cycle.load({ ...deps, loadFeedback: feedback(closed) });
  const ui = render(<ExecutiveCycle data={data} retry={() => {}} />);
  expect(ui.getByText(/somente planos encerrados/)).toBeTruthy();
  expect(ui.queryByText(/Com registro de execução/)).toBeNull();
  ui.unmount();
});

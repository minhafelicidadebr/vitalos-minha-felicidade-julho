import { test, expect } from "bun:test";
import { render, fireEvent, within } from "@testing-library/react";
import { CentralView } from "../src/features/central/CentralView";
import { ExecutiveCycle } from "../src/features/central/ExecutiveCycle";
import { DashboardCycle } from "../src/app/dashboards/DashboardCycle";
import { verifyCycleAnswer } from "../src/lib/central/answer-fidelity";
import { matrix, scenarios, evaluateScenario } from "./florencia-cycle";

test("matriz empresarial · vínculos únicos e lacunas explícitas", async () => {
  const report = await matrix();
  expect(new Set(report.rows.map((r) => [r.role, r.stage, r.signal].join("/"))).size).toBe(11);
  expect(report.skills).toBe(7);
  expect(report.gaps).toEqual(["sst/Q2", "lideranca/Q1", "colaborador/Q1", "direcao/Q1"]);
  for (const row of report.rows) {
    expect(row.route).toBeTruthy();
    expect(row.hash).toBeTruthy();
    expect(row.transfer.expected).toBeTruthy();
  }
});
for (const scenario of scenarios)
  test(scenario.slice(0, 3).join(" · ") + " · paridade entre telas", async () => {
    const [role] = scenario;
    const data = await evaluateScenario(scenario);
    const texts = [];
    for (const view of [
      <CentralView state={{ kind: "ready", data }} />,
      role === "direcao" ? (
        <ExecutiveCycle data={data} retry={() => {}} />
      ) : (
        <DashboardCycle data={data} role={role} />
      ),
    ]) {
      const ui = render(view);
      try {
        const panel = within(ui.getByRole("region", { name: /FlorêncIA/ }));
        const button = panel.getByRole("button", { name: "O que posso concluir?" });
        fireEvent.click(button);
        const answer = ui.container.querySelector(
          '[id="' + button.getAttribute("aria-controls") + '"]',
        )?.textContent;
        for (const value of [data.answer!.fact, data.answer!.check, data.answer!.limit])
          expect(answer).toContain(value);
        texts.push(answer);
      } finally {
        ui.unmount();
      }
    }
    expect(texts[0]).toBe(texts[1]);
    if (role === "lideranca") {
      const reversed = [...data.context.tasks].reverse();
      expect(verifyCycleAnswer({ ...data.context, tasks: reversed }, data.answer).kind).toBe(
        "supported",
      );
      for (const tasks of [
        [],
        data.context.tasks.map((t) => ({
          ...t,
          status: data.context.operation?.signal === "interrupted" ? "planejada" : "interrompida",
        })),
      ]) {
        expect(verifyCycleAnswer({ ...data.context, tasks }, data.answer).kind).toBe("abstain");
      }
    }
  });

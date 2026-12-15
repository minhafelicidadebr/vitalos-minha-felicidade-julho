import { test, expect } from "bun:test";
import { render, fireEvent, within } from "@testing-library/react";
import { CentralView } from "@/features/central/CentralView";
import { ExecutiveCycle } from "@/features/central/ExecutiveCycle";
import { DashboardCycle } from "@/app/dashboards/DashboardCycle";
import { syntheticCycle } from "./operation.fixture";
import { projectMeteStudy } from "./mete-study.server";
import { nextOperation } from "../guide/next-operation";

for (const [role, profile, lens, choice] of [
  ["LIDER_EQUIPE", "lideranca", "Q1", 1],
  ["COLABORADOR", "colaborador", "Q1", 0],
  ["C_LEVEL", "direcao", "Q1", 2],
  ["SST_PROFISSIONAL", "sst", "Q2", 1],
] as const) {
  test(profile + " · estudo opcional preserva a decisão nas duas telas", async () => {
    const data = await syntheticCycle().load({
      authorize: async () => ({ ok: true, role, userId: "pessoa", orgId: "org" }),
      readModules: async () => ["Q1", "Q2"].map((module) => ({ module, enabled: true })),
      review: async () => "idle",
      loadLoop: async () => ({ ok: true, viewerScope: "own_actions", plans: [] }),
    });
    if (!data.ok || !data.studyCase) throw Error("caso ausente");
    const { context, studyCase } = data;
    const before = JSON.stringify(context);
    expect(context.operation?.signal).toBe("idle");
    expect(context.operation?.action).toBeNull();
    expect(studyCase.role).toBe(profile);
    expect(studyCase.lens).toBe(lens);
    const item = studyCase.content;
    for (const dashboard of [false, true]) {
      const view = (value: typeof data) =>
        !dashboard ? (
          <CentralView state={{ kind: "ready", data: value }} />
        ) : profile === "direcao" ? (
          <ExecutiveCycle data={value} retry={() => {}} />
        ) : (
          <DashboardCycle role={profile} data={value} />
        );
      const ui = render(view(data));
      try {
        const panel = within(ui.getByRole("region", { name: /FlorêncIA/ }));
        const click = (name: string) => fireEvent.click(panel.getByRole("button", { name }));
        click("Explorar a Matriz IFT · " + lens);
        expect(panel.getByText("Mensurar")).toBeTruthy();
        expect(panel.getByText("Educar")).toBeTruthy();
        expect(panel.getByText(/Transformar/)).toBeTruthy();
        expect(panel.queryByText("Evoluir")).toBeNull();
        if (dashboard) {
          click(item.choices[(choice + 1) % 3]);
          expect(panel.getByText(/Tente outra opção/)).toBeTruthy();
        }
        click(item.choices[choice]);
        expect(
          panel.getByText(dashboard ? /após revisar a pista/ : /na primeira tentativa/),
        ).toBeTruthy();
        expect(panel.getByText("Evoluir").parentElement?.textContent).toContain(item.revisit);
        expect(JSON.stringify(context)).toBe(before);
        ui.rerender(view({ ...data, context: { ...context, availableLenses: [] } }));
        expect(ui.queryByText(/Explorar a Matriz IFT/)).toBeNull();
        expect(ui.queryByText(item.why)).toBeNull();
      } finally {
        ui.unmount();
      }
    }
    for (const signal of [
      "protected",
      "denied",
      "error",
      "disabled",
      "assigned",
      "review",
      "feedback",
    ] as const) {
      expect(
        await projectMeteStudy({ ...context, operation: nextOperation(context, signal) }),
      ).toBeNull();
    }
    for (const environment of ["hml_staging", "producao", "demonstracao"])
      expect(await projectMeteStudy({ ...context, environment })).toBeNull();
  });
}

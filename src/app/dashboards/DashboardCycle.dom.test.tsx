import { test, expect } from "bun:test";
import { render, fireEvent } from "@testing-library/react";
import { DashboardSession } from "./DashboardSession";
import { DashboardCycle } from "./DashboardCycle";
import { syntheticCycle } from "@/lib/central/operation.fixture";
import type { OrgSessionStatus } from "@/app/identity/real-org-session";

test("demonstração só aparece após confirmação de sessão anônima", () => {
  let retries = 0;
  const view = (status: OrgSessionStatus) => (
    <DashboardSession
      session={{ status, loading: status === "loading", org: null, retry: () => retries++ }}
      demo={<p>Simulação</p>}
    >
      {() => <p>Institucional</p>}
    </DashboardSession>
  );
  const ui = render(view("anonymous"));
  expect(ui.getByText("Simulação")).toBeTruthy();
  for (const state of ["loading", "unlinked", "unavailable", "ready"] as const) {
    ui.rerender(view(state));
    expect(ui.queryByText("Simulação")).toBeNull();
    expect(ui.queryByText("Institucional")).toBeNull();
    if (state !== "loading")
      fireEvent.click(ui.getByRole("button", { name: "Consultar sessão novamente" }));
  }
  expect(retries).toBe(3);
  ui.unmount();
});

for (const role of ["rh", "colaborador"] as const)
  test(role + " · decisão única, acompanhamento condicionado e mapa recolhível", async () => {
    const cycle = syntheticCycle();
    await cycle.publish();
    const data = await cycle.load(
      role === "rh"
        ? {}
        : {
            authorize: async () => ({
              ok: true,
              role: "COLABORADOR",
              orgId: "org",
              userId: "pessoa",
            }),
            loadFeedback: async () => ({ ok: true, plans: [{}] }),
          },
    );
    if (!data.ok || !data.context.operation?.action) throw Error("Ação ausente");
    const ui = render(<DashboardCycle data={data} role={role} />);
    const follow = () => ui.queryByLabelText("Acompanhamento do ciclo");
    expect(follow()).toBeTruthy();
    const link = ui.container.querySelector("[data-primary]")!;
    expect(link.getAttribute("href")).toBe(data.context.operation.action.href);
    expect(link.compareDocumentPosition(follow()!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const details = ui.getByText("Ver as quatro etapas da Matriz IFT").closest("details")!;
    expect(details.open).toBe(false);
    fireEvent.click(details.querySelector("summary")!);
    expect(details.open).toBe(true);
    expect(ui.container.querySelectorAll("[data-primary]")).toHaveLength(1);
    expect(details.querySelector("a")?.getAttribute("href")).toBe("/academia/ciencia");
    ui.rerender(<DashboardCycle role={role} data={{ ...data, answer: null }} />);
    expect(follow()).toBeNull();
    for (const category of ["backend", "forbidden"]) {
      ui.rerender(<DashboardCycle role={role} data={{ ok: false, category, error: "" }} />);
      expect(follow()).toBeNull();
      expect(ui.container.querySelector("[data-primary]")).toBeNull();
    }
    ui.unmount();
  });

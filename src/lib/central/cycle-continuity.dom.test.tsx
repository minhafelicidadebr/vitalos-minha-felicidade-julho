import { test, expect } from "bun:test";
import { render, fireEvent, within } from "@testing-library/react";
import { syntheticCycle } from "./operation.fixture";
import { CentralView } from "@/features/central/CentralView";
import { DashboardCycle } from "@/app/dashboards/DashboardCycle";
import { cycleContinuity } from "./cycle-continuity";
import { nextOperation } from "@/lib/guide/next-operation";
import type { GuideServerContext } from "@/lib/guide/guide-entry";

async function leadership(status = "planejada") {
  const data = await syntheticCycle().load({
    authorize: async () => ({ ok: true, role: "LIDER_EQUIPE", orgId: "org-alfa", userId: "lider" }),
    loadLoop: async () => ({
      ok: true,
      viewerScope: "own_actions",
      plans: [
        {
          status: "active",
          actions: [
            ["concluida", "2026-01-01"],
            [status, "2027-02-28"],
            [status, "2027-02-31"],
            [status, "2026-02-01", "outra"],
          ].map(([state, dueOn, other], i) => ({
            id: String(i),
            title: "Título reservado",
            status: state,
            dueOn,
            owner: { isCurrentUser: !other },
          })),
        },
      ],
    }),
  });
  if (!data.ok) throw Error("sessão");
  return data;
}

test("Central e dashboard respeitam o mesmo prazo válido e encerram a orientação quando há interrupção", async () => {
  const data = await leadership();
  const stopped = await leadership("interrompida");
  const reports = [];
  expect(data.context.operation?.reason).toContain("28/02/2027");
  for (const map of [false, true]) {
    const view = (value: typeof data) =>
      map ? (
        <DashboardCycle role="lideranca" data={value} />
      ) : (
        <CentralView state={{ kind: "ready", data: value }} />
      );
    const ui = render(view(data));
    const panel = () => within(ui.getByRole("region", { name: /FlorêncIA/ }));
    const open = () => fireEvent.click(panel().getByRole("button", { name: "Como me preparar?" }));
    open();
    const report = panel().getByText("Quando revisar").closest("dl")!.textContent;
    expect(report).toContain("28/02/2027");
    expect(report).toContain("prazos restantes");
    expect(report).toContain("2 em aberto");
    expect(report).not.toMatch(/Título reservado|31\/02|2026/);
    expect(panel().queryByRole("link")).toBeNull();
    reports.push(report);
    ui.rerender(view(stopped));
    expect(panel().queryByText("Quando revisar")).toBeNull();
    open();
    expect(panel().getByText(/Antes de retomar/)).toBeTruthy();
    expect(panel().queryByText(/28\/02/)).toBeNull();
    ui.unmount();
  }
  expect(reports[0]).toEqual(reports[1]);
});

test("conclusão de medidas próprias não comprova efeito ou mantém acesso após revogação", async () => {
  const { context } = await leadership("concluida");
  expect(context.operation?.signal).toBe("idle");
  expect(cycleContinuity(context)?.progress).toContain("3");
  expect(cycleContinuity(context)?.evidence).toContain("verificar o efeito");
  expect(cycleContinuity({ ...context, grantedCapabilities: [] })).toBeNull();
  expect(cycleContinuity({ ...context, tasks: [] })).toBeNull();
});

test("cada decisão orienta a próxima revisão somente com escopo compatível", () => {
  for (const [perspective, stage, signal, capability, expected] of [
    ["rh", "Q1", "no_wave", "q1.preparacao", "autorização"],
    ["sst", "Q1", "review", "q1.revisao", "designação"],
    ["rh", "Q2", "available", "q2.leitura", "indicador"],
    ["rh", "Q2", "draft", "q2.leitura_plano", "ativar"],
    ["rh", "Q2", "active", "q2.leitura_plano", "efeito"],
    ["rh", "Q2", "interrupted", "q2.leitura_plano", "retomar"],
    ["colaborador", "Q2", "feedback", "q2.devolutiva_coletiva", "devolutiva"],
  ] as const) {
    const ctx: GuideServerContext = {
      perspective,
      roleLabel: "perfil",
      activeStage: stage,
      availableLenses: [stage],
      environment: "local",
      tasks: [],
      grantedCapabilities: [capability],
    };
    ctx.operation = nextOperation(ctx, signal);
    expect(cycleContinuity(ctx)?.revisit).toContain(expected);
    expect(cycleContinuity({ ...ctx, grantedCapabilities: [] })).toBeNull();
    for (const state of ["protected", "denied", "error", "idle", "collecting", "no_data"] as const)
      expect(cycleContinuity({ ...ctx, operation: nextOperation(ctx, state) })).toBeNull();
  }
});

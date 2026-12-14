import { test, expect } from "bun:test";
import { render, fireEvent, within } from "@testing-library/react";
import { CentralView } from "@/features/central/CentralView";
import { DashboardCycle } from "@/app/dashboards/DashboardCycle";
import { cycleAnswer, verifyCycleAnswer } from "./answer-fidelity";
import type { GuideServerContext } from "../guide/guide-entry";
import { nextOperation } from "../guide/next-operation";
import { syntheticCycle } from "./operation.fixture";

for (const [role, signal, capability, boundary] of [
  ["rh", "available", "q2.leitura", "causa"],
  ["lideranca", "assigned", "q2.execucao_lideranca", "avaliar o efeito"],
  ["sst", "review", "q1.revisao", "conformidade"],
  ["direcao", "feedback", "q2.devolutiva_coletiva", "retorno financeiro"],
  ["colaborador", "feedback", "q2.devolutiva_coletiva", "saúde"],
] as const) {
  test(role + " · resposta vinculada à evidência e ao escopo", () => {
    const ctx: GuideServerContext = {
      perspective: role,
      environment: "local",
      roleLabel: role,
      activeStage: role === "sst" ? "Q1" : "Q2",
      availableLenses: ["Q1", "Q2"],
      grantedCapabilities: [capability],
      tasks:
        role === "lideranca"
          ? [
              {
                id: "a",
                title: "Caso",
                status: "planejada",
                dueOn: null,
                capability,
                lens: "Q2",
                recipient: "RH",
              },
            ]
          : [],
    };
    ctx.operation = nextOperation(ctx, signal);
    const answer = cycleAnswer(ctx);
    expect(answer?.kind).toBe("supported");
    expect(verifyCycleAnswer(ctx, answer).limit).toContain(boundary);
    for (const wrong of [
      undefined,
      { ...answer, extra: "privado" },
      { ...answer, limit: "" },
      { ...answer, fact: answer?.fact + " Eficácia comprovada." },
      { ...answer, check: "Informe nomes" },
      { ...answer, perspective: "plataforma" },
    ]) {
      const result = verifyCycleAnswer(ctx, wrong);
      expect(result.kind).toBe("abstain");
      expect(JSON.stringify(result)).not.toMatch(/privado|comprovada|nomes/);
    }
    for (const change of [
      { grantedCapabilities: [] },
      { availableLenses: [] },
      { environment: "demonstracao" },
      { unavailable: "modules" as const },
      { activeStage: null },
    ]) {
      expect(verifyCycleAnswer({ ...ctx, ...change }, answer).kind).toBe("abstain");
    }
  });
}
test("Central e painel retiram a conclusão anterior e não exibem texto divergente", async () => {
  const cycle = syntheticCycle();
  await cycle.publish();
  const data = await cycle.load();
  if (!data.ok) throw Error("sessão");
  expect(data.answer?.kind).toBe("supported");
  for (const dashboard of [true, false]) {
    const view = (value: typeof data) =>
      dashboard ? (
        <DashboardCycle role="rh" data={value} />
      ) : (
        <CentralView state={{ kind: "ready", data: value }} />
      );
    const ui = render(view(data));
    const panel = () => within(ui.getByRole("region", { name: /FlorêncIA/ }));
    const ask = () =>
      fireEvent.click(panel().getByRole("button", { name: "O que posso concluir?" }));
    ask();
    expect(panel().getByText(/não identifica a causa/)).toBeTruthy();
    ui.rerender(
      view({ ...data, answer: data.answer && { ...data.answer, fact: "O IVO subiu 40%" } }),
    );
    expect(panel().queryByText(/não identifica a causa/)).toBeNull();
    ask();
    expect(panel().getByText(/Não consegui confirmar/)).toBeTruthy();
    expect(ui.container.textContent).not.toContain("40%");
    ui.unmount();
  }
});
test("proteção, falha e ausência de publicação não viram nota", async () => {
  const data = await syntheticCycle().load();
  if (!data.ok) throw Error("sessão");
  for (const [signal, fragment] of [
    ["protected", "atribuir uma nota"],
    ["error", "falhou"],
    ["no_data", "quantas pessoas"],
  ] as const) {
    const ctx = { ...data.context, operation: nextOperation(data.context, signal) };
    const result = verifyCycleAnswer(ctx, cycleAnswer(ctx));
    expect(result.kind).toBe("abstain");
    expect(result.fact).toContain(fragment);
  }
});

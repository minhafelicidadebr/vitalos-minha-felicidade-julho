import { test, expect } from "bun:test";
import { render, fireEvent, within } from "@testing-library/react";
import { syntheticCycle } from "./operation.fixture";
import { conversationPrompt } from "./conversation-prompt";
import { CentralView } from "@/features/central/CentralView";
import { DashboardCycle } from "@/app/dashboards/DashboardCycle";
import { nextOperation } from "@/lib/guide/next-operation";
import type { GuideServerContext } from "@/lib/guide/guide-entry";

test("a mesma publicação orienta a conversa nas duas telas e a perda da leitura fecha a sugestão", async () => {
  const cycle = syntheticCycle();
  cycle.start();
  const blocked = await cycle.load({});
  await cycle.publish();
  const data = await cycle.load({});
  if (!data.ok || !blocked.ok) throw Error("sessão sintética");
  const texts = [];
  for (const map of [false, true]) {
    const view = (value: typeof data) =>
      map ? (
        <DashboardCycle role="rh" data={value} />
      ) : (
        <CentralView state={{ kind: "ready", data: value }} />
      );
    const ui = render(view(data));
    const panel = within(ui.getByRole("region", { name: /FlorêncIA/ }));
    fireEvent.click(panel.getByRole("button", { name: "Como conversar sobre isso?" }));
    expect(panel.getByText(/leitura publicada/)).toBeTruthy();
    expect(panel.getByText(/condição de trabalho aparece/)).toBeTruthy();
    expect(panel.queryByRole("link")).toBeNull();
    const text = ui.container.querySelector("blockquote")!.textContent;
    expect(text).not.toMatch(/Financeiro|Logística|2\.71875/);
    texts.push(text);
    ui.rerender(view(blocked));
    expect(ui.queryByText("Como conversar sobre isso?")).toBeNull();
    expect(ui.container.querySelector("blockquote")).toBeNull();
    ui.unmount();
  }
  expect(texts[0]).toBe(texts[1]);
});

test("a pergunta depende de papel, etapa, ação e capacidade", () => {
  for (const [perspective, signal, capability, stage, phrase] of [
    ["rh", "available", "q2.leitura", "Q2", "leitura coletiva"],
    ["rh", "draft", "q2.leitura_plano", "Q2", "prazo"],
    ["rh", "active", "q2.leitura_plano", "Q2", "avaliar o efeito"],
    ["rh", "interrupted", "q2.leitura_plano", "Q2", "dependência"],
    ["rh", "disabled", "q1.preparacao", "Q1", "habilitação"],
    ["lideranca", "assigned", "q2.execucao_lideranca", "Q2", "registro"],
    ["sst", "review", "q1.revisao", "Q1", "nesta versão"],
    ["lideranca", "interrupted", "q2.execucao_lideranca", "Q2", "impedimento"],
    ["colaborador", "feedback", "q2.devolutiva_coletiva", "Q2", "iniciativa coletiva"],
    ["rh", "no_wave", "q1.preparacao", "Q1", "controles"],
  ] as const) {
    const ctx: GuideServerContext = {
      perspective,
      roleLabel: "teste",
      activeStage: stage,
      availableLenses: [stage],
      environment: "local",
      tasks: [],
      grantedCapabilities: [capability],
    };
    ctx.operation = nextOperation(ctx, signal);
    expect(conversationPrompt(ctx)).toContain(phrase);
    expect(conversationPrompt({ ...ctx, grantedCapabilities: [] })).toBeNull();
    expect(conversationPrompt({ ...ctx, availableLenses: [] })).toBeNull();
    expect(conversationPrompt({ ...ctx, perspective: "plataforma" })).toBeNull();
    expect(conversationPrompt({ ...ctx, activeStage: null })).toBeNull();
    expect(
      conversationPrompt({
        ...ctx,
        operation: { ...ctx.operation, action: { label: "inválida", href: "/outra" } },
      }),
    ).toBeNull();
  }
});

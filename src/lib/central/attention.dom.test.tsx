import { expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { DashboardCycle } from "@/app/dashboards/DashboardCycle";
import { NextStepCard } from "@/features/central/NextStepCard";
import { reasonFor, summarizeAttention } from "@/lib/ivo/leader-work";
import { syntheticCycle } from "./operation.fixture";

const today = "2027-01-10";
test("prazos civis e evidência desconhecida não geram falsos alertas", () => {
  const action = { status: "em_execucao", dueOn: "2027-01-14" };
  expect(reasonFor(action, today)).toBeNull();
  expect(reasonFor({ ...action, evidence: { execution: [] } }, today)).toBe("sem_evidencia");
  expect(reasonFor({ ...action, evidence: { execution: [{}] } }, today)).toBeNull();
  for (const [dueOn, reason] of [
    ["2027-01-09", "prazo_vencido"],
    [today, "hoje"],
    ["2027-01-13", "proxima"],
    ["2027-02-30", "sem_prazo"],
    [null, "sem_prazo"],
  ] as const)
    expect(reasonFor({ ...action, dueOn }, today)).toBe(reason);
  expect(summarizeAttention([{ ...action, status: "concluida", dueOn: today }], today)).toBeNull();
  expect(summarizeAttention([{ ...action, dueOn: today }], "inválido")).toBeNull();
});

const item = (id: string, status: string, dueOn: string | null, mine = true) => ({
  id,
  status,
  dueOn,
  owner: { isCurrentUser: mine },
  title: "medida " + id,
  evidence: { execution: status === "planejada" ? [{ content: "conteúdo reservado" }] : [] },
});
async function read(items: ReturnType<typeof item>[], environment = "local") {
  const result = await syntheticCycle().load({
    now: () => new Date("2027-01-11T02:59:59Z"),
    environment: () => environment,
    authorize: async () => ({ ok: true, role: "LIDER_EQUIPE", orgId: "org-alfa", userId: "lider" }),
    loadLoop: async () => ({
      ok: true,
      viewerScope: "own_actions",
      plans: [
        { status: "closed", actions: [item("encerrada", "interrompida", null)] },
        { status: "active", actions: [...items, item("terceiro", "interrompida", null, false)] },
      ],
    }),
  });
  if (!result.ok) throw Error("sessão sintética");
  return result;
}
test("alerta agregado idêntico na Central e no mapa, restrito às próprias ações e sem conteúdo de evidência", async () => {
  const items = [
    item("a", "planejada", today),
    item("b", "em_execucao", today),
    item("c", "em_execucao", "2027-01-20"),
  ];
  const data = await read(items);
  expect(data.context.operation?.attention).toEqual({
    breakdown: [
      { reason: "hoje", count: 2 },
      { reason: "sem_evidencia", count: 1 },
    ],
    priority: "hoje",
    count: 2,
    total: 3,
    asOf: today,
  });
  expect(JSON.stringify(data)).not.toMatch(/conteúdo reservado|medida terceiro|medida encerrada/);
  const messages = [];
  for (const node of [
    <NextStepCard context={data.context} />,
    <DashboardCycle role="lideranca" data={data} />,
  ]) {
    const ui = render(node);
    const notice = ui.getByRole("region", { name: "Próximo passo" });
    expect(notice.textContent).toContain("Revisão hoje · 2 medidas");
    expect(notice.querySelectorAll("a")).toHaveLength(1);
    const chart = ui.getByRole("figure");
    expect(chart.textContent).toContain("Suas medidas que pedem atenção · 3");
    expect(Array.from(chart.querySelectorAll("dd"), (n) => n.textContent)).toEqual([
      "2 de 3",
      "1 de 3",
    ]);
    messages.push(notice.textContent);
    ui.unmount();
  }
  expect(messages[0]).toEqual(messages[1]);
  const urgent = await read([...items, item("d", "planejada", "2027-01-09")]);
  expect(urgent.context.operation?.attention?.priority).toBe("prazo_vencido");
  const stopped = await read([...items, item("e", "interrompida", null)]);
  expect(stopped.context.operation?.attention?.priority).toBe("interrompida");
  expect((await read([items[2]])).context.operation?.attention?.priority).toBe("sem_evidencia");
  expect((await read(items, "producao")).context.operation?.attention).toBeUndefined();
  expect((await read([])).context.operation?.attention).toBeUndefined();
});

test("motivos exclusivos preservam prioridade e omitem contagens ambíguas", async () => {
  const items = [
    item("a", "planejada", today),
    item("b", "interrompida", null),
    item("c", "em_execucao", "2027-01-09"),
    item("d", "concluida", null),
  ];
  const data = await read(items);
  expect(data.context.operation?.attention?.breakdown).toEqual([
    { reason: "interrompida", count: 1 },
    { reason: "prazo_vencido", count: 1 },
    { reason: "hoje", count: 1 },
  ]);
  for (const id of ["", " a "])
    expect(
      (await read([...items, item(id, "planejada", today)])).context.operation?.attention,
    ).toBeUndefined();
});

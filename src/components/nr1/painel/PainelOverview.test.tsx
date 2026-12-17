/** @jsxImportSource react */
import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import { loadPainelGroDemo } from "@/lib/nr1/painel-gro.demo";
import type { PainelGroView } from "@/lib/nr1/painel-gro.contract";
import { PAINEL_FORBIDDEN_WORDS } from "@/domain/nr1/painel-copy";
import { kpiDisplay, PainelOverview } from "./PainelOverview";

afterEach(cleanup);

function demoView(): PainelGroView {
  const r = loadPainelGroDemo();
  if (!r.ok) throw new Error(r.error);
  return r.view;
}

async function open(view: PainelGroView) {
  const root = createRootRoute();
  const page = createRoute({ getParentRoute: () => root, path: "/nr1/painel", component: () => <PainelOverview view={view} /> });
  const router = createRouter({ routeTree: root.addChildren([page]), history: createMemoryHistory({ initialEntries: ["/nr1/painel"] }) });
  const ui = within(render(<RouterProvider router={router} />).container);
  await ui.findByRole("heading", { name: "Cuidar. Decidir. Acompanhar." });
  return ui;
}

describe("PainelOverview", () => {
  test("12 blocos na ordem da referência; só 10 e 12 seguem em 'a fazer' com a folha que os libera", async () => {
    const ui = await open(demoView());
    const labels = [
      "Roteiro de decisão do ciclo GRO",
      "Prioridade do dia e salvaguardas ativas",
      "Indicadores do ciclo",
      "Pulso de maturidade",
      "Referência e trilha de auditoria",
      "Jornada do ciclo GRO (7 etapas)",
      "Frentes prioritárias × drivers",
      "Mapa de calor e tendência",
      "Driver prioritário",
      "Alertas",
    ];
    const tops = labels.map((l) => ui.getByLabelText(l));
    for (let i = 1; i < tops.length; i++) expect(tops[i - 1]!.compareDocumentPosition(tops[i]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect([...document.querySelectorAll("[data-pending-block]")].map((e) => e.getAttribute("data-pending-block"))).toEqual(["10", "12"]);
    expect(ui.getByLabelText("Alertas").textContent).toMatch(/Libera com a folha 3\.4 \(G6\)/);
    expect(ui.getByRole("navigation", { name: "Atalhos do ciclo GRO" }).querySelectorAll("a")).toHaveLength(4);
  });

  test("P3: frentes do inventário assinado, driver com versão da matriz e aviso, trilha sem hash inventado", async () => {
    const v = demoView();
    await open(v);
    expect(v.frentes.estado).toBe("ok");
    const frentes = [...document.querySelectorAll("[data-frente]")].map((e) => e.getAttribute("data-frente"));
    expect(frentes.length).toBeGreaterThan(0);
    for (const d of ["burnout", "offensive_behaviors"]) expect(frentes).not.toContain(d);
    const versao = document.querySelector("[data-matrix-version]");
    if (v.driver.estado === "ok") {
      expect(versao?.getAttribute("data-matrix-version")).toBe(v.driver.matrixVersion);
      expect(versao?.textContent).toMatch(/orientativa/);
    }
    for (const a of v.auditoria) expect(a.sha).toBeNull();
  });

  test("P4 · demonstração: 'Criar ação' abre rascunho pela fonte, com salvar desabilitado e motivo", async () => {
    const ui = await open(demoView());
    fireEvent.click(ui.getAllByRole("button", { name: /Criar ação/ })[0]!);
    const dialog = await within(document.body).findByRole("dialog");
    const tiers = [...dialog.querySelectorAll("[data-tier]")].map((e) => e.getAttribute("data-tier"));
    const ordem = ["eliminacao", "organizacao", "administrativa", "monitoramento"];
    expect(tiers.map((t) => ordem.indexOf(t!))).toEqual([...tiers.map((t) => ordem.indexOf(t!))].sort((a, b) => a - b));
    const salvar = within(dialog).getByRole("button", { name: "Salvar no plano" }) as HTMLButtonElement;
    expect(salvar.disabled).toBe(true);
    expect(dialog.textContent).toMatch(/Na demonstração nada é gravado/);
  });

  test("P4 · caminho real: RH grava pela função recebida e vê o resultado", async () => {
    const v: PainelGroView = { ...demoView(), modo: "real", notice: null, podeGravar: true };
    const chamadas: string[] = [];
    const root = createRootRoute();
    const page = createRoute({
      getParentRoute: () => root,
      path: "/nr1/painel",
      component: () => (
        <PainelOverview
          view={v}
          onSaveAction={async (d) => {
            chamadas.push(d);
            return { ok: true, created: 3, total: 3 };
          }}
        />
      ),
    });
    const router = createRouter({ routeTree: root.addChildren([page]), history: createMemoryHistory({ initialEntries: ["/nr1/painel"] }) });
    const ui = within(render(<RouterProvider router={router} />).container);
    fireEvent.click((await ui.findAllByRole("button", { name: /Criar ação/ }))[0]!);
    const dialog = await within(document.body).findByRole("dialog");
    const salvar = within(dialog).getByRole("button", { name: "Salvar no plano" }) as HTMLButtonElement;
    expect(salvar.disabled).toBe(false);
    fireEvent.click(salvar);
    await within(dialog).findByText(/3 medidas gravadas/);
    expect(chamadas).toEqual([v.frentes.estado === "ok" ? v.frentes.itens[0]!.dimensionId : ""]);
  });

  test("leitura executiva: sem 'Resolver agora', sem 'Gerenciar ciclos', sem botão de gravar", async () => {
    const v: PainelGroView = { ...demoView(), modo: "real", notice: null, audience: "executivo", podeGravar: false };
    const ui = await open(v);
    expect(document.querySelector("[data-leitura-executiva]")).not.toBeNull();
    expect(ui.queryByText("Resolver agora")).toBeNull();
    expect(ui.queryByText("Gerenciar ciclos")).toBeNull();
    expect(ui.queryAllByRole("button", { name: /Criar ação/ })).toHaveLength(0);
    fireEvent.click(ui.getAllByRole("button", { name: /Ver rascunho de ação/ })[0]!);
    const dialog = await within(document.body).findByRole("dialog");
    expect(within(dialog).queryByRole("button", { name: "Salvar no plano" })).toBeNull();
    expect(dialog.textContent).toMatch(/Leitura executiva/);
  });

  test("modo demonstração: selo no hero, na prioridade, em cada KPI e na jornada, e aviso de dados sintéticos", async () => {
    const ui = await open(demoView());
    expect(document.querySelectorAll("[data-demo-stamp]").length).toBeGreaterThanOrEqual(1 + 1 + 5 + 1);
    expect(document.querySelector("[data-painel-notice]")?.textContent).toMatch(/dados sintéticos/);
    expect(ui.getByText("Abrir o link de leitura para os trabalhadores")).toBeTruthy();
  });

  test("I1: adesão protegida aparece sem número nenhum", async () => {
    const v = demoView();
    expect(v.kpis.adesao.kind).toBe("protegido");
    await open(v);
    const cell = document.querySelector("[data-kpi=adesao]")!;
    expect(cell.getAttribute("data-tone")).toBe("protegido");
    expect(cell.closest("a")!.textContent).not.toMatch(/\d/);
  });

  test("caminho real: nenhum selo de demonstração; números vêm da visão recebida", async () => {
    const v: PainelGroView = { ...demoView(), modo: "real", notice: null, kpis: { ...demoView().kpis, documentos: { kind: "contagem", value: 7, of: 9 } } };
    await open(v);
    expect(document.querySelectorAll("[data-demo-stamp]")).toHaveLength(0);
    expect(document.querySelector("[data-kpi=documentos]")?.textContent).toBe("7 de 9");
  });

  test("janela 'i' do roteiro abre com as três partes; nenhuma palavra vedada na tela", async () => {
    const ui = await open(demoView());
    fireEvent.click(ui.getAllByRole("button", { name: /Ver orientação/ })[0]!);
    const dialog = await within(document.body).findByRole("dialog");
    for (const h of ["O que significa", "Próxima decisão", "Limite de interpretação"]) expect(within(dialog).getByText(h)).toBeTruthy();
    const text = document.body.textContent!.toLowerCase();
    for (const w of PAINEL_FORBIDDEN_WORDS) expect(text.includes(w)).toBe(false);
  });

  test("kpiDisplay: faixa e percentual formatados; estado sem número", () => {
    expect(kpiDisplay({ kind: "faixa", min: 60, max: 80 }).value).toBe("60–80%");
    expect(kpiDisplay({ kind: "percentual", value: 72 }).value).toBe("72%");
    expect(kpiDisplay({ kind: "estado", estado: "aguardando_rt" }).value).not.toMatch(/\d/);
  });
});

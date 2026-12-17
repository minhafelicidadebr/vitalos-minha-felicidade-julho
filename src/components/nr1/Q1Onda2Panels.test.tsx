/** @jsxImportSource react */
import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { loadOnda1RoleView } from "@/lib/nr1/onda1-role-view.server";
import { operateHazardRegister } from "@/lib/nr1/hazard-register.server";
import { authorizeQ1Access } from "@/lib/nr1/q1-access.server";
import { TOKEN, depsFor, memoryStore, newWorld, type World } from "@/lib/nr1/q1-access.test-support";
import { Q1Onda1Workspace } from "./Q1Onda1Workspace";
import type { HazardSubmit } from "./Q1Onda2Panels";

afterEach(cleanup);

async function viewOf(w: World, who: string) {
  const out = await loadOnda1RoleView({ accessToken: TOKEN, cycle: "2027-T1" }, depsFor(w, who));
  if (!out.ok) throw new Error(out.error);
  return out.view;
}
const submitAs = (w: World, who: string): HazardSubmit => async (c) => {
  const a = await authorizeQ1Access({ accessToken: TOKEN, cycleKey: "2027-T1" }, depsFor(w, who));
  if (!a.ok) return { ok: false, reason: a.category };
  const r = await operateHazardRegister(a, c, memoryStore(w));
  return r.ok ? { ok: true } : { ok: false, reason: r.reason };
};

describe("Onda 2 · visão operacional do RH na tela", () => {
  test("começa pelo ciclo: etapa atual, pendências e prazos; adesão só publicável; nada de triagem", async () => {
    const w = newWorld();
    render(<Q1Onda1Workspace status="ready" view={await viewOf(w, "rh")} />);
    const text = document.body.textContent ?? "";
    const headings = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(headings[0]).toBe("Ciclo do Q1");
    expect(text).toMatch(/Etapa atual: Revisão técnica pelo SST/);
    expect(text).toMatch(/Revisão técnica pelo SST: prazo vencido há 5 dia\(s\)/);
    expect(text).toMatch(/Coleta real do Q1 bloqueada até aceite separado/);
    // Regra N: com supressão no ciclo, nenhum grupo tem leitura e a adesão geral fica indisponível.
    expect(text).toMatch(/Turno fictício A: Não há uma leitura disponível para este recorte/);
    expect(text).toMatch(/Todos os grupos: A adesão geral não está disponível neste ciclo/);
    expect(text).not.toMatch(/\d+% de adesão|grupo protegido/);
    expect(text).toMatch(/Alguns recortes podem não ser exibidos para proteger o anonimato/);
    expect(text).not.toMatch(/Triagem protegida|Inventário psicossocial|Quadro de fatores|Visão do seu papel|Histórico/);
    expect(text).toMatch(/Não vê respostas individuais, contagens por grupo, a triagem protegida, quem relatou/);
  });

  test("sem SST designado: bloqueio aparece primeiro", async () => {
    const w = newWorld();
    w.designations.clear();
    render(<Q1Onda1Workspace status="ready" view={await viewOf(w, "rh")} />);
    const items = screen.getByRole("list", { name: "Pendências" }).querySelectorAll("li");
    expect(items[0]!.textContent).toMatch(/Bloqueia: Designar o SST/);
  });

  test("RH propõe perigo pela tela; dado pessoal é recusado com mensagem clara", async () => {
    const w = newWorld();
    render(<Q1Onda1Workspace status="ready" view={await viewOf(w, "rh")} onHazard={submitAs(w, "rh")} />);
    fireEvent.change(screen.getByLabelText("Nome do perigo"), { target: { value: "Calor na doca" } });
    fireEvent.change(screen.getByLabelText("Descrição da condição de trabalho"), { target: { value: "Relatado por joao@empresa.com na doca." } });
    fireEvent.click(screen.getByLabelText("Turno fictício A"));
    fireEvent.click(screen.getByRole("button", { name: "Enviar proposta" }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toMatch(/Retire nomes, e-mails/));
    fireEvent.change(screen.getByLabelText("Descrição da condição de trabalho"), { target: { value: "A doca passa de 35 graus à tarde no verão." } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar proposta" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toMatch(/Registro atualizado/));
    expect(w.events.size).toBe(1);
  });
});

describe("Onda 2 · revisão do SST designado na tela", () => {
  test("fila mostra origem, papel de quem propôs e histórico; validar exige justificativa", async () => {
    const w = newWorld();
    await submitAs(w, "lider")({
      kind: "propose",
      label: "Calor na doca",
      description: "A doca passa de 35 graus à tarde no verão.",
      possibleConsequence: "",
      groupIds: ["turno_a"],
      origin: "observacao_trabalho",
      evidenceRef: "registro:doca",
    });
    const id = [...w.events.values()][0]![0]!.command.hazardId;
    await submitAs(w, "sst")({ kind: "start_review", hazardId: id });
    render(<Q1Onda1Workspace status="ready" view={await viewOf(w, "sst")} onHazard={submitAs(w, "sst")} />);
    const text = document.body.textContent ?? "";
    expect(text).toMatch(/Em revisão · versão 1 · origem: Observação do trabalho · proposto por: Liderança/);
    fireEvent.click(screen.getByRole("button", { name: "Validar" }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toMatch(/justificativa de 10 a 1500/));
    fireEvent.change(screen.getByLabelText(/Justificativa/), { target: { value: "Confirmado em visita à doca." } });
    fireEvent.click(screen.getByRole("button", { name: "Validar" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toMatch(/Registro atualizado/));
  });

  test("liderança vê os perigos sem autor, sem descrição e sem fila de revisão", async () => {
    const w = newWorld();
    await submitAs(w, "rh")({
      kind: "propose",
      label: "Calor na doca",
      description: "A doca passa de 35 graus à tarde no verão.",
      possibleConsequence: "Fadiga",
      groupIds: ["turno_a", "equipe_c"],
      origin: "observacao_trabalho",
      evidenceRef: null,
    });
    render(<Q1Onda1Workspace status="ready" view={await viewOf(w, "lider")} />);
    const text = document.body.textContent ?? "";
    expect(text).toMatch(/Calor na doca/);
    // Grupos do cadastro (não são leituras): o perigo mostra todos os seus grupos, sem marcar supressão.
    expect(text).toMatch(/Grupos: (Equipe fictícia C, )?Turno fictício A/);
    expect(text).not.toMatch(/grupo protegido|menos de 5/);
    expect(text).not.toMatch(/35 graus|proposto por|Revisão do SST designado|Validar/);
  });
});

describe("rodada de supressão · mensagem genérica constante", () => {
  test("a mesma mensagem aparece com zero ou com vários recortes suprimidos", async () => {
    const { computeCoverage } = await import("@/engine/nr1/coverage-engine");
    const { publishCoverage } = await import("@/engine/nr1/publication-projection");
    const v = await viewOf(newWorld(), "lider");
    const notice = () => [...document.querySelectorAll("[data-anonymity-notice]")].map((n) => n.textContent);
    render(<Q1Onda1Workspace status="ready" view={v} />);
    const withSuppression = notice();
    cleanup();
    const none = publishCoverage(computeCoverage([{ key: "turno_a", responses: 14, headcount: 20 }, { key: "turno_b", responses: 9, headcount: 18 }]));
    render(<Q1Onda1Workspace status="ready" view={{ ...v, coverage: none }} />);
    expect(notice()).toEqual(withSuppression);
    expect(withSuppression[0]).toBe("Alguns recortes podem não ser exibidos para proteger o anonimato. Para aprofundar, use a escuta coletiva.");
  });
});

// DOM: o cartão "Próximo passo" tem no máximo um botão primário; o CTA operacional só
// aparece quando operationalCta devolve valor; senão "Estudar este passo" leva à etapa;
// sem tarefa, o texto explica que não há nada pendente.
import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import type { GuideServerContext, GuideTask } from "@/lib/guide/guide-entry";
import { NextStepCard } from "./NextStepCard";

const ctx = (over: Partial<GuideServerContext> = {}): GuideServerContext => ({
  perspective: "rh",
  roleLabel: "RH",
  availableLenses: ["Q1"],
  activeStage: "Q1",
  tasks: [],
  grantedCapabilities: ["q1.preparacao"],
  environment: "local",
  ...over,
});
const task = (over: Partial<GuideTask> = {}): GuideTask => ({
  lens: "Q2",
  id: "acao-ficticia-1",
  title: "Alinhamento na troca de turno (fictício)",
  status: "planejada",
  dueOn: null,
  capability: "q2.leitura_plano",
  recipient: "RH",
  ...over,
});
const primaries = (c: HTMLElement) => c.querySelectorAll("[data-primary='true']");

describe("NextStepCard", () => {
  test("etapa ativa com fluxo verificado e capacidade concedida: CTA operacional e 'nada pendente'", () => {
    const { container } = render(<NextStepCard context={ctx()} />);
    expect(screen.getByRole("heading", { name: "Nada pendente para você agora" })).toBeDefined();
    expect(primaries(container).length).toBe(1);
    const link = screen.getByRole("link", { name: "Abrir a preparação do Q1" });
    expect(link.getAttribute("href")).toBe("/ivo-integral/preparar-q1");
  });

  test("mesmo cenário em produção: sem CTA operacional, 'Estudar este passo' leva à etapa", () => {
    const { container } = render(<NextStepCard context={ctx({ environment: "producao" })} />);
    expect(primaries(container).length).toBe(1);
    expect(screen.queryByRole("link", { name: "Abrir a preparação do Q1" })).toBeNull();
    expect(screen.getByRole("link", { name: "Estudar este passo" }).getAttribute("href")).toBe("/ivo-integral/guia?etapa=Q1&perfil=rh");
    expect(screen.getByText(/Nada pendente|não tem tarefa em aberto/, { selector: "h2" })).toBeDefined();
  });

  test("capacidade NÃO concedida pelo servidor: nenhum CTA operacional, mesmo verificado no ambiente", () => {
    const { container } = render(<NextStepCard context={ctx({ grantedCapabilities: [] })} />);
    expect(primaries(container).length).toBe(1);
    expect(screen.getByRole("link", { name: "Estudar este passo" })).toBeDefined();
  });

  test("tarefa única com capacidade concedida: título da tarefa e CTA operacional", () => {
    const { container } = render(
      <NextStepCard context={ctx({ availableLenses: ["Q2"], activeStage: "Q2", tasks: [task()], grantedCapabilities: ["q2.leitura_plano"] })} />,
    );
    expect(screen.getByRole("heading", { name: "Alinhamento na troca de turno (fictício)" })).toBeDefined();
    expect(primaries(container).length).toBe(1);
    expect(screen.getByRole("link", { name: "Abrir o plano de ação" }).getAttribute("href")).toBe("/ivo-integral/acoes");
  });

  test("tarefa sem CTA possível (demonstrativo): 'Estudar este passo' com o aviso de liberação", () => {
    const { container } = render(<NextStepCard context={ctx({ tasks: [task({ lens: "Q3", capability: "q3.vitalidade_001" })] })} />);
    expect(primaries(container).length).toBe(1);
    expect(screen.getByRole("link", { name: "Estudar este passo" }).getAttribute("href")).toBe("/ivo-integral/guia?etapa=Q3&perfil=rh");
    expect(screen.getByText(/ainda está em liberação/)).toBeDefined();
  });

  test("várias tarefas sem prioridade: nenhum primário, opções como links secundários", () => {
    const { container } = render(
      <NextStepCard context={ctx({ tasks: [task({ id: "a" }), task({ id: "b", title: "Outra ação (fictícia)" })] })} />,
    );
    expect(primaries(container).length).toBe(0);
    const list = screen.getByRole("list", { name: "Etapas e tarefas para abrir" });
    expect(list.querySelectorAll("a").length).toBe(3);
  });

  test("sem etapa ativa nem tarefa: explica que não há nada pendente, sem primário", () => {
    const { container } = render(<NextStepCard context={ctx({ activeStage: null, grantedCapabilities: [] })} />);
    expect(screen.getByRole("heading", { name: "Nada pendente para você agora" })).toBeDefined();
    expect(screen.getByText(/Não há etapa ativa/)).toBeDefined();
    expect(primaries(container).length).toBe(0);
  });

  test("sem contexto: nada pendente e nenhum botão", () => {
    const { container } = render(<NextStepCard context={null} />);
    expect(screen.getByRole("heading", { name: "Nada pendente para você agora" })).toBeDefined();
    expect(container.querySelectorAll("a").length).toBe(0);
  });
});

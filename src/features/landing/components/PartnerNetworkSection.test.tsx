import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { PartnerNetworkSection } from "./PartnerNetworkSection";

import { PartnerNetworkWorkspace } from "./PartnerNetworkWorkspace";
import { educationalReference, advance, submit, context } from "./network-requests";

afterEach(cleanup);
function role(value: string) {
  fireEvent.change(screen.getByLabelText("Simular papel"), { target: { value } });
}
test("entrada pública única, sem catálogo, com campos PF e PJ", () => {
  render(<PartnerNetworkSection />);
  expect(screen.queryByRole("searchbox")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Quero ser parceiro" }));
  expect(screen.getByLabelText("Nome profissional")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Perfil"), { target: { value: "PJ" } });
  expect(screen.getByLabelText("Representante da empresa")).toBeTruthy();
  expect(screen.queryByLabelText("Nome profissional")).toBeNull();
});
test("reforço exige gestão e capacidade, preserva histórico e bloqueia oferta suspensa", () => {
  const data = {
    origin: "Gestão IFT" as const,
    scope: "Oficina",
    offers: ["kit"],
    share: false,
    capacity: "Esgotada",
    availability: "Março",
    owner: "IFT",
  };
  expect(submit([], "Cliente", data)).toEqual([]);
  expect(submit([], "Gestão IFT", { ...data, owner: "" })).toEqual([]);
  const queue = submit([], "Gestão IFT", data);
  expect(queue.length).toBe(1);
  expect(submit(queue, "Gestão IFT", data)).toBe(queue);
  expect(advance(queue[0], "Cliente", ["kit"], true)).toBe(queue[0]);
  const waiting = advance(queue[0], "Gestão IFT", ["kit"], false);
  expect(waiting.history.at(-1)).toContain("Sem cobertura");
  expect(advance(waiting, "Gestão IFT", [], true)).toBe(waiting);
  expect(advance(waiting, "Gestão IFT", ["kit"], true).history.length).toBe(3);
  expect(context("Transformar").source).toContain("2.0");
});
test("equipe própria pede complemento com compartilhamento restrito", () => {
  render(<PartnerNetworkWorkspace />);
  fireEvent.click(screen.getByRole("radio", { name: /própria equipe/ }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Preparação técnica do Q1" }));
  fireEvent.click(screen.getByText("Montar minuta de ensaio"));
  fireEvent.click(screen.getByRole("button", { name: "Solicitar apoio à VitalOS" }));
  fireEvent.click(screen.getByText("Registrar pedido fictício"));
  const history = screen.getByRole("region", { name: "Histórico de pedidos" });
  expect(history.textContent).toContain("Preparação técnica do Q1");
  expect(history.textContent).toContain("Restrito à gestão");
  role("Parceiro");
  expect(history.textContent).toBe("");
});

test("a empresa combina as quatro frentes e leva diferentes ofertas à minuta", () => {
  render(<PartnerNetworkWorkspace />);
  fireEvent.click(screen.getByRole("radio", { name: /co-atuação/ }));
  for (const front of ["Educar", "Transformar", "Evoluir"]) {
    fireEvent.click(screen.getByRole("checkbox", { name: front }));
  }
  for (const title of [
    "Preparação técnica do Q1",
    "Oficina de escuta para lideranças",
    "Redesenho de fluxos e prioridades",
    "Revisão da execução com a equipe",
  ]) {
    fireEvent.click(screen.getByRole("checkbox", { name: title }));
  }
  fireEvent.click(screen.getByRole("button", { name: "Ver exemplo de Evoluir" }));
  expect(screen.getByText(/revisar com a equipe se a nova distribuição/)).toBeTruthy();
  (
    screen
      .getByText(/revisar com a equipe se a nova distribuição/)
      .closest("dialog") as HTMLDialogElement
  ).close();
  fireEvent.click(screen.getByRole("button", { name: "Como funciona a contratação?" }));
  expect(screen.getByText(/O especialista e sua equipe dividem as tarefas/)).toBeTruthy();
  (
    screen
      .getByText(/O especialista e sua equipe dividem as tarefas/)
      .closest("dialog") as HTMLDialogElement
  ).close();
  fireEvent.change(screen.getByRole("combobox", { name: /Como o IFT participa em Evoluir/ }), {
    target: { value: "Coexecução" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Montar minuta de ensaio" }));
  const draft = within(
    screen.getByRole("region", { name: "Minuta fictícia para conversar sobre o escopo" }),
  );
  expect(draft.getAllByRole("listitem")).toHaveLength(4);
  expect(draft.getByText("Redesenho de fluxos e prioridades")).toBeTruthy();
  expect(draft.getByText(/Coexecução/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Solicitar apoio à VitalOS" }));
  fireEvent.click(screen.getByLabelText(/Autorizo compartilhar/));
  fireEvent.click(screen.getByText("Registrar pedido fictício"));
  expect(screen.getByText(/Compartilhamento autorizado/)).toBeTruthy();
  role("Gestão IFT");
  fireEvent.click(screen.getByText("Confirmar próxima etapa"));
  expect(screen.getByText(/Recebido → Escopo esclarecido/)).toBeTruthy();
});

test("uma oferta PJ com credencial exigida só entra no catálogo após aprovação e publicação", () => {
  render(<PartnerNetworkWorkspace />);
  const catalog = within(screen.getByRole("region", { name: "Explore serviços e entregáveis" }));
  fireEvent.change(catalog.getByRole("searchbox"), {
    target: { value: "diagnostico comunitario" },
  });
  role("Parceiro");
  const application = within(document.getElementById("rede-candidatura")!);
  fireEvent.change(application.getByLabelText("Modalidade de parceria"), {
    target: { value: "PJ" },
  });
  for (const [label, value] of [
    ["Nome fantasia fictício", "Consultoria Alfa"],
    ["Serviço oferecido", "Diagnóstico comunitário"],
    ["Área ou especialidade", "Organização do trabalho"],
    ["O que a empresa recebe?", "Roteiro de observação e oficina de revisão."],
  ]) {
    fireEvent.change(application.getByLabelText(label), { target: { value } });
  }
  fireEvent.click(application.getByLabelText("Simular exigência de credencial para esta oferta"));
  fireEvent.click(application.getByRole("button", { name: "Revisar prévia pública" }));
  fireEvent.click(application.getByRole("button", { name: "Enviar oferta fictícia à curadoria" }));
  role("Gestão IFT");
  fireEvent.click(application.getByRole("button", { name: "Solicitar ajustes" }));
  role("Parceiro");
  expect((application.getByLabelText("Serviço oferecido") as HTMLInputElement).value).toBe(
    "Diagnóstico comunitário",
  );
  fireEvent.click(application.getByRole("button", { name: "Revisar prévia pública" }));
  fireEvent.click(application.getByRole("button", { name: "Enviar oferta fictícia à curadoria" }));
  role("Gestão IFT");
  expect(
    (application.getByRole("button", { name: "Aprovar oferta" }) as HTMLButtonElement).disabled,
  ).toBe(true);
  expect(
    within(screen.getByRole("region", { name: "Explore serviços e entregáveis" })).queryByText(
      "Diagnóstico comunitário",
    ),
  ).toBeNull();
  fireEvent.change(application.getByLabelText(/Pessoa habilitada/), {
    target: { value: "Profissional A" },
  });
  fireEvent.click(application.getByLabelText("Simular credencial válida e compatível"));
  fireEvent.click(application.getByRole("button", { name: "Aprovar oferta" }));
  expect(
    within(screen.getByRole("region", { name: "Explore serviços e entregáveis" })).queryByText(
      "Diagnóstico comunitário",
    ),
  ).toBeNull();
  fireEvent.click(application.getByRole("button", { name: "Publicar no catálogo do ensaio" }));
  expect(
    screen.getByRole("region", { name: "Explore serviços e entregáveis" }).textContent,
  ).toContain("Diagnóstico comunitário");
  fireEvent.click(application.getByRole("button", { name: "Suspender oferta" }));
  expect(
    within(screen.getByRole("region", { name: "Explore serviços e entregáveis" })).queryByText(
      "Diagnóstico comunitário",
    ),
  ).toBeNull();
});

test("a explicação recupera apenas o passaporte elegível e mantém a alternativa sem evidência", () => {
  expect(educationalReference("design")?.id).toBe("CLAIM-MGT-005-PASSPORT-001");
  expect(educationalReference("kit")).toBeNull();
});
test("o IFT acompanha um pedido próprio sem expor o reforço ao cliente", () => {
  render(<PartnerNetworkWorkspace />);
  role("Gestão IFT");
  fireEvent.click(screen.getByRole("button", { name: "Pedir reforço do IFT" }));
  for (const [label, value] of [
    ["Escopo e motivo do reforço", "Recife"],
    ["Capacidade interna", "Esgotada"],
    ["Responsável do IFT", "Coordenação"],
    ["Disponibilidade necessária", "Março"],
  ]) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  fireEvent.click(screen.getByText("Registrar pedido fictício"));
  expect(screen.getByText("Recife")).toBeTruthy();
  role("Cliente");
  expect(screen.queryByText("Recife")).toBeNull();
});

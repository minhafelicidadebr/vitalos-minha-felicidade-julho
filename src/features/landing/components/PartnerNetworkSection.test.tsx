import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { PartnerNetworkSection } from "./PartnerNetworkSection";

afterEach(cleanup);

test("a prévia distingue formação de apoio técnico e exige as duas pontas para conferir", () => {
  render(<PartnerNetworkSection />);
  screen.getByText("Experimentar uma indicação fictícia").closest("details")!.open = true;
  const review = screen.getByRole("button", { name: "Conferir escopo" }) as HTMLButtonElement;
  expect(review.disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Simular pedido" }));
  expect(review.disabled).toBe(true);
  const track = screen.getByRole("combobox", { name: "Área de atuação fictícia" });
  const apply = screen.getByRole("button", { name: "Simular candidatura" });
  fireEvent.change(track, { target: { value: "development" } });
  fireEvent.click(apply);
  fireEvent.click(review);
  expect(screen.getByText(/A Alfa ainda precisa de apoio/)).toBeTruthy();
  fireEvent.change(track, { target: { value: "sst" } });
  fireEvent.click(apply);
  expect(screen.queryByText(/A Alfa ainda precisa de apoio/)).toBeNull();
  fireEvent.click(review);
  expect(screen.getByText(/Escopo compatível/)).toBeTruthy();
});

test("a empresa combina as quatro frentes e leva diferentes ofertas à minuta", () => {
  render(<PartnerNetworkSection />);
  fireEvent.click(screen.getByRole("radio", { name: /Implantação assistida/ }));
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
  fireEvent.change(screen.getByRole("combobox", { name: /Como o parceiro participa em Evoluir/ }), {
    target: { value: "Coexecução" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Montar minuta de ensaio" }));
  const draft = within(
    screen.getByRole("region", { name: "Minuta fictícia para conversar sobre o escopo" }),
  );
  expect(draft.getAllByRole("listitem")).toHaveLength(4);
  expect(draft.getByText("Redesenho de fluxos e prioridades")).toBeTruthy();
  expect(draft.getByText(/Coexecução/)).toBeTruthy();
});

test("uma oferta PJ com credencial exigida só entra no catálogo após aprovação e publicação", () => {
  render(<PartnerNetworkSection />);
  const catalog = within(screen.getByRole("region", { name: "Explore serviços e entregáveis" }));
  fireEvent.change(catalog.getByRole("searchbox"), {
    target: { value: "diagnostico comunitario" },
  });
  const application = within(
    screen.getByRole("region", { name: "Experimente cadastrar sua primeira oferta" }),
  );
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
  fireEvent.click(application.getByRole("button", { name: "Solicitar ajustes" }));
  expect((application.getByLabelText("Serviço oferecido") as HTMLInputElement).value).toBe(
    "Diagnóstico comunitário",
  );
  fireEvent.click(application.getByRole("button", { name: "Revisar prévia pública" }));
  fireEvent.click(application.getByRole("button", { name: "Enviar oferta fictícia à curadoria" }));
  expect(
    (application.getByRole("button", { name: "Aprovar oferta" }) as HTMLButtonElement).disabled,
  ).toBe(true);
  expect(catalog.queryByText("Diagnóstico comunitário")).toBeNull();
  fireEvent.click(application.getByLabelText("Simular credencial válida e compatível"));
  fireEvent.click(application.getByRole("button", { name: "Aprovar oferta" }));
  expect(catalog.queryByText("Diagnóstico comunitário")).toBeNull();
  fireEvent.click(application.getByRole("button", { name: "Publicar no catálogo do ensaio" }));
  expect(catalog.getByText("Diagnóstico comunitário")).toBeTruthy();
  fireEvent.click(application.getByRole("button", { name: "Suspender oferta" }));
  expect(catalog.queryByText("Diagnóstico comunitário")).toBeNull();
});

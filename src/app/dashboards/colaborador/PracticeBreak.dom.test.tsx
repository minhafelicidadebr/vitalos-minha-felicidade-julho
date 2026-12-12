import { test, expect } from "bun:test";
import { render, fireEvent } from "@testing-library/react";
import { PracticeBreak } from "./PracticeBreak";
test("a prática geral explica as alternativas, transfere e reinicia", () => {
  const view = render(<PracticeBreak />);
  const click = (text: RegExp) => fireEvent.click(view.getByText(text));
  expect(view.getByText(/Aplicar em outro/).hasAttribute("disabled")).toBe(true);
  click(/Responder mensagens/);
  expect(view.getByText(/Vale reconsiderar/)).toBeTruthy();
  click(/Incluir uma pausa/);
  click(/Aplicar em outro/);
  expect(view.getByText(/Levar para/).hasAttribute("disabled")).toBe(true);
  click(/Combinar um revezamento/);
  expect(view.getByText(/Boa escolha/)).toBeTruthy();
  click(/Levar para/);
  click(/Praticar novamente/);
  expect(view.getByText(/Aplicar em outro/).hasAttribute("disabled")).toBe(true);
});

test("mudar de tema reinicia a decisão e mantém a origem explícita", () => {
  const view = render(<PracticeBreak />);
  fireEvent.click(view.getByText(/Incluir uma pausa/));
  for (const theme of ["Escuta", "Reconhecimento", "Pausas"]) {
    fireEvent.click(view.getByRole("button", { name: theme }));
    expect(view.getByText(/Aplicar em outro/).hasAttribute("disabled")).toBe(true);
    expect(view.getByText(/independente de pesquisas/)).toBeTruthy();
    expect(view.queryByText(/Boa escolha/)).toBeNull();
  }
});

test("prioridades passa do conflito de prazos à passagem de turno", () => {
  const ui = render(<PracticeBreak />);
  const click = (name: RegExp) => fireEvent.click(ui.getByRole("button", { name }));
  click(/Prioridades/);
  click(/Explicar o tempo/);
  click(/Aplicar em outro/);
  click(/Combinar quem retoma/);
  click(/Levar para/);
  expect(ui.getByText(/qual entrega pode esperar/)).toBeTruthy();
  expect(ui.container.querySelector("a")).toBeNull();
});

test("progresso local exige aplicação e repetir um tema não duplica a conquista", () => {
  const ui = render(<PracticeBreak />);
  const click = (name: RegExp) => fireEvent.click(ui.getByRole("button", { name }));
  click(/Responder mensagens/);
  expect(ui.getByRole("button", { name: /Aplicar em outro/ }).hasAttribute("disabled")).toBe(true);
  for (let i = 0; i < 2; i++) {
    click(/Incluir uma pausa/);
    click(/Aplicar em outro/);
    click(/Combinar um revezamento/);
    click(/Levar para/);
    expect(ui.getByRole("status").textContent).toContain("1 de");
    click(/Praticar novamente/);
  }
  ui.unmount();
  expect(render(<PracticeBreak />).getByRole("status").textContent).toContain("0 de");
});

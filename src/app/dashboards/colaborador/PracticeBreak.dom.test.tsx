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

/** @jsxImportSource react */
import { afterEach, test, expect } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { LearningMoment } from "./LearningMoment";

afterEach(cleanup);
test("sem pesquisa, alterna ideia, prática e ensaio privado sem enviar ou guardar", () => {
  const ui = render(<LearningMoment />);
  const click = (name: RegExp) => fireEvent.click(ui.getByRole("button", { name }));
  const first = ui.getByRole("heading", { level: 3 }).textContent;
  click(/Outra ideia/);
  expect(ui.getByRole("heading", { level: 3 }).textContent).not.toBe(first);
  click(/2 min/);
  expect(ui.getByRole("group", { name: "Escolha um tema" })).toBeTruthy();
  click(/5 min/);
  expect(ui.getByText(/Uma colega reorganizou/)).toBeTruthy();
  fireEvent.click(ui.getByText(/Ensaiar um Kudo/));
  click(/Escuta/);
  expect(ui.getByText(/ouvir minha ideia/)).toBeTruthy();
  expect(ui.queryByRole("textbox")).toBeNull();
  expect(ui.queryByRole("button", { name: /enviar/i })).toBeNull();
  ui.rerender(<LearningMoment key="outra-sessao" />);
  expect(ui.queryByText(/ouvir minha ideia/)).toBeNull();
  expect(ui.getByRole("heading", { level: 3 }).textContent).toBe(first);
});

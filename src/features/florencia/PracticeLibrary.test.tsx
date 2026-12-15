/** @jsxImportSource react */
import { afterEach, test, expect } from "bun:test";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { PracticeLibrary } from "./PracticeLibrary";
import { practices } from "./practices";
afterEach(cleanup);
test("escolha livre sem leitura, sem transportar feedback entre competências", () => {
  const ui = render(<PracticeLibrary />);
  fireEvent.click(ui.getByText(/Praticar com a FlorêncIA/));
  const select = ui.getByRole("combobox");
  expect(ui.queryByRole("status")).toBeNull();
  const scenarios = new Set<string>();
  for (const [id, item] of Object.entries(practices)) {
    fireEvent.change(select, { target: { value: id } });
    expect(ui.getByRole("status").textContent).toBe("");
    for (const step of [item, item.transfer]) {
      scenarios.add(step.scenario);
      expect(ui.getByText(step.scenario)).toBeTruthy();
      fireEvent.click(ui.getByText(step.options[step.correct][0]));
      expect(ui.getByRole("status").textContent).toContain(step.options[step.correct][1]);
      if (step === item) fireEvent.click(ui.getByText("Aplicar em outro caso"));
    }
  }
  expect(scenarios.size).toBe(12);
});

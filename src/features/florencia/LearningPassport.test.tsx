/** @jsxImportSource react */
import { test, expect, afterEach } from "bun:test";
import { render, fireEvent, cleanup } from "@testing-library/react";
import { LearningPassport } from "./LearningPassport";
import { themes } from "./discoveries";
import { recognition as labels } from "@/domain/cine-lessons";
afterEach(cleanup);
const ids = themes.flatMap((t) => t.items.map((i) => i.id));
const view = (done: string[]) => <LearningPassport done={done} onChoose={() => {}} />;
test("selos e declaração refletem apenas práticas distintas e acompanham a retirada", () => {
  const ui = render(view([]));
  expect(ui.queryByText(labels.statement)).toBeNull();
  ui.rerender(view([ids[0], ids[0], ids[1]]));
  expect(ui.queryByText(labels.badge)).toBeNull();
  expect(ui.getAllByRole("listitem", { hidden: true })).toHaveLength(2);
  ui.rerender(view(ids));
  expect(ui.getAllByText(labels.badge)).toHaveLength(3);
  expect(ui.queryByText("Girar roleta")).toBeNull();
  ui.rerender(view(ids.slice(1)));
  expect(ui.getAllByText(labels.badge)).toHaveLength(2);
  for (const mode of labels.modes) {
    fireEvent.click(ui.getByText("Girar roleta"));
    expect(ui.getByText(mode + " · Escuta")).toBeTruthy();
    expect(ui.getAllByRole("listitem", { hidden: true })).toHaveLength(8);
  }
  ui.rerender(view([]));
  expect(ui.queryByText(labels.statement)).toBeNull();
});

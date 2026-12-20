/** @jsxImportSource react */
import { afterEach, expect, test } from "bun:test";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { episodes, tv, tvEnabled } from "@/domain/wellbeing-tv";
import { WellbeingTv } from "./WellbeingTv";
import { lessonBySlug } from "./cine-activities";
afterEach(cleanup);
test("TV limita a seleção à demonstração empresarial", () => {
  expect(tvEnabled("enterprise", "demo")).toBe(true);
  for (const source of ["pending", "institutional", "authenticated", ""])
    expect(tvEnabled("enterprise", source)).toBe(false);
  expect(tvEnabled("school", "demo")).toBe(false);
});
test("links dos dois episódios TED oferecem laboratório sem abrir o player", () => {
  const ui = render(<WellbeingTv id="flow" />);
  for (const ep of episodes) {
    if (!("slug" in ep)) continue;
    ui.rerender(<WellbeingTv id={ep.id} />);
    expect(ui.getByText(tv.play)).toBeTruthy();
    expect(ui.container.querySelector("iframe")).toBeNull();
    expect(ui.container.querySelector("h3")?.textContent).toBe(lessonBySlug.get(ep.slug)!.title);
  }
});
test("resposta e devolutiva ficam no episódio escolhido e links inválidos não abrem outro episódio", () => {
  const ui = render(<WellbeingTv id="retorno" />);
  fireEvent.click(ui.getByText(episodes[3].choices[0][0]));
  expect(ui.getByText(episodes[3].choices[0][1])).toBeTruthy();
  ui.rerender(<WellbeingTv id="encaminhamento" />);
  expect(ui.queryByText(tv.practice)).toBeNull();
  fireEvent.click(ui.getByText(episodes[2].choices[1][0]));
  expect(ui.getByText(episodes[2].practice)).toBeTruthy();
  ui.rerender(<WellbeingTv id="inexistente" />);
  expect(ui.getByText(tv.missing)).toBeTruthy();
  expect(ui.queryByRole("button")).toBeNull();
});

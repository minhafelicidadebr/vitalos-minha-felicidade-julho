/** @jsxImportSource react */
import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { DemoAgirDraft } from "./LabRecommendation";
import { AcademyLearningCases } from "./Q2LearningCase";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const saved = (dueAt: string) =>
  JSON.stringify({
    dueAt,
    schedule: { repetition: 1, easiness: 2.5, intervalDays: 1, lapses: 0 },
  });

test("o filtro oferece os três drivers com prática guiada", () => {
  render(<AcademyLearningCases showDriverCatalog />);
  fireEvent.click(screen.getByRole("checkbox", { name: "Mostrar só drivers com prática guiada" }));
  expect(screen.getByText("3 de 18 drivers")).toBeTruthy();
  expect(screen.getAllByText(/Praticar no caso fictício Q[12]/)).toHaveLength(3);
  fireEvent.change(screen.getByLabelText("Buscar driver"), { target: { value: "remuneracao" } });
  expect(screen.getByText(/Nenhum driver corresponde aos filtros/)).toBeTruthy();
});

test("o atalho aparece só com revisão disponível e filtra os cartões", () => {
  const key = "vitalos:academia:q2:review:v2:lideranca";
  localStorage.setItem(key, saved("2090-01-01T12:00:00Z"));
  const first = render(<AcademyLearningCases showDriverCatalog />);
  expect(screen.queryByRole("link", { name: "Ver revisões disponíveis" })).toBeNull();
  first.unmount();

  const due = saved("2020-01-01T12:00:00Z");
  localStorage.setItem(key, due);
  render(<AcademyLearningCases showDriverCatalog />);
  expect(screen.getByText("Uma revisão está disponível")).toBeTruthy();
  const link = screen.getByRole("link", { name: "Ver revisões disponíveis" });
  const section = screen.getByRole("region", { name: "Minhas revisões" });
  expect(link.getAttribute("href")).toBe("#" + section.id);
  fireEvent.click(link);
  expect((screen.getByLabelText("Mostrar cartões") as HTMLSelectElement).value).toBe("due");
  expect(within(section).getByRole("button", { name: /Q2 · .*Liderança/ })).toBeTruthy();
  expect(localStorage.getItem(key)).toBe(due);
});

test("a proposta explica como acompanhar sem tratar a prática como resultado", () => {
  render(<DemoAgirDraft lens="q2" review="Na próxima reunião" onBack={() => {}} />);
  const details = screen.getByText("Como acompanhar a proposta?").closest("details")!;
  expect(details.open).toBe(false);
  for (const term of ["Prática concluída", "Proposta revisada", "Resultado observado"])
    expect(within(details).getByText(term)).toBeTruthy();
});

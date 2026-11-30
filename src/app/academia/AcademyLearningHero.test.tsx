/** @jsxImportSource react */
import { afterEach, expect, test } from "bun:test";
import { cleanup, render, screen } from "@testing-library/react";
import { AcademyLearningHero } from "./DecisionLabIntro";

afterEach(cleanup);

const cases = [
  ["q1", "Entender a pressão antes de agir"],
  ["q2", "Fechar o ciclo da escuta"],
  ["q3", "Coordenar relações no trabalho"],
  ["q4", "Experimentar forças no cotidiano"],
  ["q5", "Preparar o próximo ciclo"],
] as const;

test.each(cases)("a capa da %s mantém imagem, contexto e explicação", (lens, title) => {
  const { container } = render(<AcademyLearningHero lens={lens} role="rh" />);
  expect(screen.getByRole("heading", { name: title })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Por que isso importa?" })).toBeTruthy();
  expect(screen.getByText(/Cenário fictício · prática guiada/)).toBeTruthy();
  expect(container.querySelector("img")?.getAttribute("src")).toContain(`academia-lab-${lens}`);
});

import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Q4CuriosityPractice } from "./Q4CuriosityPractice";

afterEach(cleanup);

test("ensina a escolher uma pergunta, propõe aplicação e permite recomeçar", () => {
  render(<Q4CuriosityPractice />);
  const submit = screen.getByRole<HTMLButtonElement>("button", { name: "Ver feedback" });
  expect(submit.disabled).toBe(true);
  const first = screen.getByRole<HTMLInputElement>("radio", { name: /Já está tudo resolvido/ });
  fireEvent.click(first);
  fireEvent.click(submit);
  expect(screen.getByRole("status").textContent).toContain("sim ou não");
  expect(screen.queryByRole("heading", { name: "Experimente no próximo turno" })).toBeNull();

  fireEvent.click(screen.getByRole("radio", { name: /O que precisamos saber/ }));
  expect(screen.getByRole("status").textContent).toBe("");
  fireEvent.click(submit);
  expect(screen.getByRole("status").textContent).toContain("Reserve tempo para ouvir");
  const practice = screen.getByRole("region", { name: "Experimente no próximo turno" });
  expect(practice.textContent).toContain("Que apoio da equipe ou da liderança faria diferença?");
  const example = screen.getByText("Ver exemplo de acordo da equipe").closest("details");
  expect(example?.open).toBe(false);
  expect(example?.textContent).toContain("Contagem agregada, sem nomes");
  expect(example?.textContent).toContain("No primeiro encontro após a quinta passagem");

  fireEvent.click(screen.getByRole("button", { name: "Recomeçar prática" }));
  expect(first.checked).toBe(false);
  expect(document.activeElement).toBe(first);
  expect(submit.disabled).toBe(true);
  expect(screen.queryByRole("region", { name: "Experimente no próximo turno" })).toBeNull();
  expect(screen.queryByText("Ver exemplo de acordo da equipe")).toBeNull();
});

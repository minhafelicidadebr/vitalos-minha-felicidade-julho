import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Q4HandoverSimulation } from "./Q4HandoverSimulation";

afterEach(cleanup);

test("zero no indicador de resultado é observado e não substitui uma linha de base ausente", () => {
  render(<Q4HandoverSimulation />);
  fireEvent.click(screen.getByRole("button", { name: "Simular registro de 4 de 5 passagens" }));
  fireEvent.click(screen.getByRole("button", { name: "Manter acordo" }));
  fireEvent.click(screen.getByRole("button", { name: "Registrar 0 passagens com pendência" }));
  expect(screen.getByText(/No segundo ensaio, 0 de 5 passagens/)).toBeDefined();
  expect(screen.getByText(/Repita a observação nas próximas cinco passagens/)).toBeDefined();
  expect(screen.getByText(/De 4 de 5 para 5 de 5 passagens/)).toBeDefined();
  expect(screen.getByText(/O primeiro ensaio não registrou esse resultado/)).toBeDefined();
  expect(screen.queryByRole("button", { name: "Registrar 2 passagens com pendência" })).toBeNull();
});

test("segundo ensaio exige uma decisão e compara somente o indicador com referência anterior", () => {
  render(<Q4HandoverSimulation />);
  const followUp = "Registrar 2 passagens com pendência";
  expect(screen.queryByRole("button", { name: followUp })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Simular registro de 4 de 5 passagens" }));
  expect(screen.queryByRole("button", { name: followUp })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Ajustar acordo" }));
  expect(screen.getByText(/Combine com a equipe outro momento/)).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: followUp }));
  expect(screen.getByText("De 4 de 5 para 5 de 5 passagens com tempo reservado.")).toBeDefined();
  expect(screen.getByText(/O primeiro ensaio não registrou esse resultado/)).toBeDefined();
  expect(screen.getByRole("heading", { name: "Síntese para revisão do RH" })).toBeDefined();
  expect(screen.queryByRole("heading", { name: "Devolutiva coletiva do ensaio" })).toBeNull();
  expect(screen.getByText(/O RH decidiu ajustar o momento/)).toBeDefined();
  expect(screen.getByText(/Pergunte à equipe em que momento ficou difícil/)).toBeDefined();
  expect(screen.getByText(/Dados fictícios · Prática/).textContent).toContain("Evidência 0.1.0");
  expect(screen.queryByRole("button", { name: followUp })).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Segundo ensaio · Acompanhamento" }));
  fireEvent.click(screen.getByRole("button", { name: "Simular liberação para a equipe" }));
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Devolutiva coletiva do ensaio" }));
  expect(screen.getByText(/A equipe vai testar outro horário/)).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: "Reiniciar simulação" }));
  expect(screen.queryByText("Resultado observado")).toBeNull();
  expect(screen.queryByRole("heading", { name: "Devolutiva coletiva do ensaio" })).toBeNull();
});

test("zero passagens gera uma pergunta de revisão e o reinício limpa a evidência", () => {
  render(<Q4HandoverSimulation />);
  fireEvent.click(screen.getByRole("button", { name: "Simular registro de 0 de 5 passagens" }));
  expect(screen.getByRole("status").textContent).toContain("Em 0 de 5 passagens");
  expect(screen.getByText("O que impediu reservar tempo nas cinco passagens?")).toBeDefined();
  expect(screen.getByText(/Esse resultado ainda não foi medido/)).toBeDefined();
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Ajustar acordo" }).disabled).toBe(false);
  fireEvent.click(screen.getByRole("button", { name: "Reiniciar simulação" }));
  expect(screen.queryByText(/Esse resultado ainda não foi medido/)).toBeNull();
});

test("RH revisa somente após a evidência e o reinício limpa a decisão", () => {
  render(<Q4HandoverSimulation />);
  const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
  const record = button("Simular registro de 4 de 5 passagens");
  const adjust = button("Ajustar acordo");
  expect(adjust.disabled).toBe(true);
  fireEvent.click(record);
  expect(record.disabled).toBe(true);
  expect(adjust.disabled).toBe(false);
  expect(document.activeElement).toBe(screen.getByRole("status"));
  fireEvent.click(adjust);
  expect(screen.getByRole("status").textContent).toContain("ajustar o momento");
  expect(button("Manter acordo").disabled).toBe(true);
  fireEvent.click(button("Reiniciar simulação"));
  expect(screen.getByRole("status").textContent).toBe("Aguardando a evidência coletiva simulada.");
  expect(record.disabled).toBe(false);
  expect(adjust.disabled).toBe(true);
  expect(document.activeElement).toBe(record);
  fireEvent.click(record);
  fireEvent.click(button("Manter acordo"));
  expect(screen.getByRole("status").textContent).toContain("manter o acordo");
  expect(document.activeElement).toBe(screen.getByRole("status"));
});

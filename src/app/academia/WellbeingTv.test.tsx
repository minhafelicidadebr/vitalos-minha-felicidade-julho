import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { WellbeingTv } from "./WellbeingTv";

afterEach(cleanup);

test("oferece catálogo completo, curadoria por perfil e prática com fonte", () => {
  render(<WellbeingTv />);
  expect(screen.getAllByRole("article")).toHaveLength(4);
  fireEvent.change(screen.getByLabelText("Filtrar por tema"), { target: { value: "Engajamento" } });
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "fluxo atencao" } });
  expect(screen.getAllByRole("article")).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: /Abrir ficha e praticar Flow/ }));
  expect(screen.getByRole("link", { name: "Assistir no TED" }).getAttribute("href")).toContain("flow_the_secret_to_happiness");
  fireEvent.click(screen.getByRole("button", { name: "Fechar ficha" }));
  fireEvent.click(screen.getByRole("button", { name: "Ver recomendações para mim" }));
  expect(screen.getAllByRole("article")).toHaveLength(3);
  fireEvent.change(screen.getByLabelText("Perfil da simulação"), { target: { value: "lideranca" } });
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "decisao" } });
  fireEvent.click(screen.getByRole("button", { name: /Abrir ficha e praticar Quem responde/ }));
  fireEvent.click(screen.getByRole("button", { name: "Por que isso importa?" }));
  const explanation = screen.getByRole("dialog");
  expect(within(explanation).getByRole("link", { name: "Consultar o estudo original" }).getAttribute("href")).toBe("https://doi.org/10.1111/1467-8551.12469");
  fireEvent.click(within(explanation).getByRole("button", { name: "Fechar explicação" }));
  fireEvent.click(screen.getByRole("button", { name: "Ver o novo caso" }));
  fireEvent.click(screen.getByRole("radio", { name: /Explicar a pendência/ }));
  expect(screen.getByText(/A equipe recebe um encaminhamento/)).toBeTruthy();
});

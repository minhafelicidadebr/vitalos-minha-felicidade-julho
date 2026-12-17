/** @jsxImportSource react */
import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Q1_GRO_TRAIL, Q1_GRO_TRAIL_ANCHORS } from "@/domain/academia/q1-gro-trail";
import { Q1GroTrail, groRoleForLabRole } from "./Q1GroTrail";

afterEach(cleanup);

test("orçamento de evidência: 3 passos, 2–6 âncoras normativas, nenhum número de efeito", () => {
  expect(Q1_GRO_TRAIL.map((s) => s.id)).toEqual(["o_que_e_gro", "como_participar", "como_pedir_revisao"]);
  expect(Q1_GRO_TRAIL_ANCHORS.length).toBeGreaterThanOrEqual(2);
  expect(Q1_GRO_TRAIL_ANCHORS.length).toBeLessThanOrEqual(6);
  expect(JSON.stringify(Q1_GRO_TRAIL)).not.toMatch(/\d+\s?%|DOI|et al/);
});

test("percorre os três passos com verificação e a ação de cada papel", () => {
  render(<Q1GroTrail defaultRole="sst" />);
  expect(screen.getByText(/Passo 1 de 3: O que é o GRO/)).toBeTruthy();
  expect(document.body.textContent).toMatch(/Sua ação como SST:.*origem de cada informação/);
  fireEvent.click(screen.getByRole("radio", { name: /orientar individualmente/ }));
  expect(screen.getByRole("status").textContent).toMatch(/Vale rever.*nunca é a única medida/);
  fireEvent.click(screen.getByRole("button", { name: "Próximo passo" }));
  fireEvent.click(screen.getByRole("button", { name: "Próximo passo" }));
  expect(screen.getByText(/Passo 3 de 3: Como pedir revisão/)).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Seu papel nesta trilha"), { target: { value: "trabalhador" } });
  expect(document.body.textContent).toMatch(/Use o canal de retorno/);
  fireEvent.click(screen.getByRole("radio", { name: /Pedir revisão pelo canal/ }));
  expect(screen.getByRole("status").textContent).toMatch(/Isso mesmo/);
  expect((screen.getByRole("button", { name: "Próximo passo" }) as HTMLButtonElement).disabled).toBe(true);
});

test("papel inicial vem do perfil da Academia sem presumir acesso", () => {
  expect(groRoleForLabRole("sst")).toBe("sst");
  expect(groRoleForLabRole("lideranca")).toBe("lideranca");
  expect(groRoleForLabRole("colaborador")).toBe("trabalhador");
  expect(groRoleForLabRole(null)).toBe("trabalhador");
});

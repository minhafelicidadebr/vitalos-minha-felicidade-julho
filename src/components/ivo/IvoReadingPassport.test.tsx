/** @jsxImportSource react */
import { afterEach, expect, test } from "bun:test";
import { cleanup, render, fireEvent } from "@testing-library/react";
import { syntheticCycle } from "@/lib/central/operation.fixture";
import { IvoReadingPassport } from "./IvoReadingPassport";

afterEach(cleanup);
test("tutoria explica escolhas e descarta a prática quando a evidência muda", async () => {
  const c = syntheticCycle();
  c.start();
  await c.publish();
  const result = await c.read();
  if (!result.ok || result.state !== "ready") throw Error("fixture");
  const view = result.view;
  const ui = render(<IvoReadingPassport view={view} roleId="RH_ADMIN" />);
  fireEvent.click(ui.getByText(/FlorêncIA · O que posso concluir/));
  expect(ui.getByText("O que ainda não sabemos?")).toBeTruthy();
  expect(ui.getByText(/Escolha um fator publicado/)).toBeTruthy();
  fireEvent.click(ui.getByText(/Anunciar melhora/));
  expect(ui.getByRole("status").textContent).toContain("data de consulta");
  fireEvent.click(ui.getByText(/Conferir os períodos/));
  expect(ui.getByRole("status").textContent).toContain("Boa decisão");
  ui.rerender(<IvoReadingPassport view={{ ...view, cycleKey: "2025-T1" }} roleId="RH_ADMIN" />);
  expect(ui.queryByText(/Escolha um fator publicado/)).toBeNull();
  expect(ui.getByText(/Suspenda a interpretação/)).toBeTruthy();
  expect(ui.getByRole("status").textContent).toBe("");
  expect(ui.queryByText(/Anunciar melhora/)).toBeNull();
});

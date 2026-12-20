/** @jsxImportSource react */
import { afterEach, test, expect } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { MobileSection } from "./MobileSection";

afterEach(cleanup);
test("cada seção mantém o estado do conteúdo ao recolher e expõe o controle correto", () => {
  const ui = render(
    <>
      <MobileSection label="Ciclo">
        <input aria-label="Escolha" />
      </MobileSection>
      <MobileSection label="Temporada">Outra seção</MobileSection>
    </>,
  );
  const [first, second] = ui.getAllByRole("button");
  const content = document.getElementById(first!.getAttribute("aria-controls")!)!;
  expect(content.classList.contains("hidden")).toBe(true);
  expect(content.classList.contains("lg:block")).toBe(true);
  fireEvent.click(first!);
  expect(first!.getAttribute("aria-expanded")).toBe("true");
  expect(second!.getAttribute("aria-expanded")).toBe("false");
  const field = ui.getByLabelText("Escolha") as HTMLInputElement;
  fireEvent.change(field, { target: { value: "teste" } });
  fireEvent.click(first!);
  fireEvent.click(first!);
  expect(content.contains(field)).toBe(true);
  expect(field.value).toBe("teste");
});

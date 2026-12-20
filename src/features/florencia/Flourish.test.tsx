/** @jsxImportSource react */
import { test, expect, afterEach } from "bun:test";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { CineVisit, useCinemaVisit } from "./CineVisit";
import { Flourish } from "./Flourish";
import { catalogue } from "./cine-search";
afterEach(cleanup);
function Actions() {
  const visit = useCinemaVisit();
  return (
    <>
      <button onClick={() => visit.toggleMark(catalogue[1]!)}>Refletir</button>
      <button onClick={() => visit.setQuery("TED-003")}>Filtrar</button>
    </>
  );
}
test("o momento compartilha a visita, respeita o filtro e reinicia ao sair", () => {
  const view = (key: string) => (
    <CineVisit key={key}>
      <Flourish />
      <Actions />
    </CineVisit>
  );
  const ui = render(view("a"));
  fireEvent.change(ui.getByLabelText("Interesse opcional"), {
    target: { value: "Recuperar foco e energia" },
  });
  expect(ui.getByText("Abrir aula TED-002")).toBeTruthy();
  fireEvent.click(ui.getByText("Refletir"));
  expect(ui.getByText("Abrir aula TED-007")).toBeTruthy();
  fireEvent.click(ui.getByText("Filtrar"));
  expect(ui.queryByText(/Abrir aula TED/)).toBeNull();
  ui.rerender(view("b"));
  expect(ui.getByText("Abrir aula TED-001")).toBeTruthy();
});

test("a sugestão preserva a identificação editorial se a capa do TED falha", () => {
  const ui = render(
    <CineVisit>
      <Flourish />
    </CineVisit>,
  );
  fireEvent.change(ui.getByLabelText("Interesse opcional"), {
    target: { value: "Recuperar foco e energia" },
  });
  const poster = ui.getByRole("button", { name: /Ver detalhes de/ });
  const image = poster.querySelector("img")!;
  expect(image.referrerPolicy || image.getAttribute("referrerpolicy")).toBe("no-referrer");
  fireEvent.error(image);
  expect(poster.textContent).toContain("Arte da Academia");
  expect(ui.getByText(catalogue[1]!.author)).toBeTruthy();
});

import { DiscoveryShelf } from "./DiscoveryShelf";
test("o atalho abre o acervo sem remontar a preferência", () => {
  const ui = render(
    <CineVisit>
      <Flourish />
      <DiscoveryShelf>
        <div id="passaporte-cineted">Minha coleção</div>
      </DiscoveryShelf>
    </CineVisit>,
  );
  const shelf = ui.container.querySelector("details#descobertas") as HTMLDetailsElement;
  expect(shelf.open).toBe(false);
  const choice = ui.getByLabelText("Interesse opcional") as HTMLSelectElement;
  fireEvent.change(choice, { target: { value: "Recuperar foco e energia" } });
  fireEvent.click(ui.getByText("Ver Passaporte e filtros"));
  expect(shelf.open).toBe(true);
  expect(choice.value).toBe("Recuperar foco e energia");
});

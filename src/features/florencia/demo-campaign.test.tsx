/** @jsxImportSource react */
import { test, afterEach, expect } from "bun:test";
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { DemoCampaignEditor, DemoCampaignFeed, CampaignShelf } from "./DemoCampaign";
import { snapshot, simulateCampaign } from "./demo-campaign";
import { catalogue } from "./cine-search";

afterEach(() => {
  cleanup();
  simulateCampaign(null);
});

test("somente título válido e seleção única de referências conhecidas", () => {
  const ids = catalogue.map((f) => f.id);
  const result = snapshot({ title: " Piloto ", ids });
  ids.pop();
  expect(result?.ids).toHaveLength(45);
  expect(result?.title).toBe("Piloto");
  for (const ids of [[], ["TED-001", "TED-001"], ["TED-046"]])
    expect(snapshot({ title: "Teste", ids })).toBeNull();
  expect(snapshot({ title: " ", ids })).toBeNull();
});

test("curadoria demonstrativa preserva a seleção publicada até atualizar ou retirar", () => {
  let opened = "";
  const ui = render(
    <>
      <DemoCampaignEditor />
      <DemoCampaignFeed>Ver campanha</DemoCampaignFeed>
      <CampaignShelf
        open={(f) => {
          opened = f.id;
        }}
      />
    </>,
  );
  fireEvent.click(ui.getByText(/Curadoria educacional/));
  const find = (q: string) =>
    fireEvent.change(ui.getByLabelText("Pesquisar no catálogo do RH"), { target: { value: q } });
  for (const id of ["TED-039", "TED-024"]) {
    find(id);
    fireEvent.click(ui.getByRole("checkbox"));
  }
  fireEvent.click(ui.getByLabelText("Destacar TED-024"));
  expect(ui.queryByText("Ver campanha")).toBeNull();
  fireEvent.click(ui.getByText("Exibir no feed da demo"));
  const shelf = within(ui.getByRole("region", { name: "Campanha do RH" }));
  fireEvent.click(shelf.getAllByRole("button")[0]!);
  expect(opened).toBe("TED-024");
  fireEvent.click(ui.getByLabelText("Remover TED-024"));
  expect(shelf.getAllByRole("button")).toHaveLength(2);
  expect(simulateCampaign({ title: "Inválida", ids: [] })).toBe(false);
  fireEvent.click(ui.getByText("Atualizar campanha na demo"));
  expect(shelf.getAllByRole("button")).toHaveLength(1);
  fireEvent.click(ui.getByText("Retirar do feed"));
  expect(ui.queryByText("Ver campanha")).toBeNull();
  expect(ui.queryByRole("region", { name: "Campanha do RH" })).toBeNull();
});

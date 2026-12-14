/** @jsxImportSource react */
import { afterEach, test, expect } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { DiscoveryMap } from "./DiscoveryMap";
import { themes, invitation } from "./discoveries";
afterEach(cleanup);
test("nove referências públicas distintas sem rastreamento, respostas ou dados de sessão", () => {
  const items = themes.flatMap((t) => [...t.items]);
  expect(new Set(items.map((i) => i.id)).size).toBe(9);
  expect(new Set(items.map((i) => i.slug)).size).toBe(9);
  for (const item of items) {
    expect(item.slug).toMatch(/^[a-z0-9_]+$/);
    expect(invitation(item)).toBe(
      item.title + " · " + item.author + "\nhttps://www.ted.com/talks/" + item.slug,
    );
  }
});
test("explorar, abrir referência ou rever não pontua nem duplica a prática", () => {
  const ui = render(<DiscoveryMap />);
  fireEvent.click(ui.getByText("Mapa de Descobertas"));
  const click = (name: RegExp) => fireEvent.click(ui.getByRole("button", { name }));
  expect(ui.container.querySelector("iframe,video")).toBeNull();
  expect(ui.getByRole("link").getAttribute("rel")).toContain("noreferrer");
  click(/Gratidão/);
  expect(ui.getByRole("status").textContent).toContain("0 de 9");
  click(/Fiz o exercício/);
  click(/Escuta/);
  click(/Gratidão/);
  expect(ui.getByRole("status").textContent).toContain("1 de 9");
  expect(ui.queryByRole("button", { name: /Fiz o exercício/ })).toBeNull();
  click(/Foco/);
  expect(ui.getByRole("link").getAttribute("href")).toContain("flow_the_secret");
  ui.rerender(<DiscoveryMap key="nova sessão" />);
  fireEvent.click(ui.getByText("Mapa de Descobertas"));
  expect(ui.getByRole("status").textContent).toContain("0 de 9");
});

test("conclui os três percursos, permite desfazer e limpa a prévia ao trocar de desafio", () => {
  const ui = render(<DiscoveryMap />);
  fireEvent.click(ui.getByText("Mapa de Descobertas"));
  for (const theme of themes) {
    fireEvent.click(ui.getByText(theme.name));
    for (const item of theme.items) {
      fireEvent.click(ui.getByText(item.topic));
      expect(ui.getByText(item.exercise)).toBeTruthy();
      expect(ui.getByText("Recomendar a um colega").closest("details")?.open).toBe(false);
      fireEvent.click(ui.getByText("Recomendar a um colega"));
      fireEvent.click(ui.getByText("Fiz o exercício"));
    }
  }
  expect(ui.getByRole("status").textContent).toContain("Mapa completo");
  fireEvent.click(ui.getByText(/Praticado · desfazer/));
  expect(ui.getByRole("status").textContent).toContain("8 de 9");
});

test("opt-in por conta e organização, retomada e remoção", () => {
  const a = { userId: "ficticia-a", orgId: "empresa-1" };
  const ui = render(<DiscoveryMap account={a} />);
  const open = () => fireEvent.click(ui.getByText("Mapa de Descobertas"));
  const click = (name: RegExp) => fireEvent.click(ui.getByRole("button", { name }));
  open();
  click(/Fiz o exercício/);
  click(/Guardar neste navegador/);
  click(/Próximo desafio/);
  expect(ui.getByText(/Que gesto facilitou/)).toBeTruthy();
  for (const account of [{ ...a, orgId: "empresa-2" }, { ...a, userId: "ficticia-b" }, undefined]) {
    ui.rerender(<DiscoveryMap account={account} />);
    open();
    expect(ui.getByRole("status").textContent).toContain("0 de 9");
  }
  ui.rerender(<DiscoveryMap account={a} />);
  open();
  expect(ui.getByRole("status").textContent).toContain("1 de 9");
  click(/Apagar marcas/);
  expect(ui.getByRole("status").textContent).toContain("0 de 9");
  ui.rerender(<DiscoveryMap />);
  ui.rerender(<DiscoveryMap account={a} />);
  open();
  expect(ui.getByRole("status").textContent).toContain("0 de 9");
});

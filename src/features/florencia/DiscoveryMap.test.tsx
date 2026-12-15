/** @jsxImportSource react */
import { afterEach, test, expect } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { DiscoveryMap } from "./DiscoveryMap";
import { themes, invitation, coverUrl, embedUrl } from "./discoveries";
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

test("Cine TED de protótipo: capa e player oficiais do TED, com crédito e aviso de licença", () => {
  for (const item of themes.flatMap((t) => [...t.items])) {
    expect(coverUrl(item)).toMatch(
      /^https:\/\/pi\.tedcdn\.com\/r\/(pe\.tedcdn\.com|talkstar-photos\.s3\.amazonaws\.com)\//,
    );
    expect(embedUrl(item)).toBe("https://embed.ted.com/talks/" + item.slug + "?language=pt-br");
    expect(item.watchFor.length).toBeGreaterThan(20);
  }
  const ui = render(<DiscoveryMap />);
  fireEvent.click(ui.getByText("Mapa de Descobertas"));
  const img = ui.container.querySelector("img");
  expect(img?.getAttribute("src")).toContain("pi.tedcdn.com");
  expect(img?.getAttribute("alt")).toContain("Julian Treasure");
  expect(ui.container.textContent).toContain("uso comercial exige licença do TED");
  expect(ui.container.textContent).not.toMatch(/\bXP\b(?! e sem nota)/);
  // Nenhum player carrega antes de a pessoa abrir o Cine e escolher assistir.
  expect(document.querySelector("iframe")).toBeNull();
  fireEvent.click(ui.getByRole("button", { name: /5 ways to listen better/ }));
  expect(document.querySelector("iframe")).toBeNull();
  expect(ui.getByText(/Como mostrar que você ouviu/, { selector: "p.font-serif" })).toBeTruthy();
  fireEvent.click(ui.getByRole("button", { name: "Assistir aqui" }));
  const frame = document.querySelector("iframe");
  expect(frame?.getAttribute("src")).toBe(
    "https://embed.ted.com/talks/julian_treasure_5_ways_to_listen_better?language=pt-br",
  );
  expect(frame?.getAttribute("title")).toContain("player oficial do TED");
  fireEvent.click(ui.getByRole("button", { name: "Ir para a prática" }));
  expect(document.querySelector("iframe")).toBeNull();
  const before = JSON.stringify({ ...localStorage });
  fireEvent.change(ui.getByLabelText(/Uma frase para você/), {
    target: { value: "frase privada" },
  });
  expect(JSON.stringify({ ...localStorage })).toBe(before);
  const dialog = document.querySelector('[role="dialog"]')!;
  fireEvent.click(dialog.querySelector('button[aria-pressed="false"]')!);
  // O restante da página fica oculto para leitores de tela enquanto a janela está aberta.
  expect(document.querySelector('[role="status"]')?.textContent).toContain("1 de 9");
  expect(dialog.textContent).not.toMatch(/acertou|pontua|ranking/i);
});

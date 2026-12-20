/** @jsxImportSource react */
import { catalogue } from "./cine-search";
import { lessonBySlug } from "./cine-activities";
import { CineLab } from "./CineLab";
import { lessons, controls } from "@/domain/cine-lessons";
import { beforeAll, afterAll, afterEach, test, expect } from "bun:test";
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { DiscoveryMap } from "./DiscoveryMap";
import { themes, invitation, coverUrl, embedUrl } from "./discoveries";
// Verificamos o contrato do player sem navegar para o TED durante os testes.
const settings = (
  window as unknown as { happyDOM: { settings: { disableIframePageLoading: boolean } } }
).happyDOM.settings;
let previous: boolean;
beforeAll(() => {
  previous = settings.disableIframePageLoading;
  settings.disableIframePageLoading = true;
});
afterAll(() => {
  settings.disableIframePageLoading = previous;
});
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
  fireEvent.click(ui.getByRole("button", { name: "Recarregar vídeo" }));
  expect(document.querySelector("iframe")).not.toBe(frame);
  expect(document.querySelector("iframe")?.src).toBe(frame?.src);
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
test("escuta permite tentar novamente sem remontar o player ou concluir a prática", () => {
  const ui = render(<DiscoveryMap />);
  const click = (name: RegExp) => fireEvent.click(ui.getByRole("button", { name }));
  fireEvent.click(ui.getByText("Mapa de Descobertas"));
  click(/5 ways to listen better/);
  click(/Assistir aqui/);
  const frame = ui.getByTitle(/player oficial/);
  for (let i = 1; i <= 3; i++) {
    expect(ui.getByText("Cartão " + i + " de 3")).toBeTruthy();
    click(/Revelar resposta/);
    click(i === 3 ? /Experimentar o desafio/ : /Próximo cartão/);
  }
  click(/Foi porque/);
  expect(ui.getByText(/já sugere uma causa/)).toBeTruthy();
  click(/Você refez/);
  expect(ui.getByText(/Você reconheceu/)).toBeTruthy();
  expect(ui.getByTitle(/player oficial/)).toBe(frame);
  click(/Rever cartões/);
  expect(ui.queryByText(/Você reconheceu/)).toBeNull();
  click(/Ir para a prática/);
  expect(ui.getByRole("dialog").querySelector('button[aria-pressed="false"]')).toBeTruthy();
});

test("cada palestra tem laboratório próprio e trocar de tema descarta a tentativa", () => {
  const slugs = themes.flatMap((theme) => theme.items.map((item) => item.slug));
  expect(lessons.map((l) => l.slug).sort()).toEqual([...slugs].sort());
  expect(new Set(lessons.map((l) => l.scenario)).size).toBe(9);
  const ui = render(<CineLab slug="desconhecida" />);
  expect(ui.container.textContent).toBe("");
  for (const slug of slugs) {
    const lesson = lessons.find((l) => l.slug === slug)!;
    ui.rerender(<CineLab slug={slug} />);
    expect(ui.getByText(lesson.title)).toBeTruthy();
    expect(ui.queryByRole("status")).toBeNull();
    for (const [i, [question, answer]] of lesson.cards.entries()) {
      expect(ui.getByText(question)).toBeTruthy();
      expect(ui.queryByText(answer)).toBeNull();
      fireEvent.click(ui.getByText(controls.reveal));
      expect(ui.getByText(answer)).toBeTruthy();
      fireEvent.click(ui.getByText(i === 2 ? controls.challenge : controls.next));
    }
    expect(ui.getByText(lesson.scenario)).toBeTruthy();
    expect(new Set(lesson.choices.map((c) => c[1])).size).toBe(3);
    for (const [label, feedback] of lesson.choices) {
      fireEvent.click(ui.getByText(label));
      expect(ui.getByRole("status").textContent).toBe(feedback);
      expect(ui.getByText(lesson.transfer[0])).toBeTruthy();
      const example = ui.getByText(controls.example).closest("details")!;
      expect(example.open).toBe(false);
      fireEvent.click(ui.getByText(controls.example));
      expect(example.textContent).toContain(lesson.transfer[1]);
    }
  }
});

test("vitrine da demo percorre nove capas e abre a aula escolhida sem iniciar o player", () => {
  const ui = render(<DiscoveryMap featured />);
  const items = themes.flatMap((t) => [...t.items]);
  const section = ui.getByRole("region", { name: /Seleção demonstrativa/ });
  const step = (name: string) => fireEvent.click(ui.getByRole("button", { name }));
  for (const item of items) {
    expect(section.querySelector("img")?.getAttribute("src")).toBe(coverUrl(item));
    expect(section.textContent).toContain(item.watchFor);
    step("Próxima palestra");
  }
  expect(section.textContent).toContain(items[0]!.title);
  fireEvent.error(section.querySelector("img")!);
  expect(section.querySelector("img")).toBeNull();
  step("Palestra anterior");
  const last = items[8]!;
  expect(section.querySelector("img")?.getAttribute("src")).toBe(coverUrl(last));
  fireEvent.click(ui.getByRole("button", { name: /Abrir aula/ }));
  expect(ui.getByRole("dialog").textContent).toContain(last.title);
  expect(document.querySelector("iframe")).toBeNull();
});
test("a vitrine não aparece na conta da organização", () => {
  const ui = render(<DiscoveryMap featured account={{ orgId: "org", userId: "pessoa" }} />);
  expect(ui.queryByText(/Seleção demonstrativa/)).toBeNull();
  expect(ui.queryByText("Passaporte de Aprendizagem")).toBeNull();
});

test("prática sem vídeo chega ao desafio sem solicitar o player", () => {
  const ui = render(<DiscoveryMap featured />);
  const click = (name: RegExp) => fireEvent.click(ui.getByRole("button", { name }));
  click(/Abrir aula/);
  click(/Praticar sem vídeo/);
  for (let i = 0; i < 3; i++) {
    click(/Revelar resposta/);
    click(i === 2 ? /Experimentar o desafio/ : /Próximo cartão/);
  }
  expect(ui.getByText(lessons[0]!.scenario)).toBeTruthy();
  expect(document.querySelector("iframe")).toBeNull();
});

test("passaporte demonstrativo só reconhece marca explícita, permite desfazer e sugere outro tema", () => {
  const ui = render(<DiscoveryMap featured />);
  const click = (name: RegExp) => fireEvent.click(ui.getByRole("button", { name }));
  const passport = ui.getByRole("region", { name: "Passaporte de Aprendizagem" });
  click(/Girar roleta/);
  expect(passport.textContent).toContain("0 / 9");
  click(/Abrir aula/);
  click(/3. Depois/);
  fireEvent.click(ui.getByRole("dialog").querySelector('button[aria-pressed="false"]')!);
  expect(passport.textContent).toContain("1 / 9");
  fireEvent.click(ui.getByRole("dialog").querySelector('button[aria-pressed="true"]')!);
  expect(passport.textContent).toContain("0 / 9");
});

test("a terceira prática celebra no mapa da demo e desfazer remove a mensagem", () => {
  const ui = render(<DiscoveryMap featured />);
  fireEvent.click(ui.getByText("Mapa de Descobertas"));
  const map = ui.getByText("Mapa de Descobertas").closest("details")!;
  for (const item of themes[0].items) {
    fireEvent.click(within(map).getByText(item.topic));
    expect(ui.queryByText("Selo de Conexão")).toBeNull();
    fireEvent.click(within(map).getByText("Fiz o exercício"));
  }
  expect(ui.getByText("Selo de Conexão")).toBeTruthy();
  fireEvent.click(within(map).getByText("Praticado · desfazer"));
  expect(ui.queryByText("Selo de Conexão")).toBeNull();
});

test("galeria seleciona as nove aulas e mantém fotografia própria quando o TED falha", () => {
  const ui = render(<DiscoveryMap featured />);
  const section = ui.getByRole("region", { name: /Seleção demonstrativa/ });
  const photos = new Set<string>();
  for (const film of themes.flatMap((t) => [...t.items])) {
    fireEvent.click(ui.getByLabelText(`Destacar ${film.topic}, ${film.author}`));
    const cover = section.querySelector("img")!;
    expect(cover.getAttribute("src")).toBe(coverUrl(film));
    fireEvent.error(cover);
    const fallback = section.querySelector<HTMLElement>(`[data-editorial="${film.id}"]`)!;
    photos.add(fallback.style.backgroundImage);
    expect(section.querySelector("iframe")).toBeNull();
  }
  expect(photos.size).toBe(9);
});

test("45 laboratórios apresentam cartões, três devolutivas e aplicação sem registrar progresso", () => {
  const ui = render(<CineLab slug="" />);
  expect(lessonBySlug.size).toBe(45);
  const scenarios = new Set<string>();
  const answers = new Set<string>();
  for (const film of catalogue) {
    const lesson = lessonBySlug.get(film.slug)!;
    ui.rerender(<CineLab slug={film.slug} />);
    expect(ui.queryByRole("status")).toBeNull();
    scenarios.add(lesson.scenario);
    expect(lesson.cards.length).toBe(3);
    for (const [i, [question, answer]] of lesson.cards.entries()) {
      expect(ui.getByText(question)).toBeTruthy();
      fireEvent.click(ui.getByText(controls.reveal));
      expect(ui.getByText(answer)).toBeTruthy();
      answers.add(answer);
      fireEvent.click(ui.getByText(i === 2 ? controls.challenge : controls.next));
    }
    expect(ui.getByText(lesson.scenario)).toBeTruthy();
    for (const [label, feedback] of lesson.choices) {
      fireEvent.click(ui.getByText(label));
      expect(ui.getByRole("status").textContent).toBe(feedback);
    }
    expect(ui.getByText(lesson.transfer[0])).toBeTruthy();
    expect(ui.getByText(lesson.transfer[1])).toBeTruthy();
    fireEvent.click(ui.getByText(controls.restart));
    expect(ui.queryByRole("status")).toBeNull();
  }
  expect(scenarios.size).toBe(45);
  expect(answers.size).toBe(135);
}, 20000);

test("reflexão Cine TED é explícita, reversível e independente da declaração", () => {
  const ui = render(<DiscoveryMap featured />);
  const passport = ui.getByRole("region", { name: "Passaporte de Aprendizagem" });
  const initial = passport.textContent;
  const summary = ui.container.querySelector("[data-cine-passport]")!;
  fireEvent.click(ui.container.querySelector('[data-film="TED-002"]')!);
  expect(summary.textContent).toContain("0 de 45 reflexões");
  expect(document.querySelector("iframe")).toBeNull();
  fireEvent.click(ui.getByText("Fiz a reflexão"));
  expect(summary.textContent).toContain("1 de 45 reflexões");
  expect(passport.textContent).toBe(initial);
  fireEvent.click(ui.getByText("Desfazer marcação"));
  expect(summary.textContent).toContain("0 de 45 reflexões");
  expect(passport.textContent).toBe(initial);
});

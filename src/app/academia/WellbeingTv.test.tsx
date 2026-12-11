import { afterEach, beforeEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { officialPlayer, WellbeingTv } from "./WellbeingTv";
import { wellbeingTvPrototypeReferences } from "./wellbeing-tv-prototype-catalog";
import { appliedEpisodeLearning } from "./applied-episode-learning";
import { TED_TALKS } from "../../domain/bem-estar-tv/learning-content";

test("cada palestra além de Flow tem um caso próprio com três perguntas e três flashcards", () => {
  const collection = [
    { id: "seligman", theme: "Significado", practice: "Investigar separadamente prazer e propósito." },
    ...wellbeingTvPrototypeReferences,
  ];
  expect(collection).toHaveLength(44);
  const openings = new Set<string>();
  for (const { id, theme, practice } of collection) {
    const packet = appliedEpisodeLearning(id, theme, practice);
    expect(packet?.questions).toHaveLength(3);
    expect(packet?.cards).toHaveLength(3);
    openings.add(packet!.questions[0].prompt);
  }
  expect(openings.size).toBe(44);
});

test("a sala de Tim Brown exibe o quiz da palestra e o verso do flashcard", () => {
  render(<WellbeingTv episodeId="ted-035" showTedReferences prototypeReferences={wellbeingTvPrototypeReferences} />);
  const room = screen.getByRole("dialog");
  fireEvent.click(within(room).getByRole("button", { name: "Quiz" }));
  expect(within(room).getByRole("heading", { name: /Qual frase resume a tese/ })).toBeTruthy();
  fireEvent.click(within(room).getByRole("button", { name: "Flashcards (4)" }));
  expect(within(room).getByText("Cartão 1 de 4")).toBeTruthy();
  fireEvent.click(within(room).getByRole("button", { name: "Virar cartão" }));
  const answer = within(room).getByRole("button", { name: "Ver pergunta" }).querySelector(".font-serif")?.textContent;
  expect(answer).toBeTruthy();
  expect(TED_TALKS.find(({ id }) => id === "ted-035")?.thesis).toContain(answer!);
});

test("Florescer libera o PDF e concede FT uma vez após concluir todas as etapas", () => {
  localStorage.removeItem("vitalos:bem-estar-tv:florescer:preview:v1");
  const props = { episodeId: "ted-012", showTedReferences: true, prototypeReferences: wellbeingTvPrototypeReferences };
  const { unmount } = render(<WellbeingTv {...props} />);
  const room = within(screen.getByRole("dialog"));
  const click = (name: string) => fireEvent.click(room.getByRole("button", { name }));
  expect(room.queryByRole("button", { name: "Baixar Diplominha Florescer" })).toBeNull();
  expect(room.queryByText("Aposte antes de assistir")).toBeNull();
  click("Diploma");
  expect(room.getByRole("progressbar", { name: "Participação demonstrativa do setor" })).toHaveProperty("value", 76);
  expect(room.getByText(/Faltam 24 participações/)).toBeTruthy();
  click("Confirmo que assisti à palestra");
  click("Quiz");
  for (let question = 0; question < 3; question++) {
    fireEvent.click(within(room.getByRole("group", { name: "Alternativas" })).getAllByRole("button")[0]);
    if (question < 2) click("Próxima pergunta");
  }
  click("Flashcards (4)");
  for (let card = 0; card < 4; card++) {
    click("Virar cartão");
    click("Bom");
    if (card < 3) click("Próximo");
  }
  click("Matriz VitalOS");
  click("Concluir reflexão da Matriz");
  click("Aplicar no trabalho");
  fireEvent.change(room.getByLabelText(/Em uma ou duas frases/), { target: { value: "O que vivi e o que lembro podem ser diferentes." } });
  click("Conferir minha explicação");
  click("Concluir autoexplicação");
  expect(room.getByText(/Falta 1 etapa/)).toBeTruthy();
  expect(room.getByRole("button", { name: "Autoexplicação marcada no checklist" })).toHaveProperty("disabled", true);
  click("Planejar");
  const practice = room.getByText("Prepare uma aplicação no trabalho");
  practice.parentElement!.setAttribute("open", "");
  fireEvent.change(room.getByLabelText("Minha proposta de aplicação"), { target: { value: "Comparar notas da reunião com minhas lembranças no dia seguinte." } });
  click("Concluir proposta de aplicação");
  expect(room.getByText(/Checklist completo/)).toBeTruthy();
  click("Diploma");
  click("Registrar conclusão e liberar diploma");
  expect(room.getByText(/\+10 FT de demonstração/)).toBeTruthy();
  expect(room.getByText(/Seu saldo na prévia · 10 FT/)).toBeTruthy();
  expect(room.getByRole("button", { name: "Baixar Diplominha Florescer" })).toBeTruthy();
  click("Fechar ficha");
  const history = screen.getByText("Minhas conquistas · 10 FT").parentElement!;
  history.setAttribute("open", "");
  fireEvent.click(within(history).getByRole("button", { name: /Ver diploma/ }));
  expect(within(screen.getByRole("dialog")).getByRole("button", { name: "Baixar Diplominha Florescer" })).toBeTruthy();
  unmount();
  render(<WellbeingTv {...props} />);
  const reopened = within(screen.getByRole("dialog"));
  fireEvent.click(reopened.getByRole("button", { name: "Diploma" }));
  expect(reopened.queryByRole("button", { name: "Registrar conclusão e liberar diploma" })).toBeNull();
  expect(reopened.getByRole("button", { name: "Baixar Diplominha Florescer" })).toBeTruthy();
  localStorage.removeItem("vitalos:bem-estar-tv:florescer:preview:v1");
});

const browserSettings = (window as typeof window & {
  happyDOM: { settings: { disableIframePageLoading: boolean } };
}).happyDOM.settings;
const originalFrameLoading = browserSettings.disableIframePageLoading;
beforeEach(() => { browserSettings.disableIframePageLoading = true; });
afterEach(() => {
  cleanup();
  browserSettings.disableIframePageLoading = originalFrameLoading;
});

test("o destaque abre a experiência de Seligman e retorna o foco ao CTA", () => {
  render(<WellbeingTv showTedReferences prototypeReferences={wellbeingTvPrototypeReferences} />);
  const trigger = screen.getByRole("button", { name: "Assistir e praticar o destaque" });
  fireEvent.click(trigger);
  const room = screen.getByRole("dialog");
  expect(within(room).getByRole("heading", { name: "A nova era da psicologia positiva" })).toBeTruthy();
  fireEvent.click(within(room).getByRole("button", { name: "Fechar ficha" }));
  expect(document.activeElement).toBe(trigger);
});

test("a biblioteca apresenta dimensões nos 45 cards e permite escolher a próxima prática", () => {
  render(<WellbeingTv showTedReferences prototypeReferences={wellbeingTvPrototypeReferences} />);
  const catalog = screen.getByRole("region", { name: "Catálogo Bem-Estar TV" });
  expect(within(catalog).getByRole("searchbox")).toBeTruthy();
  expect(within(catalog).getAllByRole("article").every((card) => within(card).getAllByRole("listitem").length > 0)).toBe(true);
  fireEvent.click(within(catalog).getByRole("button", { name: "Vitalidade" }));
  expect(within(catalog).getAllByRole("article")).toHaveLength(7);
  fireEvent.click(within(catalog).getByRole("button", { name: "Organizar meu foco" }));
  expect(within(catalog).getByRole("heading", { name: "Flow, o segredo da felicidade" })).toBeTruthy();
  expect(within(catalog).getByRole("button", { name: "Organizar meu foco" }).getAttribute("aria-pressed")).toBe("true");
  fireEvent.click(within(catalog).getByRole("button", { name: "Limpar filtros" }));
  expect(within(catalog).getAllByRole("article")).toHaveLength(45);
  fireEvent.click(within(catalog).getByRole("button", { name: "Dar sentido ao trabalho" }));
  const first = within(catalog).getAllByRole("article")[0];
  expect(within(first).getByRole("heading", { name: "O que nos faz sentir bem com nosso trabalho?" })).toBeTruthy();
  fireEvent.click(within(first).getByRole("button", { name: /Assistir e praticar/ }));
  const room = screen.getByRole("dialog");
  expect(within(room).getByText(TED_TALKS.find(({ id }) => id === "ted-045")!.thesis)).toBeTruthy();
  expect(within(room).getByRole("heading", { name: "Leve para o trabalho" })).toBeTruthy();
});

test("a prévia abre o player ao entrar na ficha e troca o vídeo na próxima ficha", () => {
  render(<WellbeingTv showTedReferences prototypeReferences={wellbeingTvPrototypeReferences} />);
  expect(screen.getAllByRole("article")).toHaveLength(45);
  expect(document.querySelectorAll("article iframe")).toHaveLength(45);
  expect(document.querySelectorAll('article iframe[scrolling="no"]')).toHaveLength(1);
  expect(screen.getByText("45 palestras em 9 trilhas, com atividades da Academia Viva.")).toBeTruthy();
  const filter = screen.getByLabelText("Filtrar por trilha") as HTMLSelectElement;
  expect(filter.options).toHaveLength(10);
  fireEvent.change(filter, { target: { value: "Hábitos e objetivos" } });
  expect(screen.getAllByRole("article")).toHaveLength(5);
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "bj fogg" } });
  fireEvent.click(screen.getByRole("button", { name: /Assistir e praticar Esqueça as grandes mudanças/ }));
  expect(screen.getByRole("button", { name: "Fechar player" }).getAttribute("aria-expanded")).toBe("true");
  const source = screen.getByRole("link", { name: "Abrir no YouTube" }).getAttribute("href")!;
  expect(officialPlayer(source)?.embed).toBe("https://www.youtube-nocookie.com/embed/AdKUJxjn-R8?cc_lang_pref=pt-BR&cc_load_policy=1");
  expect(document.querySelector("dialog iframe")?.getAttribute("src")).toBe(officialPlayer(source)?.embed);
  fireEvent.click(screen.getByRole("button", { name: "Abrir próxima ficha" }));
  expect(document.querySelector("dialog iframe")?.getAttribute("src")).toContain("TQMbvJNRpLE");
  expect(screen.getByRole("heading", { name: "Como alcançar seus objetivos mais ambiciosos" })).toBeTruthy();
});

test("abre uma palestra TED por código e mantém a transcrição na fonte oficial", () => {
  render(<WellbeingTv episodeId="ted-002" showTedReferences prototypeReferences={wellbeingTvPrototypeReferences} />);
  const room = screen.getByRole("dialog");
  expect(within(room).queryByRole("link", { name: "Consultar transcrição no TED" })).toBeNull();
  const source = within(room).getByRole("link", { name: "Assistir no TED" }).getAttribute("href")!;
  expect(officialPlayer(source)?.embed).toBe("https://embed.ted.com/talks/mihaly_csikszentmihalyi_flow_the_secret_to_happiness?language=pt-br");
  expect(document.querySelector("dialog iframe")?.getAttribute("src")).toBe(officialPlayer(source)?.embed);
  fireEvent.click(within(room).getByRole("button", { name: "Matriz VitalOS" }));
  expect(within(room).getByRole("heading", { name: "Como se conecta ao ciclo" })).toBeTruthy();
});

test("cada referência tem URL própria e um provedor de player reconhecido", () => {
  expect(new Set(wellbeingTvPrototypeReferences.map(({ url }) => url)).size).toBe(43);
  expect(wellbeingTvPrototypeReferences.every(({ url }) => officialPlayer(url))).toBe(true);
  expect(officialPlayer("https://embed.ted.com.example.org/talks/flow")).toBeUndefined();
});

test("abre o episódio do link direto e oferece recuperação ativa", () => {
  const { rerender } = render(<WellbeingTv episodeId="flow" effectiveRole="colaborador" onEpisodeChange={() => {}} showTedReferences />);
  expect(document.activeElement).toBe(within(screen.getByRole("dialog")).getByRole("heading", { name: "Flow, o segredo da felicidade", level: 2 }));
  fireEvent.click(screen.getByRole("button", { name: "Flashcards (4)" }));
  fireEvent.click(screen.getByRole("button", { name: "Revelar resposta" }));
  fireEvent.click(screen.getByRole("button", { name: "Rever depois" }));
  expect(screen.getByText("Cartão 2 de 4 · 1 para rever")).toBeTruthy();
  rerender(<WellbeingTv episodeId="desconhecido" effectiveRole="colaborador" onEpisodeChange={() => {}} showTedReferences />);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.queryByRole("link", { name: "Assistir no TED" })).toBeNull();
  expect(screen.getAllByRole("article")).toHaveLength(4);
});

test("Flow permite avançar no quiz, resolver a simulação e montar um experimento", () => {
  render(<WellbeingTv episodeId="flow" driverPracticeHref={(driver) => "?driver=" + driver} />);
  fireEvent.click(screen.getByRole("button", { name: "Quiz" }));
  fireEvent.click(screen.getByRole("button", { name: /Ficar absorvido/ }));
  fireEvent.click(screen.getByRole("button", { name: "Próxima pergunta" }));
  expect(screen.getByText("Pergunta 2 de 3")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Simulação" }));
  fireEvent.click(screen.getByRole("button", { name: "Combinar cobertura" }));
  fireEvent.click(screen.getByRole("button", { name: "Manter o bloco de foco" }));
  expect(screen.getByText(/O pedido foi atendido/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Experimento" }));
  fireEvent.click(screen.getByRole("button", { name: "Montar meu plano" }));
  expect(screen.getByText(/20 minutos com cobertura/)).toBeTruthy();
  expect(screen.getByRole("link", { name: "Ver driver e prática" }).getAttribute("href")).toBe("?driver=operational-design");
  expect(screen.getByText("Desenho operacional · Q1 · Curadoria por tema")).toBeTruthy();
});

test("oferece catálogo completo, curadoria por perfil e prática com fonte", () => {
  render(<WellbeingTv showTedReferences />);
  expect(screen.getAllByRole("article")).toHaveLength(4);
  fireEvent.change(screen.getByLabelText("Filtrar por tema"), { target: { value: "Engajamento" } });
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "fluxo atencao" } });
  expect(screen.getAllByRole("article")).toHaveLength(1);
  const trigger = screen.getByRole("button", { name: /Assistir e praticar Flow/ });
  fireEvent.click(trigger);
  expect(screen.getByRole("link", { name: "Assistir no TED" }).getAttribute("href")).toContain("flow_the_secret_to_happiness");
  fireEvent.click(screen.getByRole("button", { name: "Fechar ficha" }));
  expect(document.activeElement).toBe(trigger);
  expect((screen.getByRole("searchbox") as HTMLInputElement).value).toBe("fluxo atencao");
  fireEvent.click(screen.getByRole("button", { name: "Ver recomendações para mim" }));
  expect(screen.getAllByRole("article")).toHaveLength(3);
  fireEvent.change(screen.getByLabelText("Perfil da simulação"), { target: { value: "lideranca" } });
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "decisao" } });
  fireEvent.click(screen.getByRole("button", { name: /Abrir ficha e praticar Quem responde/ }));
  fireEvent.click(screen.getByText("Por que isso importa?"));
  const explanation = screen.getByRole("dialog");
  expect(within(explanation).getByRole("link", { name: "Consultar o estudo original" }).getAttribute("href")).toBe("https://doi.org/10.1111/1467-8551.12469");
  fireEvent.click(screen.getByRole("button", { name: "Quiz" }));
  fireEvent.click(screen.getByRole("button", { name: "Ver o novo caso" }));
  fireEvent.click(screen.getByRole("radio", { name: /Explicar a pendência/ }));
  expect(screen.getByText(/A equipe recebe um encaminhamento/)).toBeTruthy();
});

test("muda de episódio sem fechar a sala e mantém o catálogo do app com conteúdo próprio", () => {
  render(<WellbeingTv episodeId="flow" />);

  const room = screen.getByRole("dialog");
  expect(within(room).queryByRole("link", { name: "Assistir no TED" })).toBeNull();
  expect(within(room).getByText(/desafios e habilidades percebidos como altos/)).toBeTruthy();
  fireEvent.click(within(room).getByRole("button", { name: "Matriz VitalOS" }));
  expect(within(room).getByRole("link", { name: "Ver referência da matriz" }).getAttribute("href")).toContain("2724069");
  fireEvent.click(within(room).getByRole("button", { name: "Abrir próxima ficha" }));
  expect(screen.getByRole("dialog")).toBe(room);
  expect(within(room).getByRole("heading", { name: "O que dá significado ao trabalho?" })).toBeTruthy();
  expect(within(room).getByRole("button", { name: "Síntese" }).getAttribute("aria-pressed")).toBe("true");
  fireEvent.click(within(room).getByRole("button", { name: "Aplicar no trabalho" }));
  expect(within(room).getByRole("heading", { name: "Experimente em uma situação real" })).toBeTruthy();
  fireEvent(room, new Event("cancel", { cancelable: true }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole("region", { name: "Catálogo Bem-Estar TV" }));
});

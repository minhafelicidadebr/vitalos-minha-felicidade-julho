import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { FIRST_LOT } from "@/domain/bem-estar-tv/first-lot";
import { EpisodePanel, EpisodePlayer } from "./EpisodePanel";
import { EMPTY_PROGRESS } from "./tv-state";

const NOW = new Date("2026-12-01T12:00:00Z");
const ep = FIRST_LOT.find((e) => e.id === "TED-039")!;

describe("EpisodePlayer", () => {
  test("sem prévia e sem direito: fallback com ficha, link oficial e nenhum iframe", () => {
    const { container } = render(<EpisodePlayer ep={ep} now={NOW} preview={false} />);
    expect(container.querySelector("iframe")).toBeNull();
    expect(screen.getByText(/ainda não foi liberado/)).toBeTruthy();
    expect(screen.getByRole("link", { name: /Abrir no TED/ }).getAttribute("href")).toBe(
      "https://www.ted.com/talks/julian_treasure_5_ways_to_listen_better",
    );
    expect(screen.getByText(/Legenda ainda não verificada/)).toBeTruthy();
  });
  test("prévia editorial: o player só carrega depois do clique e vem do embed oficial", () => {
    const { container } = render(<EpisodePlayer ep={ep} now={NOW} preview />);
    expect(container.querySelector("iframe")).toBeNull();
    expect(screen.getByText(/Prévia editorial/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Carregar o player oficial/ }));
    const frame = container.querySelector("iframe")!;
    expect(frame.getAttribute("src")).toBe(
      "https://embed.ted.com/talks/julian_treasure_5_ways_to_listen_better?language=pt-br",
    );
  });
});

describe("EpisodePanel", () => {
  const render1 = (profile: "lideranca" | "colaborador" | null) =>
    render(
      <EpisodePanel
        ep={ep}
        profile={profile}
        progress={EMPTY_PROGRESS}
        onProgress={() => {}}
        now={NOW}
      />,
    );

  test("síntese separa o que a palestra apresenta do que a pesquisa sustenta e do como experimentar", () => {
    render1("lideranca");
    expect(screen.getByText("O que a palestra apresenta")).toBeTruthy();
    expect(screen.getByText("O que a pesquisa sustenta")).toBeTruthy();
    expect(screen.getByText("Como experimentar na VitalOS")).toBeTruthy();
    expect(screen.getByText(/ainda a conferir contra a palestra/)).toBeTruthy();
  });
  test("abas navegam por teclado (setas)", () => {
    render1("lideranca");
    const first = screen.getByRole("tab", { name: "Síntese" });
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Prática" }).getAttribute("aria-selected")).toBe("true");
  });
  test("prática abre no perfil da sessão e mostra consequência com fonte e adaptação didática", () => {
    render1("lideranca");
    fireEvent.click(screen.getByRole("tab", { name: "Prática" }));
    expect((screen.getByLabelText("Praticar como") as HTMLSelectElement).value).toBe("lideranca");
    fireEvent.click(screen.getByLabelText(/Resumir o que ouviu, confirmar/));
    expect(screen.getByText("Escolha adequada ao caso")).toBeTruthy();
    expect(screen.getByText(/Fonte:/)).toBeTruthy();
  });
  test("a matriz recolhe os vínculos complementares e diz que são aproximação editorial", () => {
    render1(null);
    fireEvent.click(screen.getByRole("tab", { name: "Matriz" }));
    expect(screen.getByText(/aproximação editorial/)).toBeTruthy();
    expect(screen.getByText(/exige conferir a versão e o manifesto/)).toBeTruthy();
  });
  test("perguntar sem suporte devolve a resposta curta padrão", () => {
    render1(null);
    fireEvent.click(screen.getByRole("tab", { name: "Perguntar" }));
    fireEvent.change(screen.getByLabelText("Pergunte sobre este episódio"), {
      target: { value: "qual o efeito de bônus em rotatividade" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Perguntar" }));
    expect(screen.getByText("As fontes disponíveis não sustentam essa conclusão.")).toBeTruthy();
  });
});

/** @jsxImportSource react */
import { afterEach, expect, mock, test } from "bun:test";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";

// Link do roteador vira <a> com a URL que o roteador montaria (rota, busca e âncora).
mock.module("@tanstack/react-router", () => ({
  Link: ({ to, search, hash, children, className }: { to: string; search?: Record<string, string>; hash?: string; children: ReactNode; className?: string }) => (
    <a className={className} href={to + (search && Object.keys(search).length ? "?" + new URLSearchParams(search) : "") + (hash ? "#" + hash : "")}>
      {children}
    </a>
  ),
}));

const { RadarFelicidade } = await import("./RadarFelicidade");
const { VitrineEditorial } = await import("../academia/VitrineEditorial");
const { gameCampaignDemo } = await import("@/mocks/game-campaign-demo");
const { offers } = await import("../academia/lojinha-offers");
const { offersForMission } = await import("@/engine/game/game-radar");

afterEach(cleanup);
const now = new Date("2026-12-04T12:00:00.000Z");
const count = offersForMission(offers, gameCampaignDemo.missionId).length;

test("o radar de Educar mostra unidade, benefício e leva à Lojinha filtrada", () => {
  render(<RadarFelicidade state={{ kind: "ready", reading: gameCampaignDemo }} benefitCount={count} from="academia" now={now} />);
  expect(count).toBe(3);
  expect(screen.getByText("Game da Felicidade · Educar")).toBeTruthy();
  expect(screen.getByText("Oficina de música em equipe")).toBeTruthy();
  expect(screen.getByText("240 de 300 FT coletivos · 80%")).toBeTruthy();
  expect(screen.getByText("Faltam 60 FT para alcançar a meta.")).toBeTruthy();
  expect(screen.getByText(/Demonstração · dados fictícios/)).toBeTruthy();
  const link = screen.getByRole("link", { name: /Ver os 3 benefícios desta missão/ });
  expect(link.getAttribute("href")).toBe("/vitrine?etapa=educar&missao=oficina-musica&de=academia#vitrine-catalogo");
});

test("a explicação abre, ensina o caso e fecha devolvendo o foco", () => {
  render(<RadarFelicidade state={{ kind: "ready", reading: gameCampaignDemo }} benefitCount={count} now={now} />);
  const trigger = screen.getByRole("button", { name: "Entender o Game da Felicidade" });
  fireEvent.click(trigger);
  const dialog = screen.getByRole("dialog", { name: "Por que Game da Felicidade?" }) as HTMLDialogElement;
  expect(dialog.open).toBe(true);
  fireEvent.click(within(dialog).getByRole("radio", { name: /Ainda não/ }));
  expect(within(dialog).getByText(/Alcançamos a meta. A entrega aparece aqui quando for confirmada./)).toBeTruthy();
  expect(within(dialog).getByRole("link", { name: /Sailer et al., 2017/ })).toBeTruthy();
  dialog.close();
  expect(document.activeElement).toBe(trigger);
});

test("estados sem número: protegido, indisponível, meta inválida e sem campanha", () => {
  const { rerender, container } = render(<RadarFelicidade state={{ kind: "protected" }} benefitCount={0} />);
  expect(screen.getByText(/Recorte protegido/)).toBeTruthy();
  expect(container.textContent).not.toMatch(/\d+ de \d+/);
  rerender(<RadarFelicidade state={{ kind: "unavailable" }} benefitCount={0} />);
  expect(screen.getByText(/Avanço indisponível agora/)).toBeTruthy();
  rerender(<RadarFelicidade state={{ kind: "ready", reading: { ...gameCampaignDemo, target: 0 } }} benefitCount={3} />);
  expect(screen.getByText(/Meta ainda não definida/)).toBeTruthy();
  rerender(<RadarFelicidade state={{ kind: "none" }} benefitCount={0} />);
  expect(container.textContent).toBe("");
});

test("leitura antiga é apresentada como último estado conhecido", () => {
  render(<RadarFelicidade state={{ kind: "ready", reading: { ...gameCampaignDemo, updatedAt: "2026-10-01T00:00:00.000Z" } }} benefitCount={3} now={now} />);
  expect(screen.getByText(/última leitura conhecida em/)).toBeTruthy();
});

test("a Lojinha chega filtrada em Educar + missão, limpa e preserva a campanha familiar", () => {
  let cleared = 0;
  render(
    <VitrineEditorial
      openCare={null}
      context={{ etapa: "educar", missao: "oficina-musica", de: "academia" }}
      onClearContext={() => cleared++}
      allLink={<a href="/vitrine">Ver toda a Lojinha</a>}
    />,
  );
  expect(screen.getByRole("heading", { level: 1, name: "Lojinha do Bem Comum" })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Benefícios desta missão" })).toBe(document.activeElement as HTMLElement);
  expect((screen.getByLabelText("Etapa do método") as HTMLSelectElement).value).toBe("educar");
  expect((screen.getByLabelText("Missão") as HTMLSelectElement).value).toBe("oficina-musica");
  expect(screen.getByText("3 ofertas encontradas")).toBeTruthy();
  for (const title of ["Oficina de música em equipe", "Uma visita ao museu", "Um convite cultural para compartilhar"])
    expect(screen.getAllByRole("heading", { name: title }).length).toBeGreaterThan(0);
  expect(screen.getByText("76 de 100 participações no exemplo")).toBeTruthy();
  expect(screen.getByRole("link", { name: "Ver toda a Lojinha" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Limpar" }));
  expect(cleared).toBe(1);
  expect(screen.getByText("5 ofertas encontradas")).toBeTruthy();
});

test("a busca encontra a oferta pelo título da missão, sem acento", () => {
  render(<VitrineEditorial openCare={null} />);
  fireEvent.change(screen.getByLabelText("Buscar benefício"), { target: { value: "MUSICA" } });
  expect(screen.getByText("3 ofertas encontradas")).toBeTruthy();
});

test("carrossel: começa pausado, mostra 1 de 3, navega e alterna pausa", async () => {
  const { DestaquesCarrossel } = await import("./DestaquesCarrossel");
  render(<DestaquesCarrossel items={offers.slice(0, 3)} />);
  const group = screen.getByRole("group", { name: "1 de 3" });
  expect(within(group).getByRole("heading", { name: offers[0].title })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Próximo destaque" }));
  expect(screen.getByRole("group", { name: "2 de 3" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Destaque anterior" }));
  fireEvent.click(screen.getByRole("button", { name: "Destaque anterior" }));
  expect(screen.getByRole("group", { name: "3 de 3" })).toBeTruthy();
  const toggle = screen.getByRole("button", { name: /destaques$/ });
  const before = toggle.getAttribute("aria-label");
  fireEvent.click(toggle);
  expect(toggle.getAttribute("aria-label")).not.toBe(before);
});

test("Lojinha: filtro de natureza e carrossel só sem missão na URL", () => {
  const { unmount } = render(<VitrineEditorial openCare={null} />);
  expect(screen.getByRole("region", { name: "Destaques da Lojinha" })).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Natureza"), { target: { value: "comunitario" } });
  expect(screen.getByText("1 oferta encontrada")).toBeTruthy();
  unmount();
  render(<VitrineEditorial openCare={null} context={{ etapa: "educar", missao: "oficina-musica", de: "academia" }} />);
  expect(screen.queryByRole("region", { name: "Destaques da Lojinha" })).toBeNull();
});

test("simulação do gestor resume FT concedido, FT da meta e custo de resgate", () => {
  render(<VitrineEditorial openCare={null} />);
  fireEvent.change(document.querySelector('input[name="pledge"]')!, { target: { value: "Registrar a entrega." } });
  fireEvent.submit(document.querySelector('input[name="pledge"]')!.closest("form")!);
  const summary = screen.getByRole("list", { name: "Resumo da recompensa simulada" });
  expect(summary.textContent).toContain("FT concedido: 10 FT por participação.");
  expect(summary.textContent).toContain("FT da meta: 300 FT coletivos");
  expect(summary.textContent).toContain("ninguém gasta FT");
});

test("a explicação traz um caso por etapa, cada um com o seu limite", () => {
  render(<RadarFelicidade state={{ kind: "ready", reading: gameCampaignDemo }} benefitCount={count} now={now} />);
  fireEvent.click(screen.getByRole("button", { name: "Entender o Game da Felicidade" }));
  const dialog = screen.getByRole("dialog");
  for (const etapa of ["Mensurar", "Educar", "Transformar", "Evoluir"]) expect(within(dialog).getAllByText(etapa).length).toBeGreaterThan(0);
  expect(within(dialog).getAllByText(/^Limite:/).length).toBeGreaterThanOrEqual(4);
});

test("carrossel para quando o movimento reduzido é ligado durante a visita", async () => {
  const { DestaquesCarrossel } = await import("./DestaquesCarrossel");
  const { act } = await import("@testing-library/react");
  render(<DestaquesCarrossel items={offers.slice(0, 3)} />);
  const toggle = screen.getByRole("button", { name: /destaques$/ });
  if (toggle.getAttribute("aria-label") === "Retomar destaques") fireEvent.click(toggle);
  expect(toggle.getAttribute("aria-label")).toBe("Pausar destaques");
  await act(async () => {
    document.documentElement.classList.add("a11y-reduce-motion");
    await new Promise((r) => setTimeout(r, 0));
  });
  expect(toggle.getAttribute("aria-label")).toBe("Retomar destaques");
  document.documentElement.classList.remove("a11y-reduce-motion");
});

test("carrossel mantém a pausa enquanto foco ou ponteiro ainda estiver dentro", async () => {
  const { DestaquesCarrossel } = await import("./DestaquesCarrossel");
  render(<DestaquesCarrossel items={offers.slice(0, 3)} intervalMs={500} />);
  const carousel = screen.getByRole("region", { name: "Destaques da Lojinha" });
  const toggle = screen.getByRole("button", { name: /destaques$/ });
  if (toggle.getAttribute("aria-label") === "Retomar destaques") fireEvent.click(toggle);

  fireEvent.focus(screen.getByRole("button", { name: "Destaque anterior" }));
  fireEvent.pointerEnter(carousel);
  fireEvent.pointerLeave(carousel);
  await act(async () => new Promise((resolve) => setTimeout(resolve, 50)));
  expect(screen.getByRole("group", { name: "1 de 3" })).toBeTruthy();

  fireEvent.pointerEnter(carousel);
  fireEvent.blur(screen.getByRole("button", { name: "Destaque anterior" }), { relatedTarget: null });
  await act(async () => new Promise((resolve) => setTimeout(resolve, 50)));
  expect(screen.getByRole("group", { name: "1 de 3" })).toBeTruthy();
});

test("a microcopy do radar acompanha meta, oferta e entrega sem contradizer o número", async () => {
  const { radarCommitmentMessage, radarProgress } = await import("@/engine/game/game-radar");
  const progress = radarProgress(gameCampaignDemo)!;
  const messages = [
    radarCommitmentMessage({ ...gameCampaignDemo, commitment: "meta_em_andamento" }, progress),
    radarCommitmentMessage({ ...gameCampaignDemo, commitment: "meta_alcancada" }, { ...progress, reached: true }),
    radarCommitmentMessage({ ...gameCampaignDemo, commitment: "oferta_confirmada" }, { ...progress, reached: true }),
    radarCommitmentMessage({ ...gameCampaignDemo, commitment: "entrega_comprovada" }, { ...progress, reached: true }),
  ];
  expect(messages[0]).toBe("Faltam 60 FT para alcançar a meta.");
  expect(messages[1]).toContain("A oferta ainda não foi confirmada");
  expect(messages[2]).toContain("Oferta confirmada");
  expect(messages[2]).toContain("aguarda comprovação");
  expect(messages[3]).toBe("Entrega comprovada.");

  const belowTarget = { ...progress, reached: false };
  expect(radarCommitmentMessage({ ...gameCampaignDemo, commitment: "entrega_comprovada" }, belowTarget)).toContain("abaixo do alvo");
});

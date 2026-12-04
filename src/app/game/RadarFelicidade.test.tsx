/** @jsxImportSource react */
import { afterEach, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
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

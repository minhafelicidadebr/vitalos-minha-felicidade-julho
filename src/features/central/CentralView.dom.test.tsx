// DOM: sem sessão RH a Central mostra só a mensagem (nenhum mapa, biblioteca ou dado);
// com o contexto pronto, mostra o mapa Q1–Q5 com selos e a biblioteca filtrável.
import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { ENTERPRISE_GUIDE } from "@/domain/guide/enterprise-guide";
import type { GuideServerContext } from "@/lib/guide/guide-entry";
import { CENTRAL_DENIED_MESSAGE } from "@/lib/central/central-access";
import { CentralView, type CentralReady, type CentralViewState } from "./CentralView";

const context = (over: Partial<GuideServerContext> = {}): GuideServerContext => ({
  perspective: "rh",
  roleLabel: "RH",
  availableLenses: ["Q1"],
  activeStage: "Q1",
  tasks: [],
  grantedCapabilities: ["q1.preparacao"],
  environment: "local",
  ...over,
});
const ready = (over: Partial<GuideServerContext> = {}): CentralReady => ({
  ok: true,
  context: context(over),
  lenses: ENTERPRISE_GUIDE.lenses.map((l) => ({ lens: l.lens, title: l.title, instrument: l.instrument, question: l.question })),
  perspectives: ENTERPRISE_GUIDE.perspectives,
});

const NO_DATA: CentralViewState[] = [
  { kind: "checking" },
  { kind: "loading" },
  { kind: "no_session" },
  { kind: "not_rh" },
  { kind: "network_error" },
  { kind: "denied", category: "forbidden", message: CENTRAL_DENIED_MESSAGE },
  { kind: "denied", category: "unauthenticated", message: "Sessão inválida ou expirada. Entre novamente." },
];

describe("CentralView", () => {
  for (const state of NO_DATA) {
    test(`estado ${state.kind}${"category" in state ? `/${state.category}` : ""}: mensagem e nenhum dado`, () => {
      render(<CentralView state={state} nextStep={() => <p>cartão</p>} />);
      expect(screen.getByRole("heading", { level: 1, name: "Central de Implementação" })).toBeDefined();
      expect(screen.queryByRole("list", { name: "Etapas Q1 a Q5" })).toBeNull();
      expect(screen.queryByRole("list", { name: "Guias" })).toBeNull();
      expect(screen.queryByText("cartão")).toBeNull();
      expect(document.body.textContent).not.toContain("Disponível");
    });
  }

  test("sem sessão RH: a mensagem do papel aparece numa região anunciada", () => {
    const { container } = render(<CentralView state={{ kind: "not_rh" }} />);
    const live = container.querySelector("[aria-live='polite']")!;
    expect(live.textContent).toContain(CENTRAL_DENIED_MESSAGE);
  });

  test("pronto: mapa com cinco estações, selos do registro, coleta do Q1 separada e etapa ativa marcada", () => {
    render(<CentralView state={{ kind: "ready", data: ready() }} nextStep={() => <p>cartão</p>} />);
    expect(screen.getByText("cartão")).toBeDefined();
    const map = screen.getByRole("list", { name: "Etapas Q1 a Q5" });
    const items = within(map).getAllByRole("listitem");
    expect(items.length).toBe(5);
    expect(items[0]!.getAttribute("aria-current")).toBe("step");
    expect(items[0]!.textContent).toContain("Coleta oficial do COPSOQ II-Br");
    expect(items[0]!.textContent).toContain("Em liberação");
    expect(items[1]!.textContent).toContain("Disponível");
    expect(items[2]!.textContent).toContain("Exemplo educativo");
    for (const l of ENTERPRISE_GUIDE.lenses) expect(map.textContent).toContain(l.question);
  });

  test("biblioteca: começa no perfil da sessão e filtra por etapa e perfil, anunciando a contagem", () => {
    render(<CentralView state={{ kind: "ready", data: ready() }} />);
    const list = () => screen.queryByRole("list", { name: "Guias" });
    const titles = () => within(list()!).getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(titles()).toEqual(["Guia do RH: convidar sua equipe", "Guia da Jornada Empresarial (web, Q1 a Q5)"]);
    fireEvent.change(screen.getByLabelText("Perfil"), { target: { value: "" } });
    fireEvent.change(screen.getByLabelText("Etapa"), { target: { value: "Q5" } });
    expect(titles()).toEqual(["Guia da Jornada Empresarial (web, Q1 a Q5)", "Guia da Direção"]);
    expect(within(list()!).getByText("Em produção")).toBeDefined();
    fireEvent.change(screen.getByLabelText("Perfil"), { target: { value: "plataforma" } });
    expect(list()!.children.length).toBe(0);
    expect(screen.getByText("Nenhum guia com esse filtro.")).toBeDefined();
    expect(screen.getByText("Nenhum guia com esse filtro.").getAttribute("aria-live")).toBe("polite");
  });

  test("leitura parcial do servidor: aviso de que a ausência não está confirmada", () => {
    render(<CentralView state={{ kind: "ready", data: ready({ unavailable: "q2" }) }} />);
    expect(screen.getByText(/não confirma ausência/)).toBeDefined();
  });

  test("guia web abre pela rota; guia sem arquivo não oferece download", () => {
    render(<CentralView state={{ kind: "ready", data: ready() }} />);
    const link = screen.getByRole("link", { name: /Abrir o guia web/ });
    expect(link.getAttribute("href")).toBe("/guia-empresarial");
    expect(screen.queryByRole("link", { name: /Baixar o PDF/ })).toBeNull();
  });
});

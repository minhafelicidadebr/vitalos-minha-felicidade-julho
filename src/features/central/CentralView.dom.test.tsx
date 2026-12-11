// DOM: sem sessão a Central mostra só a mensagem (nenhum mapa, biblioteca ou dado); com o
// contexto pronto, mostra o mapa Q1–Q5 com selos e voz do perfil, e a biblioteca do perfil.
import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { ENTERPRISE_GUIDE } from "@/domain/guide/enterprise-guide";
import type { GuidePerspective } from "@/domain/guide/guide-types";
import type { GuideServerContext } from "@/lib/guide/guide-entry";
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
const ready = (over: Partial<GuideServerContext> = {}): CentralReady => {
  const p = over.perspective ?? "rh";
  return {
    ok: true,
    context: context(over),
    lenses: ENTERPRISE_GUIDE.lenses.map((l) => ({ lens: l.lens, title: l.title, instrument: l.instrument, question: l.question, voice: l.voices[p] })),
    perspectives: ENTERPRISE_GUIDE.perspectives,
  };
};
const guideTitles = () => {
  const list = screen.getByRole("list", { name: "Guias" });
  return within(list).queryAllByRole("heading", { level: 3 }).map((h) => h.textContent);
};

const NO_DATA: CentralViewState[] = [
  { kind: "checking" },
  { kind: "loading" },
  { kind: "no_session" },
  { kind: "network_error" },
  { kind: "denied", category: "forbidden", message: "Esta conta não está vinculada a uma organização." },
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
      expect(document.body.textContent).not.toContain("Para você");
    });
  }

  test("sem sessão: a mensagem aparece numa região anunciada", () => {
    const { container } = render(<CentralView state={{ kind: "no_session" }} />);
    expect(container.querySelector("[aria-live='polite']")!.textContent).toContain("Entre com a sua conta institucional");
  });

  test("pronto: mapa com cinco estações, selos do registro, coleta do Q1 separada e etapa ativa marcada", () => {
    render(<CentralView state={{ kind: "ready", data: ready() }} nextStep={() => <p>cartão</p>} />);
    expect(screen.getByText("cartão")).toBeDefined();
    const items = within(screen.getByRole("list", { name: "Etapas Q1 a Q5" })).getAllByRole("listitem");
    expect(items.length).toBe(5);
    expect(items[0]!.getAttribute("aria-current")).toBe("step");
    expect(items[0]!.textContent).toContain("Coleta oficial do COPSOQ II-Br");
    expect(items[0]!.textContent).toContain("Em liberação");
    expect(items[1]!.textContent).toContain("Disponível");
    expect(items[2]!.textContent).toContain("Exemplo educativo");
  });

  const EXPECTED: Record<string, string[]> = {
    rh: ["Guia do RH: convidar sua equipe", "Guia da Jornada Empresarial (web, Q1 a Q5)"],
    lideranca: ["Guia da Liderança", "Guia da Jornada Empresarial (web, Q1 a Q5)"],
    sst: ["Guia do Profissional SST", "Guia da Jornada Empresarial (web, Q1 a Q5)"],
    direcao: ["Guia da Jornada Empresarial (web, Q1 a Q5)", "Guia da Direção"],
    colaborador: ["Guia da Jornada Empresarial (web, Q1 a Q5)", "Guia do Colaborador"],
    plataforma: [],
  };
  for (const [p, titles] of Object.entries(EXPECTED)) {
    test(`perfil ${p}: só os próprios guias e a própria voz em cada estação`, () => {
      const perspective = p as GuidePerspective;
      render(<CentralView state={{ kind: "ready", data: ready({ perspective }) }} />);
      expect(guideTitles()).toEqual(titles);
      expect(screen.queryByLabelText("Perfil")).toBeNull();
      const items = within(screen.getByRole("list", { name: "Etapas Q1 a Q5" })).getAllByRole("listitem");
      ENTERPRISE_GUIDE.lenses.forEach((l, i) => {
        const own = l.voices[perspective];
        if (own) expect(items[i]!.textContent).toContain(own);
        for (const [other, voice] of Object.entries(l.voices))
          if (other !== perspective && voice && voice !== own) expect(items[i]!.textContent?.includes(voice), `${l.lens}/${other}`).toBe(false);
      });
    });
  }

  test("biblioteca: filtro por etapa dentro do perfil, com contagem anunciada", () => {
    render(<CentralView state={{ kind: "ready", data: ready() }} />);
    fireEvent.change(screen.getByLabelText("Etapa"), { target: { value: "Q5" } });
    expect(guideTitles()).toEqual(["Guia da Jornada Empresarial (web, Q1 a Q5)"]);
    expect(screen.getByText("1 guia com esse filtro.").getAttribute("aria-live")).toBe("polite");
  });

  test("leitura parcial do servidor: aviso de que a ausência não está confirmada", () => {
    render(<CentralView state={{ kind: "ready", data: ready({ unavailable: "q2" }) }} />);
    expect(screen.getByText(/não confirma ausência/)).toBeDefined();
  });

  test("guia web abre pela rota", () => {
    render(<CentralView state={{ kind: "ready", data: ready() }} />);
    expect(screen.getByRole("link", { name: /Abrir o guia web/ }).getAttribute("href")).toBe("/guia-empresarial");
  });
});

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
    lenses: ENTERPRISE_GUIDE.lenses.map((l) => ({
      lens: l.lens,
      title: l.title,
      instrument: l.instrument,
      question: l.question,
      voice: l.voices[p],
    })),
    perspectives: ENTERPRISE_GUIDE.perspectives,
  };
};
const guideTitles = () => {
  const list = screen.getByRole("list", { name: "Guias" });
  return within(list)
    .queryAllByRole("heading", { level: 3 })
    .map((h) => h.textContent);
};

const NO_DATA: CentralViewState[] = [
  { kind: "checking" },
  { kind: "loading" },
  { kind: "no_session" },
  { kind: "network_error" },
  {
    kind: "denied",
    category: "forbidden",
    message: "Esta conta não está vinculada a uma organização.",
  },
  {
    kind: "denied",
    category: "unauthenticated",
    message: "Sessão inválida ou expirada. Entre novamente.",
  },
];

describe("CentralView", () => {
  for (const state of NO_DATA) {
    test(`estado ${state.kind}${"category" in state ? `/${state.category}` : ""}: mensagem e nenhum dado`, () => {
      render(<CentralView state={state} nextStep={() => <p>cartão</p>} />);
      expect(
        screen.getByRole("heading", { level: 1, name: "Central de Implementação" }),
      ).toBeDefined();
      expect(screen.queryByRole("list", { name: "Etapas Q1 a Q5" })).toBeNull();
      expect(screen.queryByRole("list", { name: "Guias" })).toBeNull();
      expect(screen.queryByText("cartão")).toBeNull();
      expect(document.body.textContent).not.toContain("Disponível");
      expect(document.body.textContent).not.toContain("Para você");
    });
  }

  test("sem sessão: a mensagem aparece numa região anunciada", () => {
    const { container } = render(<CentralView state={{ kind: "no_session" }} />);
    expect(container.querySelector("[aria-live='polite']")!.textContent).toContain(
      "Entre com a sua conta institucional",
    );
  });

  test("pronto: mapa com cinco estações, selos do registro, coleta do Q1 separada e etapa ativa marcada", () => {
    render(<CentralView state={{ kind: "ready", data: ready() }} nextStep={() => <p>cartão</p>} />);
    expect(screen.getByText("cartão")).toBeDefined();
    const items = Array.from(
      screen.getByRole("list", { name: "Etapas Q1 a Q5" }).children,
    ) as HTMLElement[];
    expect(items.length).toBe(5);
    expect(items[0]!.getAttribute("aria-current")).toBe("step");
    expect(items[0]!.textContent).toContain("Coleta oficial do COPSOQ II-Br");
    expect(items[0]!.textContent).toContain("Em liberação");
    expect(items[1]!.textContent).toContain("Disponível");
    expect(items[2]!.textContent).toContain("Exemplo educativo");
  });

  const J = "Guia da Jornada Empresarial (web, Q1 a Q5)";
  const M = "Guia-mestre: jornada entre perfis";
  const EXPECTED: Record<string, string[]> = {
    rh: [
      "Guia do RH Admin: conduzir o ciclo",
      "Guia do RH: convidar sua equipe",
      "Guia do CHRO",
      M,
      J,
    ],
    lideranca: ["Guia da Liderança", M, J],
    sst: ["Guia do Profissional SST", M, J],
    direcao: ["Guia do C-Level", M, J],
    colaborador: ["Guia do Colaborador", "Guia do Membro da CIPA", "Guia do Embaixador", M, J],
    plataforma: ["Guia dos papéis especiais", M],
  };

  for (const [p, titles] of Object.entries(EXPECTED)) {
    test(`perfil ${p}: só os próprios guias e a própria voz em cada estação`, () => {
      const perspective = p as GuidePerspective;
      render(<CentralView state={{ kind: "ready", data: ready({ perspective }) }} />);
      expect(guideTitles()).toEqual(titles);
      expect(screen.queryByLabelText("Perfil")).toBeNull();
      const items = Array.from(
        screen.getByRole("list", { name: "Etapas Q1 a Q5" }).children,
      ) as HTMLElement[];
      ENTERPRISE_GUIDE.lenses.forEach((l, i) => {
        const own = l.voices[perspective];
        if (own) expect(items[i]!.textContent).toContain(own);
        for (const [other, voice] of Object.entries(l.voices))
          if (other !== perspective && voice && voice !== own)
            expect(items[i]!.textContent?.includes(voice), `${l.lens}/${other}`).toBe(false);
      });
    });
  }

  test("biblioteca: filtro por etapa dentro do perfil, com contagem anunciada", () => {
    render(<CentralView state={{ kind: "ready", data: ready() }} />);
    fireEvent.change(screen.getByLabelText("Etapa"), { target: { value: "Q5" } });
    expect(guideTitles()).toEqual([
      "Guia do RH Admin: conduzir o ciclo",
      "Guia do CHRO",
      "Guia-mestre: jornada entre perfis",
      "Guia da Jornada Empresarial (web, Q1 a Q5)",
    ]);
    expect(screen.getByText("4 guias com esse filtro.").getAttribute("aria-live")).toBe("polite");
  });

  test("leitura parcial do servidor: aviso de que a ausência não está confirmada", () => {
    render(<CentralView state={{ kind: "ready", data: ready({ unavailable: "q2" }) }} />);
    expect(screen.getByText(/não confirma ausência/)).toBeDefined();
  });

  test("guia web abre pela rota; com PDFs ainda pendentes, nenhum 'Baixar PDF' aparece", () => {
    render(<CentralView state={{ kind: "ready", data: ready() }} />);
    expect(screen.getByRole("link", { name: /Abrir o guia web/ }).getAttribute("href")).toBe(
      "/guia-empresarial",
    );
    expect(screen.queryAllByRole("link", { name: /Baixar PDF/ })).toEqual([]);
  });
});

test("FlorêncIA explica a operação sem duplicar o botão e descarta a orientação anterior", () => {
  const view = (operation: NonNullable<GuideServerContext["operation"]>) => (
    <CentralView state={{ kind: "ready", data: ready({ operation }) }} />
  );
  const ui = render(
    view({
      signal: "available",
      reason: "Publicação confirmada",
      action: { label: "Analisar", href: "/ivo-integral/q2" },
    }),
  );
  const panel = within(screen.getByRole("region", { name: "FlorêncIA" }));
  fireEvent.click(panel.getByRole("button", { name: "Como me preparar?" }));
  expect(panel.getByText(/prioridade coletiva/)).toBeTruthy();
  expect(panel.queryByRole("link")).toBeNull();
  ui.rerender(view({ signal: "protected", reason: "Leitura protegida", action: null }));
  expect(screen.queryByText(/prioridade coletiva/)).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Por que aguardar?" }));
  expect(screen.getByText(/cruzar recortes/)).toBeTruthy();
});

test("orientação por perfil conecta prática e guia sem transportar a tarefa", () => {
  const state = ready({
    perspective: "colaborador",
    activeStage: "Q2",
    availableLenses: ["Q2"],
    operation: { signal: "idle", reason: "Sem tarefa", action: null },
  });
  const ui = render(<CentralView state={{ kind: "ready", data: state }} />);
  const panel = within(screen.getByRole("region", { name: "FlorêncIA" }));
  fireEvent.click(panel.getByText("Onde posso estudar?"));
  expect(panel.getByText("Estudar Q2 no guia do meu perfil").getAttribute("href")).toBe(
    "/ivo-integral/guia?etapa=Q2&perfil=colaborador",
  );
  fireEvent.click(panel.getByText("Quero praticar"));
  expect(panel.getByText("Escuta")).toBeTruthy();
  ui.rerender(<CentralView state={{ kind: "network_error" }} />);
  expect(screen.queryByRole("region", { name: "FlorêncIA" })).toBeNull();
});

test("filtro de capacitação respeita a etapa e não sugere homologação por padrão", () => {
  const view = render(
    <CentralView state={{ kind: "ready", data: ready({ environment: "hml_staging" }) }} />,
  );
  expect(screen.getByText(/Homologação · Guias/)).toBeTruthy();
  const toggle = screen.getByRole("button", { name: /Filtrar pela etapa atual/ });
  fireEvent.click(toggle);
  expect((screen.getByLabelText("Etapa") as HTMLSelectElement).value).toBe("Q1");
  fireEvent.click(toggle);
  expect((screen.getByLabelText("Etapa") as HTMLSelectElement).value).toBe("");
  view.rerender(
    <CentralView
      state={{ kind: "ready", data: ready({ environment: "indefinido", availableLenses: [] }) }}
    />,
  );
  expect(screen.queryByRole("button", { name: /Filtrar pela etapa atual/ })).toBeNull();
  expect(screen.getByText(/Ambiente não confirmado/)).toBeTruthy();
});

test("a origem e o ensaio não replicam dados da operação e somem ao mudar o estado", async () => {
  const practice = await projectPractice(
    context({
      activeStage: "Q2",
      availableLenses: ["Q2"],
      operation: { signal: "idle", reason: "", action: null },
    }),
  );
  const view = (signal: "idle" | "error") => (
    <CentralView
      state={{
        kind: "ready",
        data: {
          ...ready({
            activeStage: "Q2",
            availableLenses: ["Q2"],
            operation: { signal, reason: "Detalhe exclusivo do cartão", action: null },
          }),
          practice,
        },
      }}
    />
  );
  const ui = render(view("idle"));
  const panel = () => within(screen.getByRole("region", { name: "FlorêncIA" }));
  fireEvent.click(panel().getByText("Por que recebi esta orientação?"));
  expect(panel().getByText(/não indicou tarefa/)).toBeTruthy();
  expect(panel().queryByText(/Detalhe exclusivo/)).toBeNull();
  fireEvent.click(panel().getByText("Ensaiar uma situação"));
  expect(panel().getByText(/Um setor pede/)).toBeTruthy();
  expect(panel().queryByRole("link")).toBeNull();
  ui.rerender(view("error"));
  expect(panel().queryByText("Ensaiar uma situação")).toBeNull();
  expect(panel().queryByText(/Um setor pede/)).toBeNull();
  fireEvent.click(panel().getByText("Por que recebi esta orientação?"));
  expect(panel().getByText(/resultado permanece desconhecido/)).toBeTruthy();
});

test("sem etapa confirmada, a orientação não oferece ensaio", () => {
  const data = ready({
    activeStage: null,
    operation: { signal: "idle", reason: "Sem tarefa", action: null },
  });
  render(<CentralView state={{ kind: "ready", data }} />);
  expect(screen.queryByText("Ensaiar uma situação")).toBeNull();
});

import { projectPractice } from "@/lib/central/practice.server";

for (const [perspective, expected] of [
  ["rh", "andamento coletivo autorizado"],
  ["lideranca", "data para avaliar o efeito"],
  ["sst", "confirmação do encaminhamento"],
  ["colaborador", "disponível amanhã"],
  ["direcao", "mudança de cobertura"],
] as const) {
  test(perspective + " · ensaio dá pistas por escolha e descarta tentativas ao sair", async () => {
    const activeStage = perspective === "sst" ? "Q1" : "Q2";
    const data = ready({
      activeStage,
      availableLenses: [activeStage],
      perspective,
      operation: { signal: "idle", reason: "Sem tarefa", action: null },
    });
    data.practice = await projectPractice(data.context);
    const exercise = data.practice!.content.transfer;
    render(<CentralView state={{ kind: "ready", data }} />);
    const panel = within(screen.getByRole("region", { name: "FlorêncIA" }));
    const click = (name: string) => fireEvent.click(panel.getByRole("button", { name }));
    click("Ensaiar uma situação");
    const status = () => panel.getByRole("status").textContent;
    expect(status()).toBe("");
    expect(exercise.choices[exercise.correct]).toContain(expected);
    const wrong = exercise.choices.map((_, i) => i).filter((i) => i !== exercise.correct);
    expect(new Set(wrong.map((i) => exercise.hints[i])).size).toBe(2);
    for (const i of wrong) {
      click(exercise.choices[i]);
      expect(exercise.hints[i].length).toBeGreaterThan(10);
      expect(status()).toContain(exercise.hints[i]);
      expect(status()).not.toContain(exercise.why);
    }
    click(exercise.choices[exercise.correct]);
    expect(status()).toContain("após revisar");
    expect(status()).toContain(exercise.why);
    click("Ensaiar uma situação");
    click("Ensaiar uma situação");
    expect(status()).toBe("");
    click(exercise.choices[exercise.correct]);
    expect(status()).toContain("primeira tentativa");
    expect(panel.queryByRole("link")).toBeNull();
  });
}

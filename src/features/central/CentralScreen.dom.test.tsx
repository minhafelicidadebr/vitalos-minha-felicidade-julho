// DOM: "Ver como…" (modo demonstração). Só aparece quando o servidor entregou as vozes de
// demonstração; ligado, o selo fica sempre visível, nenhuma chamada nova acontece e nenhum
// CTA operacional é renderizado; desligado, volta aos dados reais da sessão.
import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { ENTERPRISE_GUIDE } from "@/domain/guide/enterprise-guide";
import type { GuidePerspective } from "@/domain/guide/guide-types";
import type { CentralDemoVoices, CentralOutcome } from "@/lib/central/central-context.server";
import { allAvailabilityEntries, type GuideServerContext } from "@/lib/guide/guide-entry";
import { CentralScreen } from "./CentralScreen";
import { DEMO_ORG, DEMO_PERSPECTIVES, DEMO_SEAL } from "./central-demo";

const SESSION = { roleId: "PLATFORM_ADMIN", source: "session" as const };
const outcome = (
  perspective: GuidePerspective,
  over: Partial<GuideServerContext> = {},
): CentralOutcome => ({
  ok: true,
  context: {
    perspective,
    roleLabel: "Plataforma",
    availableLenses: ["Q1"],
    activeStage: "Q1",
    tasks: [],
    grantedCapabilities: ["q1.preparacao"],
    environment: "local",
    ...over,
  },
  lenses: ENTERPRISE_GUIDE.lenses.map((l) => ({
    lens: l.lens,
    title: l.title,
    instrument: l.instrument,
    question: l.question,
  })),
  perspectives: ENTERPRISE_GUIDE.perspectives,
  ...(perspective === "plataforma"
    ? {
        demoVoices: Object.fromEntries(
          ENTERPRISE_GUIDE.lenses.map((l) => [l.lens, l.voices]),
        ) as CentralDemoVoices,
      }
    : {}),
});
const CTA_LABELS = allAvailabilityEntries().flatMap((e) => (e.ctaLabel ? [e.ctaLabel] : []));

let fetchCalls = 0;
const realFetch = globalThis.fetch;
beforeEach(() => {
  fetchCalls = 0;
  globalThis.fetch = (async () => {
    fetchCalls++;
    throw new Error("nenhuma chamada de rede esperada");
  }) as unknown as typeof fetch;
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

describe("CentralScreen · Ver como… (demonstração)", () => {
  test("sessão comum: sem alternador nem selo de demonstração", async () => {
    render(
      <CentralScreen
        role={{ roleId: "RH_ADMIN", source: "session" }}
        load={async () => outcome("rh")}
      />,
    );
    await screen.findByRole("list", { name: "Etapas Q1 a Q5" });
    expect(screen.queryByLabelText("Ver como…")).toBeNull();
    expect(document.body.textContent).not.toContain(DEMO_SEAL);
  });

  test("sem sessão: nada é carregado e não há alternador", async () => {
    let calls = 0;
    render(
      <CentralScreen
        role={{ roleId: "RH_ADMIN", source: "demo" }}
        load={async () => {
          calls++;
          return outcome("plataforma");
        }}
      />,
    );
    await screen.findByText("Entre com a sua conta institucional");
    expect(calls).toBe(0);
    expect(screen.queryByLabelText("Ver como…")).toBeNull();
  });

  test("cada perfil na demonstração: selo presente, zero chamadas, nenhum CTA operacional, voz do perfil", async () => {
    let calls = 0;
    render(
      <CentralScreen
        role={SESSION}
        load={async () => {
          calls++;
          return outcome("plataforma");
        }}
      />,
    );
    const select = await screen.findByLabelText("Ver como…");
    expect(calls).toBe(1);

    for (const p of DEMO_PERSPECTIVES) {
      fireEvent.change(select, { target: { value: p } });
      const seal = await screen.findByTestId("central-demo-seal");
      expect(seal.textContent).toContain(DEMO_SEAL);
      expect(seal.textContent).toContain(DEMO_ORG);
      for (const label of CTA_LABELS)
        expect(screen.queryByRole("link", { name: label }), `${p}/${label}`).toBeNull();
      const primaries = document.querySelectorAll("[data-primary='true']");
      for (const a of primaries) expect(a.textContent).toBe("Estudar este passo");
      // Nenhum selo "Disponível" na demonstração: o ambiente fictício nunca é verificado.
      expect(
        within(screen.getByRole("list", { name: "Etapas Q1 a Q5" })).queryByText("Disponível"),
      ).toBeNull();
      const firstVoice = ENTERPRISE_GUIDE.lenses[0]!.voices[p];
      if (firstVoice)
        expect(screen.getByRole("list", { name: "Etapas Q1 a Q5" }).textContent).toContain(
          firstVoice,
        );
    }
    expect(calls).toBe(1);
    expect(fetchCalls).toBe(0);
  });

  test("RH na demonstração vê a tarefa fictícia com 'Estudar este passo', nunca a tela operacional", async () => {
    render(<CentralScreen role={SESSION} load={async () => outcome("plataforma")} />);
    fireEvent.change(await screen.findByLabelText("Ver como…"), { target: { value: "rh" } });
    expect(
      await screen.findByRole("heading", { name: "Encaminhar a preparação ao SST designado" }),
    ).toBeDefined();
    expect(screen.getByRole("link", { name: "Estudar este passo" }).getAttribute("href")).toBe(
      "/ivo-integral/guia?etapa=Q1&perfil=rh",
    );
  });

  test("desligar volta aos dados reais da sessão sem nova chamada", async () => {
    let calls = 0;
    render(
      <CentralScreen
        role={SESSION}
        load={async () => {
          calls++;
          return outcome("plataforma");
        }}
      />,
    );
    const select = await screen.findByLabelText("Ver como…");
    fireEvent.change(select, { target: { value: "lideranca" } });
    await screen.findByTestId("central-demo-seal");
    fireEvent.change(select, { target: { value: "" } });
    await waitFor(() => expect(screen.queryByTestId("central-demo-seal")).toBeNull());
    expect(screen.getByText("Plataforma", { selector: "span" })).toBeDefined();
    expect(calls).toBe(1);
    expect(fetchCalls).toBe(0);
  });
});

test("perfil divergente não abre a Central e uma resposta atrasada não restaura o perfil antigo", async () => {
  let finish!: (value: CentralOutcome) => void;
  const pending = new Promise<CentralOutcome>((resolve) => {
    finish = resolve;
  });
  const ui = render(<CentralScreen role={SESSION} load={() => pending} />);
  const rh = { roleId: "RH_ADMIN", source: "session" as const };
  let calls = 0;
  ui.rerender(
    <CentralScreen
      role={rh}
      load={async () =>
        ++calls === 1 ? outcome("plataforma") : outcome("rh", { roleLabel: "RH" })
      }
    />,
  );
  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(screen.queryByText("Ver como…")).toBeNull();
  fireEvent.click(screen.getByText("Consultar novamente"));
  await screen.findByText(/Você vê a Central/);
  finish(outcome("plataforma"));
  await pending;
  expect(screen.queryByText("Ver como…")).toBeNull();
  expect(screen.getByText(/Você vê a Central/).textContent).toContain("RH");
});

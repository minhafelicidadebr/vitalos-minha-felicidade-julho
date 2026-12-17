/** @jsxImportSource react */
// Composição Academia × eixo empresarial: origem, minuta, confirmação e destino. Dados sintéticos.
import { afterEach, describe, expect, test } from "bun:test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { deriveAcademiaContext, signalFromContext } from "../../engine/learning/academia-context";
import {
  candidateToProposal,
  proposalDestination,
  type AcademiaCandidate,
} from "../../engine/learning/academia-proposal";
import { AcademiaOriginPanel } from "./AcademiaInstitutionPanels";
import { ACADEMIA_FACTOR_LINKS, resolveFactorLinks } from "../../engine/learning/factor-links";
import { DemoAgirDraft } from "./LabRecommendation";
import { describePracticeOrigin } from "./practice-provenance";
import enterprisePack from "../../domain/packs/enterprise/enterprise.pack.json";
import { navForRole, type NavItemDef } from "../../engine/rbac/rbac";
import type { DomainPack } from "../../engine/pack/pack-types";
import type { AcademiaInstitution } from "./useAcademiaInstitution";

afterEach(cleanup);

const FACTOR = "Fator sintético de teste";
const plans = [
  {
    status: "active" as const,
    actions: [
      {
        id: "a1",
        rank: 1,
        status: "em_execucao" as const,
        dueOn: "2026-12-20",
        source: { waveId: "w1", cohortId: "c1", factorId: "f1", factorName: FACTOR },
      },
    ],
  },
];

const sent: AcademiaCandidate[] = [];
function ready(role: string, options: { link?: boolean; fail?: string } = {}): AcademiaInstitution {
  const context = deriveAcademiaContext({ role, plans });
  const { links, synthetic } = resolveFactorLinks({
    dev: true,
    hostname: "localhost",
    syntheticFactor: options.link ? FACTOR : undefined,
  });
  return {
    status: "ready",
    context,
    suggestion: signalFromContext(context, role, links),
    syntheticLink: synthetic,
    validate: async (minuta) => {
      sent.push(minuta);
      if (options.fail) return { ok: false, category: "role", error: options.fail };
      return {
        ok: true,
        persisted: false,
        destino: proposalDestination(role)!,
        proposta: candidateToProposal(minuta)!,
      };
    },
  };
}

const draft = (institution: AcademiaInstitution, extra = {}) => (
  <DemoAgirDraft
    lens="q2"
    review="Após a primeira devolutiva combinada"
    onBack={() => {}}
    origin="self-selected"
    institution={institution}
    {...extra}
  />
);
const confirmName = "Confirmar e validar proposta";

describe("vínculo fator–tema", () => {
  test("produção vazia; o sintético só vale em desenvolvimento e localhost", () => {
    expect(ACADEMIA_FACTOR_LINKS).toEqual({});
    for (const env of [
      { dev: false, hostname: "localhost", syntheticFactor: FACTOR },
      { dev: true, hostname: "app.exemplo.com", syntheticFactor: FACTOR },
      { dev: true, hostname: "localhost" },
    ])
      expect(resolveFactorLinks(env)).toEqual({ links: {}, synthetic: false });
  });

  test("com vínculo a origem aparece marcada como sintética; sem vínculo não há recomendação", () => {
    render(
      <AcademiaOriginPanel
        institution={ready("RH_ADMIN", { link: true })}
        onPracticeFromReading={() => {}}
      />,
    );
    expect(screen.getByText(/VÍNCULO SINTÉTICO DE TESTE/)).toBeTruthy();
    expect(screen.getByText(/Origem: lp-/)).toBeTruthy();
    cleanup();
    render(
      <AcademiaOriginPanel institution={ready("RH_ADMIN")} onPracticeFromReading={() => {}} />,
    );
    expect(screen.getByText(/Não há vínculo validado/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Praticar o caso ligado/ })).toBeNull();
  });

  test("falha de leitura não vira ausência de leitura e permite tentar de novo", () => {
    let retries = 0;
    render(
      <AcademiaOriginPanel
        institution={{ status: "unavailable", message: "Falhou.", retry: () => retries++ }}
        onPracticeFromReading={() => {}}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain(
      "Isso não significa que não exista leitura",
    );
    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(retries).toBe(1);
  });
});

describe("minuta, confirmação e destino", () => {
  test("o papel da sessão define o destino e a origem acompanha a minuta", async () => {
    for (const [role, label, destino] of [
      ["COLABORADOR", /Encaminhar para revisão/, "encaminhar_para_revisao"],
      ["LIDER_EQUIPE", /Revisar e vincular/, "revisar_e_vincular"],
    ] as const) {
      sent.length = 0;
      render(draft(ready(role), { studioRole: "rh" }));
      expect(screen.getByText(label)).toBeTruthy();
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: confirmName }));
      });
      expect(screen.getByRole("status").textContent).toContain(destino);
      expect(screen.getByRole("status").textContent).toContain("Nada foi gravado");
      expect(sent[0]).toMatchObject({
        origemDaPratica: "escolha_livre",
        estudoId: "plano-se-entao",
      });
      cleanup();
    }
  });

  test("SST e sessão demonstrativa não confirmam", () => {
    render(draft(ready("SST_PROFISSIONAL")));
    expect(screen.queryByRole("button", { name: confirmName })).toBeNull();
    expect(screen.getByText(/Somente explorar/)).toBeTruthy();
    cleanup();
    render(draft({ status: "demo" }));
    expect(screen.queryByRole("button", { name: confirmName })).toBeNull();
    expect(screen.getByText(/minuta didática/)).toBeTruthy();
  });

  test("rejeição e campo inválido mantêm a minuta editável; editar apaga o resultado", async () => {
    render(draft(ready("RH_ADMIN", { fail: "Recusado pelo servidor." })));
    const field = screen.getByLabelText("Teste proposto") as HTMLTextAreaElement;
    fireEvent.change(field, { target: { value: "Teste editado pela pessoa." } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: confirmName }));
    });
    expect(screen.getByRole("alert").textContent).toBe("Recusado pelo servidor.");
    expect(field.value).toBe("Teste editado pela pessoa.");
    fireEvent.change(field, { target: { value: "" } });
    expect(screen.getByRole("alert").textContent).toContain("teste proposto");
    expect((screen.getByRole("button", { name: confirmName }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  test("Escape volta à missão", () => {
    let back = 0;
    render(draft({ status: "demo" }, { onBack: () => back++ }));
    fireEvent.keyDown(screen.getByLabelText("Teste proposto"), { key: "Escape" });
    expect(back).toBe(1);
  });
});

describe("estados do contexto e referência da leitura", () => {
  const panel = (institution: AcademiaInstitution) =>
    render(<AcademiaOriginPanel institution={institution} onPracticeFromReading={() => {}} />);

  test("Q2 sem habilitação, sem leitura, publicada e sintética são estados diferentes", () => {
    panel({ status: "not_enabled" });
    expect(screen.getByText("Q2 ainda não habilitado")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Tentar de novo" })).toBeNull();
    cleanup();
    const empty = ready("RH_ADMIN") as Extract<AcademiaInstitution, { status: "ready" }>;
    panel({ ...empty, context: deriveAcademiaContext({ role: "RH_ADMIN", plans: [] }) });
    expect(screen.getByText("Sem leitura elegível")).toBeTruthy();
    cleanup();
    panel(ready("RH_ADMIN"));
    expect(screen.getByText("Leitura institucional autorizada")).toBeTruthy();
    cleanup();
    panel(ready("RH_ADMIN", { link: true }));
    expect(screen.getByText("Contexto sintético de teste")).toBeTruthy();
  });

  test("a referência acompanha só a prática motivada pela leitura", async () => {
    sent.length = 0;
    render(
      draft(ready("RH_ADMIN"), {
        origin: "curated",
        context: { kind: "published-reading", reference: "lp-0123abcd" },
      }),
    );
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: confirmName }));
    });
    expect(sent[0]?.referenciaDaLeitura).toBe("lp-0123abcd");
    cleanup();
    sent.length = 0;
    render(
      draft(ready("RH_ADMIN"), {
        context: { kind: "published-reading", reference: "lp-0123abcd" },
      }),
    );
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: confirmName }));
    });
    expect(sent[0]).not.toHaveProperty("referenciaDaLeitura");
  });
});

describe("SST explora a Academia", () => {
  const items = enterprisePack.navigation as unknown as NavItemDef[];
  const menu = (role: string) =>
    navForRole(enterprisePack as unknown as DomainPack, role).map((i) => [i.id, i.label]);

  test("menu do SST: Academia Viva e Preparação técnica do Q1; outros papéis sem mudança", () => {
    expect(menu("SST_PROFISSIONAL")).toContainEqual(["academy", "Academia Viva"]);
    expect(menu("SST_PROFISSIONAL")).toContainEqual(["q1_technical", "Preparação técnica do Q1"]);
    expect(menu("RH_ADMIN")).toContainEqual(["academy", "Academia do Florescimento"]);
    expect(menu("RH_ADMIN").map(([id]) => id)).not.toContain("q1_technical");
    expect(items.find((i) => i.id === "academy")?.roles).not.toContain("CIPA_MEMBRO");
  });

  test("cada origem tem o seu significado", () => {
    const label = (
      o: Parameters<typeof describePracticeOrigin>[0],
      c?: Parameters<typeof describePracticeOrigin>[1],
    ) => describePracticeOrigin(o, c).label;
    expect(label("curated")).toContain("Leitura fictícia");
    expect(label("curated", { kind: "institutional-editorial" })).toBe(
      "Curadoria por perfil · Caso fictício",
    );
    expect(label("curated", { kind: "published-reading", reference: "lp-0000000a" })).toBe(
      "Prática aberta a partir de leitura publicada",
    );
    expect(label("curated", { kind: "synthetic-reading", reference: "lp-0000000a" })).toContain(
      "sintético de teste",
    );
    expect(
      label("self-selected", { kind: "published-reading", reference: "lp-0000000a" }),
    ).toContain("Escolhido por você");
    expect(label("trail", { kind: "institutional-editorial" })).toContain("Continuação da trilha");
  });
});

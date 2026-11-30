import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { buildQ5EvidenceContract, type Q5Record } from "@/engine/q5/q5-evidence-contract";
import { Q5SynthesisPanel } from "./Q5SynthesisPanel";

const empty = buildQ5EvidenceContract({
  cycleKey: "2026-T4",
  generatedAt: "2026-12-01T00:00:00Z",
  records: [],
});
const rec = (o: Partial<Q5Record>): Q5Record => ({
  id: "r",
  phase: "execution",
  statement: "Ação sobre Bem-Estar: em execução.",
  origin: { lens: "Q2", source: "plano de ação", reference: "x" },
  period: { from: "2026-10-15T00:00:00Z", to: null },
  coverage: { kind: "organization_record" },
  ...o,
});
const none = { count: 0, latest: null };

describe("Q5SynthesisPanel", () => {
  test("sem registros: explica e aponta o próximo passo; efeito, mudança e aprendizagem dizem 'Ainda não avaliado'", () => {
    render(<Q5SynthesisPanel contract={empty} learning={none} proposals={[]} />);
    expect(screen.getByText("Ainda não há registros neste ciclo.")).toBeTruthy();
    expect(screen.getAllByText("Ainda não avaliado").length).toBe(1);
    expect(screen.getByText("Sem comparação disponível")).toBeTruthy();
    expect(screen.getAllByText("Sem registro").length).toBe(3);
    expect(screen.getByText(/Efeito não avaliado/)).toBeTruthy();
  });

  test("execução aparece com origem e data, separada do efeito", () => {
    const c = buildQ5EvidenceContract({
      cycleKey: "2026-T4",
      generatedAt: "x",
      records: [rec({})],
    });
    render(
      <Q5SynthesisPanel
        contract={c}
        learning={{ count: 2, latest: "2026-10-21T10:00:00Z" }}
        proposals={[]}
      />,
    );
    expect(screen.getByText(/plano de ação · 15\/10\/2026/)).toBeTruthy();
    expect(screen.getByText(/2 registro\(s\) de aprendizagem/)).toBeTruthy();
    expect(screen.getByText(/Efeito não avaliado/)).toBeTruthy();
  });

  test("leitura protegida some sem número e vira aviso", () => {
    const c = buildQ5EvidenceContract({
      cycleKey: "2026-T4",
      generatedAt: "x",
      records: [
        rec({
          id: "k",
          phase: "observed_change",
          coverage: { kind: "cohort_reading", participants: 3 },
        }),
      ],
    });
    render(<Q5SynthesisPanel contract={c} learning={none} proposals={[]} />);
    expect(screen.getByText(/1 leitura\(s\) ficaram protegidas/)).toBeTruthy();
    expect(screen.getByText("Leitura protegida")).toBeTruthy();
    expect(document.body.textContent).not.toContain("3 participa");
  });

  test("proposta traz decisão, revisão e 'Ainda não definido' no que falta", () => {
    render(
      <Q5SynthesisPanel
        contract={empty}
        learning={none}
        proposals={[
          {
            actionId: "a",
            factorName: "Bem-Estar",
            cohortLabel: null,
            decision: "ajustar",
            rationale: "Foi interrompida.",
            owner: null,
            reviewOn: "2026-12-15",
            observe: null,
          },
        ]}
      />,
    );
    expect(screen.getByText("Ajustar")).toBeTruthy();
    expect(screen.getByText("15/12/2026")).toBeTruthy();
    expect(screen.getAllByText("Ainda não definido").length).toBe(2);
    expect(screen.getByText(/ainda não tem suporte de gravação/)).toBeTruthy();
  });
});

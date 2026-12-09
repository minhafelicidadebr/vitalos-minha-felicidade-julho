/** @jsxImportSource react */
import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MTE_FACTORS_DRAFT } from "@/domain/nr1/mte-factors.draft";
import {
  ONDA1_COVERAGE,
  ONDA1_DIMENSIONS,
  ONDA1_EVIDENCE,
  ONDA1_GROUPS,
  ONDA1_GROUP_LABEL,
  ONDA1_REVIEWS,
} from "@/domain/nr1/q1-nr1-onda1.fixtures";
import { syntheticQ1FeedbackExamples } from "@/domain/survey/q1-synthetic-feedback";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";
import { Q1FormativeFeedback } from "./Q1FormativeFeedback";
import { Q1Onda1Workspace, type Onda1Data } from "./Q1Onda1Workspace";

afterEach(cleanup);

const data: Onda1Data = {
  inventory: {
    groups: ONDA1_GROUPS,
    dimensionIds: ONDA1_DIMENSIONS,
    registry: NR1_CROSSWALK,
    evidence: ONDA1_EVIDENCE,
    reviews: ONDA1_REVIEWS,
    factors: MTE_FACTORS_DRAFT,
  },
  coverage: ONDA1_COVERAGE,
  groupLabel: ONDA1_GROUP_LABEL,
  feedback: syntheticQ1FeedbackExamples.available,
};

const SEMAFORO = /verde|amarelo|vermelho|semáforo/i;

describe("E5 · devolutiva formativa por papel (fixtures sintéticas)", () => {
  const cases = [
    { role: "Trabalhador", inSentence: "o trabalhador", next: /indique, pelo canal de retorno/, part: /responder.*coleta|respondendo à coleta/ },
    { role: "Liderança", inSentence: "a liderança", next: /sem procurar quem respondeu/, part: /não vê respostas individuais/ },
    { role: "SST", inSentence: "o SST", next: /decida no inventário se ele é validado/, part: /validando ou recusando perigos/ },
  ];
  for (const c of cases)
    test(`${c.role} vê seu próximo passo e sua forma de participação`, () => {
      render(<Q1FormativeFeedback projection={syntheticQ1FeedbackExamples.available} />);
      fireEvent.click(screen.getByRole("radio", { name: c.role }));
      const steps = screen.getAllByRole("listitem");
      expect(steps.map((s) => within(s).getByRole("heading").textContent)).toEqual([
        "1. Onde estamos",
        "2. O que observamos",
        "3. Qual o próximo passo",
      ]);
      expect(steps[2]!.textContent).toMatch(c.next);
      expect(screen.getByRole("heading", { name: `Como ${c.inSentence} participa` })).toBeTruthy();
      expect(document.body.textContent).toMatch(c.part);
      expect(document.body.textContent).toMatch(/peça revisão pelo canal de retorno/);
      expect(document.body.textContent).not.toMatch(SEMAFORO);
    });

  test("grupo protegido (n = 4): nenhuma observação do grupo, próximo passo é a escuta", () => {
    render(<Q1FormativeFeedback projection={syntheticQ1FeedbackExamples.protected} defaultRole="trabalhador" />);
    expect(document.body.textContent).toMatch(/menos de 5 respostas/);
    expect(document.body.textContent).not.toContain("cobertura das pausas");
    expect(document.body.textContent).toMatch(/Participe da escuta coletiva/);
  });

  test("aguardando publicação: liderança não interpreta antes da publicação", () => {
    render(<Q1FormativeFeedback projection={syntheticQ1FeedbackExamples.pending} defaultRole="lideranca" />);
    expect(document.body.textContent).toMatch(/Não interprete resultados antes da publicação/);
  });
});

describe("E3/E4 · tela de rascunho: quatro estados", () => {
  test("carregando", () => {
    render(<Q1Onda1Workspace status="loading" data={null} />);
    expect(screen.getByRole("status").textContent).toMatch(/Montando/);
  });
  test("erro com nova tentativa", () => {
    let retried = 0;
    render(<Q1Onda1Workspace status="error" data={null} onRetry={() => retried++} />);
    fireEvent.click(within(screen.getByRole("alert")).getByRole("button", { name: "Tentar novamente" }));
    expect(retried).toBe(1);
  });
  test("vazio", () => {
    render(<Q1Onda1Workspace status="ready" data={{ ...data, inventory: { ...data.inventory, groups: [] }, coverage: [] }} />);
    expect(document.body.textContent).toMatch(/Nenhum grupo declarado/);
  });
  test("pronto: adesão sem representatividade, grupo protegido sem taxa, quadro com 13 fatores e escuta", () => {
    render(<Q1Onda1Workspace status="ready" data={data} />);
    const text = document.body.textContent ?? "";
    expect(text).not.toMatch(/representativ/i);
    expect(text).toMatch(/Turno fictício A: 70% de adesão/);
    // Supressão secundária: C (n = 3) protegido arrasta o menor visível (B), e o total avisa.
    expect(text).toMatch(/Turno fictício B: Protegido/);
    expect(text).toMatch(/Todos os grupos: 59% de adesão · aviso: abaixo da referência demonstrativa/);
    expect(text).toMatch(/Equipe fictícia C: Protegido/);
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("row")).toHaveLength(14);
    expect(text).toMatch(/Lista de fatores em conferência/);
    expect(text).toMatch(/Escuta: Trabalho remoto e isolado/);
    expect(text).toMatch(/Perigo validado pelo SST/);
    expect(text).toMatch(/Protótipo desligado/);
    expect(text).toMatch(/q1-criteria\.v1/);
    expect(text).not.toMatch(SEMAFORO);
  });
});

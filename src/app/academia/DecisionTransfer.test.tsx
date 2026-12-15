/** @jsxImportSource react */
import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { DecisionLab, type LabLens, type LabRole } from "./DecisionLab";
import { AcademyLearningCases } from "./Q2LearningCase";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const COMPARISON = "O que mudou entre os casos?";
const absent = () => expect(screen.queryByRole("heading", { name: COMPARISON })).toBeNull();

function respond(choice: RegExp, reason: number) {
  fireEvent.click(screen.getByRole("radio", { name: choice }));
  const reasons = within(screen.getByRole("group", { name: "O que pesou na sua escolha?" }));
  fireEvent.click(reasons.getAllByRole("radio")[reason]!);
  fireEvent.click(screen.getByRole("button", { name: "Ver devolutiva" }));
}

const cases: Array<{
  lens: LabLens;
  role: LabRole;
  first: RegExp;
  wrong: RegExp;
  right: RegExp;
  reason: number;
  expected: RegExp[];
}> = [
  {
    lens: "q1",
    role: "sst",
    first: /Observar a atividade nos horários críticos/,
    wrong: /Repetir o ajuste de prazos/,
    right: /Conferir nos horários de pico/,
    reason: 1,
    expected: [/cobertura e apoio na troca de turno/, /a carga passou para outro turno/],
  },
  {
    lens: "q2",
    role: "lideranca",
    first: /Confirmar o que a equipe espera saber/,
    wrong: /Repetir o acordo de prazo/,
    right: /Oferecer, com apoio do RH/,
    reason: 0,
    expected: [
      /deixam de chegar por receio de exposição/,
      /pactue com o RH como o canal vai tratar as contribuições e diga quando você dará retorno/,
    ],
  },
];

for (const c of cases) {
  test(`${c.lens}: a comparação só aparece após decisão e justificativa adequadas ao segundo caso`, () => {
    render(
      <DecisionLab
        lens={c.lens}
        role={c.role}
        onBack={() => {}}
        evidence={null}
        arenaEvidence={null}
      />,
    );
    respond(c.first, 0);
    absent();
    fireEvent.click(screen.getByRole("button", { name: "Resolver outro caso" }));
    for (const [choice, reason] of [
      [c.wrong, c.reason],
      [c.right, 1 - c.reason],
    ] as const) {
      respond(choice, reason);
      absent();
      fireEvent.click(screen.getByRole("button", { name: "Tentar outra decisão" }));
    }
    respond(c.right, c.reason);
    expect(screen.getByRole("heading", { name: COMPARISON })).toBeTruthy();
    for (const text of c.expected) expect(screen.getByText(text)).toBeTruthy();
  });
}

for (const c of [
  {
    lens: "q1",
    role: "sst",
    card: /Q1 · .*SST/,
    question: /a fila diminuiu de manhã, mas aumentou na troca de turno da tarde/,
    answer: /Observe a atividade nos dois horários/,
    limit: /A distribuição da carga entre os turnos precisa ser verificada/,
  },
  {
    lens: "q2",
    role: "lideranca",
    card: /Q2 · .*Liderança/,
    question: /só o RH pode mudar o canal/,
    answer: /Dê uma atualização coletiva sem identificar/,
    limit: /escolhas a testar com a equipe/,
  },
]) {
  test(`${c.lens} ${c.role}: cartão do perfil guarda resposta, fonte e calendário salvo`, () => {
    const key = `vitalos:academia:${c.lens}:review:v2:${c.role}`;
    const saved = JSON.stringify({
      dueAt: "2090-01-01T12:00:00Z",
      schedule: { repetition: 1, easiness: 2.5, intervalDays: 1, lapses: 0 },
      nextVariant: 1,
    });
    localStorage.setItem(key, saved);
    render(<AcademyLearningCases />);
    for (let visit = 0; visit < 2; visit++) {
      fireEvent.click(screen.getByRole("button", { name: c.card }));
      expect(screen.getByText(c.question)).toBeTruthy();
      expect(screen.queryByText(c.answer)).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Revelar resposta" }));
      expect(screen.getByText(c.answer)).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Ver fonte e limites da revisão" }));
      const dialog = screen.getByRole("dialog");
      expect(within(dialog).getByText(c.limit)).toBeTruthy();
      (dialog as HTMLDialogElement).close();
      expect(screen.queryByRole("button", { name: "Lembrei com clareza" })).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Voltar às revisões" }));
    }
    expect(localStorage.getItem(key)).toBe(saved);
    expect(Object.keys(localStorage)).toEqual([key]);
  });
}

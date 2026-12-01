import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { EMPTY_PROGRESS, updateActivity, type ProgressDoc } from "@/engine/learning/study-progress";
import { RadarStudy } from "./RadarStudy";
import { SeEntaoStudy } from "./SeEntaoStudy";

const NOW = new Date("2026-12-01T12:00:00Z");

function Harness({
  start,
  Comp,
  role,
}: {
  start: ProgressDoc;
  Comp: typeof RadarStudy;
  role: "colaborador" | "lideranca" | "rh" | "sst";
}) {
  let doc = start;
  const view = render(
    <Comp
      doc={doc}
      save={(d) => (doc = d)}
      role={role}
      now={() => NOW}
      mode="study"
      onExit={() => {}}
    />,
  );
  return {
    get: () => doc,
    rerender: () =>
      view.rerender(
        <Comp
          doc={doc}
          save={(d) => (doc = d)}
          role={role}
          now={() => NOW}
          mode="study"
          onExit={() => {}}
        />,
      ),
  };
}

describe("Radar de Atenção", () => {
  test("a devolutiva só aparece depois da resposta, com estado em texto", () => {
    const h = Harness({
      start: updateActivity(EMPTY_PROGRESS, "radar-atencao", { step: 1 }, NOW),
      Comp: RadarStudy,
      role: "colaborador",
    });
    expect(screen.queryByText(/Decisão adequada|Reveja esta decisão/)).toBeNull();
    fireEvent.click(screen.getByLabelText(/Se a pessoa está se esforçando/));
    h.rerender();
    expect(screen.getByText(/Reveja esta decisão/)).toBeTruthy();
  });
  test("aplicação abre no papel da sessão e bloqueia concluir com ação fora do papel", () => {
    const start = updateActivity(
      EMPTY_PROGRESS,
      "radar-atencao",
      { step: 4, choices: { apply: "redistribuir" } },
      NOW,
    );
    Harness({ start, Comp: RadarStudy, role: "colaborador" });
    expect((screen.getByLabelText("Praticar como") as HTMLSelectElement).value).toBe("colaborador");
    expect(
      (screen.getByRole("button", { name: /Concluir e agendar revisão/ }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(screen.getByText(/fora da sua autonomia/)).toBeTruthy();
  });
});

describe("Plano Se–Então", () => {
  test("plano genérico recebe orientação e não conclui", () => {
    const start = updateActivity(
      EMPTY_PROGRESS,
      "plano-se-entao",
      {
        step: 4,
        choices: {
          obstacle: "dois-urgentes",
          trigger: "Se dois pedidos chegarem juntos",
          owner: "Eu",
          action: "melhorar a comunicação",
          moment: "m",
          signal: "s",
          review: "m: s",
        },
      },
      NOW,
    );
    Harness({ start, Comp: SeEntaoStudy, role: "lideranca" });
    expect(screen.getByText(/ainda está genérica/)).toBeTruthy();
    expect(
      (screen.getByRole("button", { name: /Concluir e agendar revisão/ }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });
});

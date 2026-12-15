import { expect, test } from "bun:test";
import { render, fireEvent } from "@testing-library/react";
import { ENTERPRISE_GUIDE } from "@/domain/guide/enterprise-guide";
import { projectLesson } from "@/lib/central/lesson.server";
import { GuidedLesson } from "./GuidedLesson";

const scope = {
  environment: "local",
  perspective: "rh" as const,
  operation: { signal: "idle" as const, reason: "", action: null },
};
for (const lens of ["Q1", "Q2"] as const) {
  test(lens + " · erro gera pista, nova aplicação e reinício sem persistência", async () => {
    const lesson = await projectLesson(ENTERPRISE_GUIDE, {
      ...scope,
      activeStage: lens,
      availableLenses: [lens],
    });
    if (!lesson) throw Error("faltou a lição");
    const ui = render(<GuidedLesson lesson={lesson} />);
    const click = (name: string | RegExp) => fireEvent.click(ui.getByRole("button", { name }));
    const { options, correctOptionId } = lesson.check;
    click(options.find((o) => o.id !== correctOptionId)!.label);
    expect(ui.getByText(/Antes de tentar/)).toBeTruthy();
    expect(ui.queryByText("Testar em outro cenário")).toBeNull();
    click(options.find((o) => o.id === correctOptionId)!.label);
    click("Testar em outro cenário");
    expect(ui.getByText(/Pista do guia/)).toBeTruthy();
    click(lens === "Q1" ? /Ainda é preciso/ : /A execução foi registrada/);
    click("Ver aplicação no meu papel");
    expect(ui.getByText(lesson.handOff)).toBeTruthy();
    click("Recomeçar");
    click(options.find((o) => o.id === correctOptionId)!.label);
    click("Testar em outro cenário");
    expect(ui.queryByText(/Pista do guia/)).toBeNull();
    expect(ui.container.querySelector("a")).toBeNull();
  });
}
test("recusa contexto incompatível ou leitura protegida", async () => {
  for (const signal of ["protected", "denied", "error", "disabled"] as const) {
    expect(
      await projectLesson(ENTERPRISE_GUIDE, {
        ...scope,
        activeStage: "Q2",
        availableLenses: ["Q2"],
        operation: { signal, reason: "", action: null },
      }),
    ).toBeNull();
  }
  expect(
    await projectLesson(ENTERPRISE_GUIDE, { ...scope, activeStage: "Q2", availableLenses: ["Q1"] }),
  ).toBeNull();
  expect(
    await projectLesson(ENTERPRISE_GUIDE, {
      ...scope,
      activeStage: "Q1",
      availableLenses: ["Q1"],
      perspective: "plataforma",
    }),
  ).toBeNull();
});

for (const activeStage of ["Q1", "Q2"] as const) {
  test(activeStage + " · desafio distingue acerto inicial de revisão com pista", async () => {
    const lesson = await projectLesson(ENTERPRISE_GUIDE, {
      ...scope,
      activeStage,
      availableLenses: [activeStage],
    });
    if (!lesson) throw Error("lição ausente");
    const ui = render(<GuidedLesson lesson={lesson} />);
    const click = (name: string) => fireEvent.click(ui.getByRole("button", { name }));
    const challenge = lesson.transfer.independent;
    const correct = challenge.choices[challenge.correct];
    const wrong = challenge.choices.filter((_, i) => i !== challenge.correct);
    function advance() {
      click(lesson!.check.options.find((o) => o.id === lesson!.check.correctOptionId)!.label);
      click("Testar em outro cenário");
      click(lesson!.transfer.choices[lesson!.transfer.correct]);
      click("Ver aplicação no meu papel");
    }
    advance();
    expect(ui.queryByText(/Tente outra opção/)).toBeNull();
    click(wrong[0]);
    click(wrong[0]);
    expect(ui.getByRole("status").textContent).toContain(challenge.hint);
    click(wrong[1]);
    expect(ui.getByRole("status").textContent).toContain(challenge.why);
    click(correct);
    click(wrong[0]);
    expect(ui.getByRole("status").textContent).toContain("após revisar");
    click("Recomeçar");
    advance();
    click(correct);
    expect(ui.getByRole("status").textContent).toContain("primeira tentativa");
    ui.unmount();
  });
}

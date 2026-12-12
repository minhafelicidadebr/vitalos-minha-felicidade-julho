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

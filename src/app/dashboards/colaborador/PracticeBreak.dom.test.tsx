import { createHash } from "node:crypto";
import { practiceReview } from "@/app/academia/quick-practice-review";
import { practices } from "@/app/academia/quick-practices";
import { test, expect } from "bun:test";
import { render, fireEvent } from "@testing-library/react";
import { PracticeBreak } from "./PracticeBreak";
test("a prática geral explica as alternativas, transfere e reinicia", () => {
  const view = render(<PracticeBreak />);
  const click = (text: RegExp) => fireEvent.click(view.getByText(text));
  expect(view.getByText(/Aplicar em outro/).hasAttribute("disabled")).toBe(true);
  click(/Responder mensagens/);
  expect(view.getByText(/Vale reconsiderar/)).toBeTruthy();
  click(/Incluir uma pausa/);
  click(/Aplicar em outro/);
  expect(view.getByText(/Levar para/).hasAttribute("disabled")).toBe(true);
  click(/Combinar um revezamento/);
  expect(view.getByText(/Boa escolha/)).toBeTruthy();
  click(/Levar para/);
  click(/Praticar novamente/);
  expect(view.getByText(/Aplicar em outro/).hasAttribute("disabled")).toBe(true);
});

test("mudar de tema reinicia a decisão e mantém a origem explícita", () => {
  const view = render(<PracticeBreak />);
  fireEvent.click(view.getByText(/Incluir uma pausa/));
  for (const theme of ["Escuta", "Reconhecimento", "Pausas"]) {
    fireEvent.click(view.getByRole("button", { name: theme }));
    expect(view.getByText(/Aplicar em outro/).hasAttribute("disabled")).toBe(true);
    expect(view.getByText(/independente de pesquisas/)).toBeTruthy();
    expect(view.queryByText(/Boa escolha/)).toBeNull();
  }
});

test("prioridades passa do conflito de prazos à passagem de turno", () => {
  const ui = render(<PracticeBreak />);
  const click = (name: RegExp) => fireEvent.click(ui.getByRole("button", { name }));
  click(/Prioridades/);
  click(/Explicar o tempo/);
  click(/Aplicar em outro/);
  click(/Combinar quem retoma/);
  click(/Levar para/);
  expect(ui.getByText(/qual entrega pode esperar/)).toBeTruthy();
  expect(ui.container.querySelector("a")).toBeNull();
});

test("progresso local exige aplicação e repetir um tema não duplica a conquista", () => {
  const ui = render(<PracticeBreak />);
  const click = (name: RegExp) => fireEvent.click(ui.getByRole("button", { name }));
  click(/Responder mensagens/);
  expect(ui.getByRole("button", { name: /Aplicar em outro/ }).hasAttribute("disabled")).toBe(true);
  for (let i = 0; i < 2; i++) {
    click(/Incluir uma pausa/);
    click(/Aplicar em outro/);
    click(/Combinar um revezamento/);
    click(/Levar para/);
    expect(ui.getByRole("status").textContent).toContain("1 de");
    click(/Praticar novamente/);
  }
  ui.unmount();
  expect(render(<PracticeBreak />).getByRole("status").textContent).toContain("0 de");
});

for (const theme of practices) {
  test(
    theme.topic + " · desafio distingue tentativa direta, pista e correção sem alterar progresso",
    () => {
      for (const mode of ["direta", "pista", "correção"]) {
        const ui = render(<PracticeBreak />);
        const click = (name: string) => fireEvent.click(ui.getByRole("button", { name }));
        click(theme.topic);
        for (const [index, item] of theme.cases.entries()) {
          click(item.choices[item.best]);
          click(index === 0 ? "Aplicar em outro cenário" : "Levar para o meu dia");
        }
        const challenge = theme.transfer;
        expect(ui.queryByText(challenge.question)).toBeNull();
        click("Testar em uma situação nova");
        expect(ui.getByText(challenge.question)).toBeTruthy();
        expect(ui.queryByText(challenge.observe)).toBeNull();
        const wrong = challenge.options[(challenge.best + 1) % 3];
        if (mode === "pista") click("Quero uma pista");
        if (mode === "correção") click(wrong);
        if (mode !== "direta") expect(ui.container.textContent).toContain(challenge.hint);
        click(challenge.options[challenge.best]);
        click(wrong);
        expect(ui.container.textContent).toContain(
          mode === "direta" ? "de primeira neste caso" : "com apoio",
        );
        expect(ui.getByText(challenge.observe)).toBeTruthy();
        expect(ui.getByRole("status").textContent).toContain("1 de");
        click("Praticar novamente");
        expect(ui.queryByText(challenge.observe)).toBeNull();
        ui.unmount();
      }
    },
  );
}

// Preserve as edições anteriores. Mudanças no caso ou na fonte exigem nova versão.
const editions: Record<string, string> = {
  "operational-design@1": "2a9c1e5817eac897b9ab932b1a0741d2ac94e4172808c40c2362489cb34252a6",
  "employee-voice@1": "b2ba519a5b16b82c833d5945e212d05ac9d66377d0455c2224cea7babf2fb54f",
  "appreciation@1": "abc6f9045d025c893dcf0986527f5d292de8912efe04db0b37fe49dd64374076",
  "workload-pressures@1": "2f12d1c3989e5188aa7e1dc34416007645ce30d2ea57dd28ad99342f9201f87b",
};
test("cada edição fixa cenários, respostas, referência e limites", () => {
  for (const practice of practices) {
    const review = practiceReview(practice.topic);
    if (!review) throw Error(practice.topic);
    expect(
      createHash("sha256")
        .update(JSON.stringify([practice, review]))
        .digest("hex"),
    ).toBe(editions[review.id + "@" + review.version]);
  }
});
test("trocar tema fecha a ficha e remove a leitura anterior", () => {
  const ui = render(<PracticeBreak />);
  for (const practice of practices) {
    fireEvent.click(ui.getByRole("button", { name: practice.topic }));
    const summary = ui.getByText("De onde vem esta prática?");
    const details = summary.closest("details")!;
    expect(details.open).toBe(false);
    fireEvent.click(summary);
    expect(details.open).toBe(true);
    expect(details.textContent).toContain("Aguardando revisão institucional");
    expect(details.textContent).toContain(practiceReview(practice.topic)!.limit);
    if (practice.topic === "Reconhecimento") {
      expect(details.textContent).not.toContain("doi.org");
      expect(details.textContent).toContain("Falta verificar");
    } else
      expect(details.textContent).toContain(practice.topic === "Escuta" ? "Mowbray" : "Daniels");
  }
  ui.unmount();
});

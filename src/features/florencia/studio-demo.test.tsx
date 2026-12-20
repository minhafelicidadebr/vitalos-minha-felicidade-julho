/** @jsxImportSource react */
import { test, expect, afterEach } from "bun:test";
import { cleanup, render, fireEvent, within } from "@testing-library/react";
import { DemoStudio, StudioFeed } from "./DemoStudio";
import { examples, sample, prepare, ready, withdrawStudio, showReviewed } from "./studio-demo";
afterEach(() => {
  cleanup();
  withdrawStudio();
});

test("não inventa etapas nem aceita revisão de outra versão", () => {
  for (const input of [
    "",
    "Apenas uma etapa",
    "Uma linha\nUma linha\nTerceira etapa",
    sample.text + "\nExtra linha",
  ]) {
    expect(prepare(sample.title, input)).toBeNull();
  }
  const lesson = prepare(sample.title, sample.text)!;
  expect(lesson.cards.map((x) => x[1])).toEqual(sample.text.split("\n"));
  expect(showReviewed(lesson, null)).toBe(false);
  expect(showReviewed({ ...lesson, scenario: "Outra situação" }, lesson)).toBe(false);
  expect(ready({ ...lesson, choices: [lesson.choices[0]!, ...lesson.choices.slice(0, 2)] })).toBe(
    false,
  );
});

test("alteração exige nova conferência e preserva o feed até substituição ou retirada", () => {
  const ui = render(
    <>
      <DemoStudio />
      <StudioFeed />
    </>,
  );
  fireEvent.click(ui.container.querySelector("summary")!);
  fireEvent.click(ui.getByText("Montar rascunho"));
  const publish = ui.getByText("Exibir atividade na demo") as HTMLButtonElement;
  const check = ui.getByRole("checkbox") as HTMLInputElement;
  expect(publish.disabled).toBe(true);
  fireEvent.click(check);
  expect(publish.disabled).toBe(false);
  fireEvent.change(ui.getByLabelText("Pergunta 1"), {
    target: { value: "Qual o primeiro passo?" },
  });
  expect(check.checked).toBe(false);
  expect(publish.disabled).toBe(true);
  fireEvent.click(check);
  fireEvent.click(publish);
  const feed = within(ui.getByRole("region", { name: "Atividade interna do RH" }));
  expect(feed.getByText("Qual o primeiro passo?")).toBeTruthy();
  fireEvent.change(ui.getByLabelText("Pergunta 1"), { target: { value: "Como iniciar o turno?" } });
  expect(feed.queryByText("Como iniciar o turno?")).toBeNull();
  fireEvent.click(check);
  fireEvent.click(ui.getByText("Atualizar atividade na demo"));
  expect(feed.getByText("Como iniciar o turno?")).toBeTruthy();
  fireEvent.change(ui.getByLabelText(/Texto de origem/), { target: { value: "Nova versão" } });
  expect(ui.queryByRole("checkbox")).toBeNull();
  expect(feed.getByText("Como iniciar o turno?")).toBeTruthy();
  fireEvent.click(ui.getByText("Retirar atividade"));
  expect(ui.queryByRole("region", { name: "Atividade interna do RH" })).toBeNull();
});

test("sete exemplos editáveis e fontes alinhadas após variar a posição da melhor ação", () => {
  expect(examples.length).toBe(7);
  expect(sample.topic).toBe("Segurança psicológica");
  const positions = new Set<number>();
  for (const ex of examples) {
    const draft = prepare(ex.title, ex.text)!;
    expect(ready(draft)).toBe(true);
    const steps = ex.text.split("\n");
    draft.choices.forEach(([option], i) => {
      expect(option).toBe(steps[(draft.choiceSources ?? [2, 0, 1])[i]!]);
    });
    positions.add(draft.choices.findIndex(([option]) => option === steps[1]));
    if (ex.feedback)
      expect(draft.choices.find(([label]) => label === steps[1])?.[1]).toBe(ex.feedback[2]);
  }
  expect(positions.size).toBe(3);
});
test("explorar outro tema não substitui o rascunho até confirmar e não altera o feed", () => {
  const ui = render(
    <>
      <DemoStudio />
      <StudioFeed />
    </>,
  );
  fireEvent.click(ui.container.querySelector("summary")!);
  fireEvent.click(ui.getByText("Montar rascunho"));
  fireEvent.click(ui.getByRole("checkbox"));
  fireEvent.click(ui.getByText("Exibir atividade na demo"));
  fireEvent.click(ui.getByText("Gratidão e reconhecimento"));
  expect(ui.getByDisplayValue(sample.title)).toBeTruthy();
  fireEvent.click(ui.getByText("Usar este exemplo"));
  expect((ui.getByRole("checkbox") as HTMLInputElement).checked).toBe(false);
  expect(ui.getByDisplayValue(examples[3]!.title)).toBeTruthy();
  expect(
    within(ui.getByRole("region", { name: "Atividade interna do RH" })).getByText(sample.title),
  ).toBeTruthy();
});

import ivo from "../../domain/packs/enterprise/ivo-framework.json";
test("pilares editoriais existem no catálogo empresarial", () => {
  const pillars = ivo.lenses.flatMap((lens) => lens.pillars.map((p) => p.name));
  for (const item of examples) expect(pillars).toContain(item.pillar);
});
test("busca combina trilha e pilar sem substituir o rascunho ou oferecer ação vazia", () => {
  const ui = render(<DemoStudio />);
  fireEvent.click(ui.container.querySelector("summary")!);
  fireEvent.change(ui.getByRole("searchbox"), { target: { value: "proposito significado" } });
  expect(ui.getByText("Conectar entregas ao impacto")).toBeTruthy();
  fireEvent.change(ui.getByLabelText("Trilha"), { target: { value: "Q1" } });
  expect(ui.queryByText("Usar este exemplo")).toBeNull();
  fireEvent.click(ui.getByText("Limpar filtros"));
  expect(ui.getByDisplayValue(sample.title)).toBeTruthy();
  expect(ui.getByText("7 de 7 situações")).toBeTruthy();
});

import { catalogue } from "./cine-search";
import { lessonBySlug } from "./cine-activities";
test("45 roteiros íntegros e nenhuma publicação associada a outro filme", () => {
  expect(new Set(catalogue.map((f) => f.slug)).size).toBe(45);
  for (const film of catalogue) {
    const lesson = lessonBySlug.get(film.slug)!;
    expect(ready(lesson)).toBe(true);
    expect(showReviewed(lesson, lesson, "outro")).toBe(false);
    expect(showReviewed(lesson, lesson, film.slug)).toBe(true);
  }
});
test("CineTED requer revisão por palestra, só carrega por escolha e sai com a retirada", () => {
  const ui = render(
    <>
      <DemoStudio />
      <StudioFeed />
    </>,
  );
  fireEvent.click(ui.container.querySelector("summary")!);
  fireEvent.click(ui.getByText(/CineTED · 45/));
  const publish = () => ui.getByText("Exibir CineTED na demo") as HTMLButtonElement;
  fireEvent.click(ui.getByLabelText(/Revisei este roteiro/));
  expect(publish().disabled).toBe(false);
  fireEvent.change(ui.getByLabelText(/Palestra para revisão/), {
    target: { value: catalogue[44]!.slug },
  });
  expect(publish().disabled).toBe(true);
  fireEvent.click(ui.getByLabelText(/Revisei este roteiro/));
  fireEvent.click(publish());
  expect(ui.container.querySelector("iframe")).toBeNull();
  fireEvent.click(ui.getByText("Assistir aqui com o player do TED"));
  expect(ui.container.querySelector("iframe")?.src).toContain(catalogue[44]!.slug);
  const original = ui.container.querySelector("iframe");
  fireEvent.click(ui.getByText("Recarregar vídeo"));
  expect(ui.container.querySelector("iframe")).not.toBe(original);
  expect(ui.container.querySelector("iframe")?.src).toBe(original?.src);
  fireEvent.click(ui.getByText("Retirar atividade"));
  expect(ui.container.querySelector("iframe")).toBeNull();
  expect(ui.queryByRole("region", { name: "Atividade interna do RH" })).toBeNull();
});

import { CineVisit, FeedReflection } from "./CineVisit";
test("feed e passaporte compartilham marcas únicas só na visita e desfazer revoga a coleção", () => {
  const first = catalogue[0]!;
  const ui = render(
    <>
      <CineVisit>
        {[...catalogue.slice(0, 5), first].map((film, i) => (
          <FeedReflection key={i} film={film} />
        ))}
      </CineVisit>
      <CineVisit>
        <FeedReflection film={first} />
      </CineVisit>
    </>,
  );
  const boxes = ui.getAllByRole("checkbox") as HTMLInputElement[];
  fireEvent.click(boxes[0]!);
  expect(boxes[5]!.checked).toBe(true);
  expect(boxes[6]!.checked).toBe(false);
  for (const box of boxes.slice(1, 4)) fireEvent.click(box);
  expect(ui.queryByText("Abrir roleta e declaração")).toBeNull();
  fireEvent.click(boxes[4]!);
  expect(ui.getAllByText("Abrir roleta e declaração")).toHaveLength(6);
  fireEvent.click(boxes[5]!);
  expect(boxes[0]!.checked).toBe(false);
  expect(ui.queryByText("Abrir roleta e declaração")).toBeNull();
});

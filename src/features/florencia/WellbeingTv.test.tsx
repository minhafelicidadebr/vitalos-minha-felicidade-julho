/** @jsxImportSource react */
import { afterEach, expect, test } from "bun:test";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { episodes, tv, tvEnabled } from "@/domain/wellbeing-tv";
import { WellbeingTv } from "./WellbeingTv";
import { lessonBySlug } from "./cine-activities";
afterEach(cleanup);
test("TV limita a seleção à demonstração empresarial", () => {
  expect(tvEnabled("enterprise", "demo")).toBe(true);
  for (const source of ["pending", "institutional", "authenticated", ""])
    expect(tvEnabled("enterprise", source)).toBe(false);
  expect(tvEnabled("school", "demo")).toBe(false);
});
test("links dos dois episódios TED oferecem laboratório sem abrir o player", () => {
  const ui = render(<WellbeingTv id="flow" />);
  for (const ep of episodes) {
    if (!("slug" in ep)) continue;
    ui.rerender(<WellbeingTv id={ep.id} />);
    expect(ui.getByText(tv.play)).toBeTruthy();
    expect(ui.container.querySelector("iframe")).toBeNull();
    expect(ui.container.querySelector("h3")?.textContent).toBe(lessonBySlug.get(ep.slug)!.title);
  }
});
test("resposta e devolutiva ficam no episódio escolhido e links inválidos não abrem outro episódio", () => {
  const ui = render(<WellbeingTv id="retorno" />);
  fireEvent.click(ui.getByText(episodes[3].choices[0][0]));
  expect(ui.getByText(episodes[3].choices[0][1])).toBeTruthy();
  ui.rerender(<WellbeingTv id="encaminhamento" />);
  expect(ui.queryByText(tv.practice)).toBeNull();
  fireEvent.click(ui.getByText(episodes[2].choices[1][0]));
  expect(ui.getByText(episodes[2].practice)).toBeTruthy();
  ui.rerender(<WellbeingTv id="inexistente" />);
  expect(ui.getByText(tv.missing)).toBeTruthy();
  expect(ui.queryByRole("button")).toBeNull();
});

import { TvSeasons, tvFilm } from "./TvSeasons";
import { catalogue } from "./cine-search";
test("cada título abre seu laboratório sem reprodução automática", () => {
  const ui = render(<WellbeingTv id="flow" />);
  expect(catalogue).toHaveLength(45);
  for (const f of catalogue) {
    ui.rerender(<WellbeingTv id={f.id} />);
    expect(ui.container.querySelector("h3")?.textContent).toBe(lessonBySlug.get(f.slug)!.title);
    expect(ui.container.querySelector("iframe")).toBeNull();
  }
});
test("temporadas, interesse, busca vazia e recuperação", () => {
  let opened = "";
  const ui = render(<TvSeasons id="flow" open={(id) => (opened = id)} />);
  const [season, interest] = ui.getAllByRole("combobox");
  for (let i = 1; i <= 9; i++) {
    fireEvent.change(season!, { target: { value: String(i) } });
    expect(ui.container.querySelectorAll("[aria-pressed]")).toHaveLength(5);
  }
  fireEvent.change(interest!, { target: { value: "V" } });
  fireEvent.click(ui.getByText(new RegExp(tv.reason)));
  expect(tvFilm(opened)?.pillars).toContain("V");
  expect(tvFilm(opened)).not.toBe(tvFilm("flow"));
  fireEvent.change(ui.getByRole("searchbox"), { target: { value: "zzzzzzz" } });
  expect(ui.getByText(tv.empty)).toBeTruthy();
  fireEvent.click(ui.getByText(tv.clear));
  expect(ui.container.querySelectorAll("[aria-pressed]")).toHaveLength(5);
});

import { VisitProgress } from "./VisitProgress";
import { TvReflection } from "./TvReflection";
import { CineVisit, FeedReflection } from "./CineVisit";
test("TV e feed compartilham reflexão na visita, desfazer revoga o selo e trocar perfil limpa", () => {
  function view(index: number, role = "COLABORADOR") {
    const film = catalogue[index]!;
    return (
      <VisitProgress key={role}>
        {index < 0 ? (
          <CineVisit>
            <FeedReflection film={catalogue[0]!} />
          </CineVisit>
        ) : (
          <TvReflection key={film.id} film={film} open={() => {}} />
        )}
      </VisitProgress>
    );
  }
  const ui = render(view(0));
  expect(ui.getByRole("status").textContent).toContain("0/45");
  for (let i = 0; i < 5; i++) {
    ui.rerender(view(i));
    fireEvent.click(ui.getByRole("checkbox"));
  }
  expect(ui.getByText(tv.sound)).toBeTruthy();
  ui.rerender(view(-1));
  expect((ui.getByRole("checkbox") as HTMLInputElement).checked).toBe(true);
  fireEvent.click(ui.getByRole("checkbox"));
  ui.rerender(view(1));
  expect(ui.queryByText(tv.sound)).toBeNull();
  expect(ui.getByRole("status").textContent).toContain("4/45");
  ui.rerender(view(1, "LIDER_EQUIPE"));
  expect(ui.getByRole("status").textContent).toContain("0/45");
});

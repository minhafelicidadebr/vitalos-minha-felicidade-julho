import { earnedCollection, interestMatches, interests } from "./cine-progress";
import { test, expect } from "bun:test";
import { collections, progress, suggest } from "./cine-progress";
import { catalogue, findFilms } from "./cine-search";

test("nove coleções sem sobreposição, selos reversíveis e progresso independente por dimensão", () => {
  expect(collections).toHaveLength(9);
  expect(collections.flatMap((c) => c.films)).toEqual(catalogue);
  const ids = new Set(["unknown"]);
  expect(progress(ids).count).toBe(0);
  for (const [i, c] of collections.entries()) {
    expect(c.films).toHaveLength(5);
    for (const f of c.films) {
      expect(progress(ids).earned).toBe(i);
      ids.add(f.id);
    }
    expect(progress(ids).earned).toBe(i + 1);
  }
  expect(progress(ids).count).toBe(45);
  for (const p of progress(ids).pillars) expect(p.count).toBe(p.total);
  expect(suggest(catalogue, ids)).toBeNull();
  ids.delete("TED-001");
  expect(progress(ids).earned).toBe(8);
  expect(suggest(catalogue, ids)?.film.id).toBe("TED-001");
});
test("prioriza a coleção iniciada, respeita o interesse e não sugere fora da busca", () => {
  const marks = new Set(["TED-024", "TED-023"]);
  expect(suggest(catalogue, marks)?.film.batch).toBe(5);
  expect(suggest(findFilms("", "V"), marks)?.film.pillars).toContain("V");
  expect(suggest(findFilms("TED-024"), marks)).toBeNull();
  expect(suggest([], marks)).toBeNull();
});

test("cada coleção exige suas cinco marcas e perde o selo ao remover qualquer uma", () => {
  for (const collection of collections) {
    const marks = new Set(collection.films.map((f) => f.id));
    expect(earnedCollection(collection.batch, marks)).toBe(collection);
    for (const f of collection.films) {
      marks.delete(f.id);
      expect(earnedCollection(collection.batch, marks)).toBeUndefined();
      marks.add(f.id);
    }
  }
});

test("interesses cobrem o catálogo e nunca ignoram filtros ou reflexões marcadas", () => {
  const covered = new Set<string>();
  for (const interest of interests) {
    const group = interestMatches(catalogue, interest);
    expect(group.length).toBe(interest.codes.length);
    const marked = new Set<string>();
    for (const film of group) {
      covered.add(film.id);
      const next = suggest(group, marked)!;
      expect(group).toContain(next.film);
      expect(marked.has(next.film.id)).toBe(false);
      marked.add(next.film.id);
    }
    expect(suggest(group, marked)).toBeNull();
  }
  expect(covered.size).toBe(45);
  expect(interestMatches(findFilms("TED-002"), interests[0])).toHaveLength(0);
  expect(interestMatches(catalogue)).toBe(catalogue);
});

import cases from "@/domain/cine-cases.json";
import { lessons } from "@/domain/cine-lessons";
import { catalogue } from "./cine-search";

type Pair = readonly [string, string];
export interface Activity {
  objective?: string;
  choiceSources?: readonly number[];
  title: string;
  cards: readonly Pair[];
  choices: readonly Pair[];
  scenario: string;
  transfer: Pair;
}

function pairs(rows: string[][]): Pair[] {
  if (
    rows.length !== 3 ||
    rows.some((row) => row.length !== 2 || row.some((text) => !text.trim()))
  ) {
    throw new Error("Atividade incompleta");
  }
  return rows.map(([label, detail]) => [label!, detail!]);
}

// Os nove roteiros originais continuam sendo a fonte das práticas do Passaporte.
export const lessonBySlug = new Map<string, Activity>(lessons.map((l) => [l.slug, l]));
for (const [id, entry] of Object.entries(cases)) {
  const film = catalogue.find((f) => f.id === id);
  if (!film || lessonBySlug.has(film.slug))
    throw new Error("Referência de laboratório inválida: " + id);
  lessonBySlug.set(film.slug, {
    title: entry.title,
    cards: pairs(entry.cards),
    scenario: entry.scenario,
    choices: pairs(entry.choices),
    transfer: [film.practice, entry.example],
  });
}

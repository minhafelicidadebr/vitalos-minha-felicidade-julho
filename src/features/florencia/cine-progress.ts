import { catalogue, dimensions, type Film } from "./cine-search";

export const collections = [
  "Fundamentos da felicidade",
  "Corpo e emoções",
  "Escolhas e bem-estar",
  "Coragem e cuidado",
  "Empatia e generosidade",
  "Hábitos e metas",
  "Criatividade em ação",
  "Atenção e natureza",
  "Sentido no trabalho",
].map((title, index) => ({
  title,
  batch: index + 1,
  films: catalogue.filter((f) => f.batch === index + 1),
}));

export function progress(ids: ReadonlySet<string>) {
  const marked = catalogue.filter((f) => ids.has(f.id));
  const stamps = collections.map((c) => {
    const count = c.films.filter((f) => ids.has(f.id)).length;
    return { ...c, count, earned: count > 0 && count === c.films.length };
  });
  const pillars = Object.entries(dimensions).map(([key, title]) => ({
    key,
    title,
    count: marked.filter((f) => f.pillars.includes(key)).length,
    total: catalogue.filter((f) => f.pillars.includes(key)).length,
  }));
  return { count: marked.length, stamps, pillars, earned: stamps.filter((c) => c.earned).length };
}

// Continue a coleção mais avançada entre as aulas que passam pelos filtros.
export function suggest(matches: readonly Film[], ids: ReadonlySet<string>) {
  const { stamps } = progress(ids);
  const pending = matches.filter((f) => !ids.has(f.id));
  const best = stamps
    .filter((c) => pending.some((f) => f.batch === c.batch))
    .sort((a, b) => b.count - a.count)[0];
  if (!best) return null;
  return { film: pending.find((f) => f.batch === best.batch)!, collection: best };
}

export function earnedCollection(batch: number, ids: ReadonlySet<string>) {
  const collection = collections.find((c) => c.batch === batch);
  return collection?.films.length === 5 && collection.films.every((f) => ids.has(f.id))
    ? collection
    : undefined;
}

// Afinidades editoriais, independentes das respostas de pesquisa e dos indicadores da empresa.
export const interests = [
  { label: "Ouvir e construir confiança", codes: [3, 5, 17, 18, 23, 24, 25, 39, 40, 43] },
  { label: "Recuperar foco e energia", codes: [2, 7, 9, 15, 17, 34, 36, 37, 38] },
  { label: "Reconhecer contribuições", codes: [1, 10, 21, 22, 33, 44, 45] },
  { label: "Lidar com mudanças", codes: [4, 6, 8, 11, 12, 13, 16, 19, 20, 29] },
  { label: "Tirar ideias do papel", codes: [20, 26, 27, 28, 29, 30, 31, 32, 35] },
  { label: "Encontrar sentido no trabalho", codes: [1, 14, 22, 40, 41, 42, 43, 45] },
];

export function interestMatches(matches: readonly Film[], interest?: (typeof interests)[number]) {
  return interest
    ? matches.filter((f) =>
        interest.codes.some((n) => f.id === "TED-" + String(n).padStart(3, "0")),
      )
    : matches;
}

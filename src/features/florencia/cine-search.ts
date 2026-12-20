import films from "@/domain/cine-catalog.json";
import { themes } from "./discoveries";

// Mapeamento do Ecossistema TED, lotes 1–9. Títulos PT e dimensões são editoriais.
export const dimensions = {
  P: "Emoções positivas",
  E: "Engajamento",
  R: "Relacionamentos",
  M: "Significado",
  A: "Realização",
  V: "Vitalidade",
};
const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const labs = themes.flatMap((t) => [...t.items]);
export const catalogue = films.map((film, i) => {
  const lab = labs.find((l) => l.id === film.id);
  const labels = Array.from(film.pillars, (key) => dimensions[key as keyof typeof dimensions]);
  return {
    ...film,
    lab,
    labels,
    batch: Math.floor(i / 5) + 1,
    search: normalize(
      [film.id, film.title, film.author, film.slug, film.words, lab?.topic, ...labels].join(" "),
    ),
  };
});
export type Film = (typeof catalogue)[number];
export function findFilms(query: string, pillar = "", batch = "", onlyLabs = false) {
  const terms = normalize(query.replace(/ted(\d{3})/gi, "ted $1"))
    .split(" ")
    .filter(
      (t) =>
        t &&
        !/^(quero|melhorar|minha|meu|como|lidar|com|de|a|o|os|as|no|na|e|sobre|aprender|para|mais|da|do)$/.test(
          t,
        ),
    );
  return catalogue.filter(
    (f) =>
      (!onlyLabs || f.lab) &&
      (!batch || String(f.batch) === batch) &&
      f.pillars.includes(pillar) &&
      terms.every((t) => f.search.includes(t)),
  );
}
export function related(f: Film) {
  const start = catalogue.indexOf(f);
  const candidates = [...catalogue.slice(start + 1), ...catalogue.slice(0, start)].filter(
    (x) => x.id !== f.id && x.pillars.includes(f.pillars[0]!),
  );
  // Uma reflexão conduz à prática. A partir do laboratório, explore a próxima perspectiva.
  return (!f.lab && candidates.find((x) => x.lab)) || candidates[0];
}
export function officialImage(value: unknown) {
  if (typeof value !== "string") return;
  try {
    const u = new URL(value);
    if (
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      !u.port &&
      /^(pi|pe|pb)\.tedcdn\.com$/.test(u.hostname)
    )
      return u.href;
  } catch {
    return;
  }
}

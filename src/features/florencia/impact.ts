import { catalogue, type Film } from "./cine-search";
import { talkUrl } from "./discoveries";

export const options = [
  "Em família",
  "Com um colega",
  "Pausa pessoal",
  "Cartão de lembrança",
  "Nova coleção",
] as const;

export function drawImpact(previous: number, random = Math.random()) {
  const pool = options.map((_, i) => i).filter((i) => i !== previous);
  return pool[Math.floor(random * pool.length)]!;
}

export function invitationFor(film: Film, family: boolean) {
  const intro = family
    ? "Que tal conversarmos em família sobre uma ideia desta palestra?"
    : "Lembrei de você ao conhecer esta palestra. Que ideia poderíamos experimentar juntos no trabalho?";
  return [intro, film.title + " · " + film.author, talkUrl(film)].join("\n");
}
export function exploreAfter(film: Film, marks: ReadonlySet<string>) {
  const pending = catalogue.filter((f) => f.batch !== film.batch && !marks.has(f.id));
  return (
    pending.find((f) => f.pillars.includes(film.pillars[0]!)) ??
    pending[0] ??
    catalogue.find((f) => f.batch !== film.batch)!
  );
}

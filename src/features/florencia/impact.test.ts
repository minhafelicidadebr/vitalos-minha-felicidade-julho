import { expect, test } from "bun:test";
import { catalogue } from "./cine-search";
import { drawImpact, options, invitationFor, exploreAfter } from "./impact";

test("as cinco sugestões são alcançáveis sem repetir o último resultado", () => {
  for (let previous = -1; previous < options.length; previous++) {
    const n = options.length - (previous < 0 ? 0 : 1);
    const sampled = Array.from({ length: n }, (_, i) => drawImpact(previous, (i + 0.5) / n));
    expect(sampled).toEqual(options.map((_, i) => i).filter((i) => i !== previous));
  }
});

test("convites contêm só a referência pública e a próxima aula muda de coleção", () => {
  const marked = new Set(catalogue.map((f) => f.id));
  for (const film of catalogue) {
    for (const family of [true, false]) {
      const lines = invitationFor(film, family).split("\n");
      expect(lines).toHaveLength(3);
      expect(lines[1]).toBe(film.title + " · " + film.author);
      expect(lines[2]).toBe("https://www.ted.com/talks/" + film.slug);
    }
    const other = exploreAfter(film, marked);
    expect(other.batch).not.toBe(film.batch);
    const remaining = new Set(marked);
    remaining.delete(other.id);
    expect(exploreAfter(film, remaining)).toBe(other);
  }
});

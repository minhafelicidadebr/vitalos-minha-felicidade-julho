import { test, expect } from "bun:test";
import { catalogue, findFilms, officialImage, related } from "./cine-search";
test("45 referências, nove laboratórios e uma sugestão distinta na dimensão indicada", () => {
  expect(catalogue.length).toBe(45);
  expect(new Set(catalogue.map((f) => f.slug)).size).toBe(45);
  expect(findFilms("", "", "", true).length).toBe(9);
  for (const [i, f] of catalogue.entries()) {
    expect(f.id).toBe("TED-" + String(i + 1).padStart(3, "0"));
    expect(f.slug).toMatch(/^[a-z0-9_]+$/);
    if (f.lab) expect(f.slug).toBe(f.lab.slug);
    const next = related(f)!;
    expect(next.id).not.toBe(f.id);
    expect(next.labels).toContain(f.labels[0]!);
    expect(findFilms(f.id)).toEqual([f]);
  }
});
test("combina filtros, acentos, lotes e interesses", () => {
  expect(findFilms("quero melhorar minha concentracao", "E", "1")[0]?.id).toBe("TED-002");
  expect(findFilms("brene brown")[0]?.id).toBe("TED-005");
  expect(findFilms("TED039", "R", "8", true)).toHaveLength(1);
  expect(findFilms("TED039", "V")).toHaveLength(0);
});
test("só aceita capas HTTPS das origens TED previstas", () => {
  expect(officialImage("https://pi.tedcdn.com/r/image")).toBeTruthy();
  for (const url of [
    "https://pi.tedcdn.com.example.com/",
    "http://pe.tedcdn.com/",
    "data:,",
    "javascript:void(0)",
  ])
    expect(officialImage(url)).toBeUndefined();
});

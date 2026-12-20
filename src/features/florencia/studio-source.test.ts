import { test, expect } from "bun:test";
import { parseSource, fileLimit } from "./studio-source";
import { prepare, ready, sample } from "./studio-demo";
const bytes = (s: string) => new TextEncoder().encode(s).buffer as ArrayBuffer;
const script = sample.text
  .split("\n")
  .map((s, i) => `${i + 1}\n00:00:0${i},000 --> 00:00:0${i + 1},000\n${s}`)
  .join("\n\n");
test("preserva linhas físicas, intervalos e textos multilinha", () => {
  const txt = parseSource("demo.TXT", bytes("\n" + sample.text));
  expect(txt[0]?.ref).toBe("Linha 2");
  const srt = parseSource("demo.srt", bytes(script.replaceAll("\n", "\r\n")));
  expect(srt[1]?.ref).toBe("00:00:01,000 – 00:00:02,000");
  const vtt = parseSource(
    "demo.vtt",
    bytes("WEBVTT\n\n" + script.replaceAll(",000", ".000").replace("Antes de", "Antes\nde")),
  );
  expect(vtt.map((r) => r.text)).toEqual(sample.text.split("\n"));
});
test("recusa arquivo incompatível, excessivo, ilegível, incompleto ou com tempos inválidos", () => {
  expect(() => parseSource("demo.mp4", bytes(sample.text))).toThrow();
  expect(() => parseSource("demo.txt", new ArrayBuffer(fileLimit + 1))).toThrow();
  expect(() => parseSource("demo.txt", new Uint8Array([255]).buffer)).toThrow();
  expect(() => parseSource("demo.vtt", bytes(script))).toThrow();
  expect(() => parseSource("demo.srt", bytes(script.replace("01,000", "00,000")))).toThrow();
  expect(() => parseSource("demo.txt", bytes("Uma linha só"))).toThrow();
});
test("o desafio de retomada exige três respostas distintas", () => {
  const a = prepare(sample.title, sample.text)!;
  expect(ready(a)).toBe(true);
  expect(ready({ ...a, cards: a.cards.map(([q]) => [q, "igual"]) })).toBe(false);
});

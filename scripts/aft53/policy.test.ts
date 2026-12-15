import { test, expect } from "bun:test";
import { start, change, visible } from "./policy";
test("edição, público e janela", () => {
  const s = start();
  change(s, "autor", "begin", 0);
  change(s, "worker", "finish", 0);
  expect(visible(s, "alfa", 0)).toBe(false);
  change(s, "rh", "publish", 0);
  expect(visible(s, "alfa", 0)).toBe(false);
  change(s, "rh", "choose", 0);
  change(s, "rh", "publish", 0);
  expect([-1, 0, 59999, 60000].map((t) => visible(s, "alfa", t))).toEqual([
    false,
    true,
    true,
    false,
  ]);
  for (const role of ["beta", "fora", "autor", ""]) expect(visible(s, role, 1)).toBe(false);
  change(s, "rh", "withdraw", 1);
  expect(visible(s, "alfa", 1)).toBe(false);
  expect(visible(s, "alfa", 1, true)).toBe(true);
  change(s, "ift", "stop", 2);
  expect(visible(s, "alfa", 2, true)).toBe(false);
});
test("segrega revisão e descarta processamento tardio", () => {
  const s = start();
  change(s, "autor", "begin", 0);
  change(s, "worker", "finish", 0);
  change(s, "autor", "correct", 0);
  change(s, "autor", "approve", 0);
  expect(s.review).toBe(false);
  change(s, "revisor", "approve", 0);
  expect(s.review).toBe(true);
  change(s, "rh", "private", 0);
  expect(visible(s, "alfa", 1)).toBe(true);
  expect(visible(s, "beta", 1)).toBe(false);
  change(s, "ift", "disable", 1);
  change(s, "autor", "begin", 2);
  expect(s.pending).toBe(false);
});
test("suspensão durante extração", () => {
  const s = start();
  change(s, "autor", "begin", 0);
  change(s, "ift", "stop", 1);
  expect(change(s, "worker", "finish", 2)).toBe(false);
  expect(s.draft).toBe(false);
});
test("agendamento, expiração e processamento desligado sem rascunho", () => {
  const s = start();
  change(s, "rh", "choose", 100);
  change(s, "rh", "schedule", 100);
  expect([15099, 15100, 75099, 75100].map((t) => visible(s, "alfa", t))).toEqual([
    false,
    true,
    true,
    false,
  ]);
  change(s, "ift", "disable", 200);
  expect(change(s, "autor", "begin", 201)).toBe(false);
  expect(visible(s, "alfa", 16000)).toBe(true);
});

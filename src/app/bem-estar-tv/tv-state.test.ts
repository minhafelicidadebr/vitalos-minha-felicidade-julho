import { describe, expect, test } from "bun:test";
import {
  dueReviews,
  EMPTY_PROGRESS,
  loadProgress,
  markPracticed,
  markWatched,
  reviewKey,
  scheduleReview,
  toggleMastered,
} from "./tv-state";

const NOW = new Date("2026-12-01T12:00:00Z");

describe("progresso da Bem-Estar TV", () => {
  test("participação, prática e revisão são coisas separadas", () => {
    let p = markWatched(EMPTY_PROGRESS, "TED-039");
    expect(p.practiced).toEqual([]);
    expect(p.reviews).toEqual({});
    p = markPracticed(p, "TED-039", "lideranca", NOW);
    expect(p.practiced).toHaveLength(1);
    expect(Object.keys(p.reviews)).toEqual([]);
    p = scheduleReview(p, "TED-039", "lideranca", 3, NOW);
    expect(Object.keys(p.reviews)).toEqual([reviewKey("TED-039", "lideranca")]);
    expect(markPracticed(p, "TED-039", "lideranca", NOW).practiced).toHaveLength(1);
  });
  test("a revisão agendada vence depois e volta a vencer pelo agendador", () => {
    const p = scheduleReview(EMPTY_PROGRESS, "TED-039", "colaborador", 5, NOW);
    expect(dueReviews(p, NOW)).toEqual([]);
    expect(dueReviews(p, new Date("2027-03-01T00:00:00Z"))).toEqual(["TED-039:colaborador"]);
  });
  test("cartões dominados alternam", () => {
    const a = toggleMastered(EMPTY_PROGRESS, "c1");
    expect(a.mastered).toEqual(["c1"]);
    expect(toggleMastered(a, "c1").mastered).toEqual([]);
  });
  test("sem localStorage ou com dado inválido, volta ao estado vazio", () => {
    expect(loadProgress()).toEqual(EMPTY_PROGRESS);
  });
});

import { test, expect } from "bun:test";
import { practices } from "@/app/academia/quick-practices";
import { editionState, editions } from "@/app/academia/quick-practice-policy";
import { approvedExcerpt, quickPracticeExcerpt } from "./quick-practice.server";

const approval = {
  decision: "approve",
  digest: editions["operational-design@1"],
  on: "2027-01-01",
  through: "2027-02-01",
  sourceThrough: "2027-01-15",
  record: "parecer-sintetico",
};
const stop = { decision: "suspend", on: "2027-01-10", record: "suspensao-sintetica" };
const day = "2027-01-15";
const state = (events: unknown) => editionState("operational-design@1", day, events);
test("prazo civil inclusivo, suspensão e nova decisão explícita", () => {
  expect(state([approval])).toBe("approved");
  expect(state([{ ...approval, through: "2027-01-14" }])).toBe("expired");
  expect(state([{ ...approval, sourceThrough: "2027-01-14" }])).toBe("expired");
  expect(state([approval, stop])).toBe("suspended");
  expect(state([approval, stop, { ...approval, on: day, record: "novo" }])).toBe("approved");
});
test("parecer inconsistente bloqueia até a prévia", () => {
  for (const events of [
    null,
    [approval, approval],
    [{ ...approval, digest: editions["appreciation@1"] }],
    [stop, approval],
    [{ ...approval, record: " " }],
    [{ ...approval, on: "2027-01-16" }],
    [{ ...approval, through: "2027-02-30" }],
    [{ ...approval, sourceThrough: "2026-12-31" }],
    [{ ...approval, decision: "other" }],
  ])
    expect(state(events)).toBe("invalid");
  expect(editionState("operational-design@2", day, [])).toBe("invalid");
});
test("catálogo em revisão não fornece contexto para respostas", async () => {
  for (const p of practices) expect(await quickPracticeExcerpt(p.topic, p.apply)).toBeNull();
  expect(await quickPracticeExcerpt("inexistente", "")).toBeNull();
});
test("apenas aplicação literal, sem gabaritos, com origem e limite", async () => {
  const p = practices[0];
  const excerpt = await approvedExcerpt(p, p.apply, day, [approval]);
  expect(excerpt?.text).toBe(p.apply);
  expect(excerpt?.limit).toBeTruthy();
  expect(excerpt?.source).toBeTruthy();
  expect(Object.keys(excerpt ?? {}).sort()).toEqual(["key", "limit", "source", "text", "theme"]);
  expect(await approvedExcerpt(p, p.apply + " Isso garante eficácia.", day, [approval])).toBeNull();
  expect(await approvedExcerpt({ ...p, title: "outro" }, p.apply, day, [approval])).toBeNull();
  expect(await approvedExcerpt(p, p.apply, day, [approval, stop])).toBeNull();
  expect(await approvedExcerpt(p, p.apply, "2027-01-16", [approval])).toBeNull();
});

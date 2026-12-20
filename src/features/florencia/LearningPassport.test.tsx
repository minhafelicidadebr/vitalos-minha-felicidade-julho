/** @jsxImportSource react */
import { test, expect, afterEach } from "bun:test";
import { render, fireEvent, cleanup } from "@testing-library/react";
import { LearningPassport } from "./LearningPassport";
import { themes } from "./discoveries";
import { recognition as labels } from "@/domain/cine-lessons";
afterEach(cleanup);
const ids = themes.flatMap((t) => t.items.map((i) => i.id));
const view = (done: string[]) => <LearningPassport done={done} onChoose={() => {}} />;
test("selos e declaração refletem apenas práticas distintas e acompanham a retirada", () => {
  const ui = render(view([]));
  expect(ui.queryByText(labels.statement)).toBeNull();
  ui.rerender(view([ids[0], ids[0], ids[1]]));
  expect(ui.queryByText(labels.badge)).toBeNull();
  expect(ui.getAllByRole("listitem", { hidden: true })).toHaveLength(2);
  ui.rerender(view(ids));
  expect(ui.getAllByText(labels.badge)).toHaveLength(3);
  expect(ui.queryByText("Girar roleta")).toBeNull();
  ui.rerender(view(ids.slice(1)));
  expect(ui.getAllByText(labels.badge)).toHaveLength(2);
  for (const mode of labels.modes) {
    fireEvent.click(ui.getByText("Girar roleta"));
    expect(ui.getByText(mode + " · Escuta")).toBeTruthy();
    expect(ui.getAllByRole("listitem", { hidden: true })).toHaveLength(8);
  }
  ui.rerender(view([]));
  expect(ui.queryByText(labels.statement)).toBeNull();
});

import { tickTimes, wheelSamples, duration } from "./wheel-sound";
test("um clique por divisão com intervalos crescentes e toque curto com movimento reduzido", () => {
  const times = tickTimes(18);
  expect(times).toHaveLength(18);
  for (let i = 0; i < 18; i++) {
    const progress = 1 - (1 - times[i] / duration) ** 2;
    expect(progress * 18).toBeCloseTo(i + 0.5);
    if (i > 1) expect(times[i] - times[i - 1]).toBeGreaterThan(times[i - 1] - times[i - 2]);
  }
  const tap = wheelSamples(18, 48000, true);
  expect(tap.length).toBeLessThan(4800);
  expect(tap.some((v) => Math.abs(v) > 0.05)).toBe(true);
});
test("silenciar não impede o sorteio", () => {
  const ui = render(view([]));
  const toggle = ui.getByRole("button", { name: "Som da roleta e das conquistas" });
  fireEvent.click(toggle);
  expect(toggle.getAttribute("aria-pressed")).toBe("false");
  fireEvent.click(ui.getByText("Girar roleta"));
  expect(ui.getByText(/^Explorar/)).toBeTruthy();
});

import { awardSamples } from "./wheel-sound";
test("conquista tem ataque suave, amplitude limitada e final distinto", () => {
  const badge = awardSamples(48000, false),
    complete = awardSamples(48000, true);
  expect(complete.length).toBeGreaterThan(badge.length);
  for (const samples of [badge, complete]) {
    expect(samples[0]).toBe(0);
    expect(samples.some((x) => x > 0.05)).toBe(true);
    expect(samples.every((x) => Math.abs(x) < 0.2)).toBe(true);
    expect(Math.abs(samples[samples.length - 1])).toBeLessThan(0.0001);
  }
});

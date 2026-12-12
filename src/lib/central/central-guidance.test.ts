import { test, expect } from "bun:test";
import { centralGuidance } from "./central-guidance";

test("as instruções dependem do papel e do botão confirmado", () => {
  for (const [profile, signal, expected] of [
    ["rh", "available", "prioridade coletiva"],
    ["sst", "review", "memória encaminhada"],
    ["lideranca", "interrupted", "impedimento"],
    ["colaborador", "feedback", "organização decidiu"],
  ] as const) {
    expect(centralGuidance(profile, signal, true)?.answer).toContain(expected);
    expect(centralGuidance(profile, signal, false)?.answer).not.toContain(expected);
  }
  expect(centralGuidance("colaborador", "review", true)?.answer).not.toContain("memória");
  expect(centralGuidance("plataforma", "idle", false)).toBeNull();
  expect(centralGuidance("direcao", "idle", false)?.limit).toContain("eficácia");
});
test("a proteção, o bloqueio e a falha mantêm sentidos distintos", () => {
  expect(centralGuidance("rh", "protected", false)?.answer).toContain("cruzar recortes");
  expect(centralGuidance("rh", "disabled", false)?.answer).toContain("habilitação");
  expect(centralGuidance("rh", "error", false)?.answer).toContain("consulta falhou");
});

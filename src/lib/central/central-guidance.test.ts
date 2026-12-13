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

test("a explicação só confirma orientações operacionais compatíveis com o perfil e a ação", () => {
  for (const [profile, signal, phrase] of [
    ["rh", "available", "leitura publicada"],
    ["sst", "review", "versão vigente"],
    ["lideranca", "assigned", "sua responsabilidade"],
    ["colaborador", "feedback", "devolutiva coletiva"],
  ] as const) {
    expect(centralGuidance(profile, signal, true)?.explanation).toContain(phrase);
    expect(centralGuidance(profile, signal, false)?.explanation).not.toContain(phrase);
    expect(centralGuidance(profile, signal, true)?.exercise).toBeNull();
  }
  expect(centralGuidance("colaborador", "review", true)?.explanation).not.toContain(
    "versão vigente",
  );
});

test("prática editorial por perfil não substitui leitura, permissão ou consulta", () => {
  for (const [role, keyword] of [
    ["rh", "recortes"],
    ["sst", "versão"],
    ["lideranca", "indicador"],
    ["colaborador", "escute"],
    ["direcao", "comparabilidade"],
  ] as const) {
    expect(centralGuidance(role, "idle", false)?.exercise?.response).toContain(keyword);
    for (const signal of ["protected", "denied", "error", "disabled"] as const)
      expect(centralGuidance(role, signal, false)?.exercise).toBeNull();
  }
});

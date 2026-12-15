import { describe, expect, test } from "bun:test";
import { isQ3Q4SyntheticRehearsal } from "./q3q4-synthetic-rehearsal";

const LOCAL = {
  VITALOS_Q3Q4_SYNTHETIC_REHEARSAL: "enabled",
  VITALOS_RUNTIME_ENV: "local",
  VITALOS_DB_TARGET: "local",
  SUPABASE_URL: "http://127.0.0.1:57921",
};

describe("ensaio sintético Q3/Q4 — só servidor local contra banco em loopback", () => {
  test("as quatro condições juntas habilitam", () => {
    expect(isQ3Q4SyntheticRehearsal(LOCAL)).toBe(true);
    expect(isQ3Q4SyntheticRehearsal({ ...LOCAL, SUPABASE_URL: "http://localhost:54321" })).toBe(true);
  });

  const recusas: Array<[string, Record<string, string | undefined>]> = [
    ["sem a variável", { ...LOCAL, VITALOS_Q3Q4_SYNTHETIC_REHEARSAL: undefined }],
    ["valor diferente de enabled", { ...LOCAL, VITALOS_Q3Q4_SYNTHETIC_REHEARSAL: "true" }],
    ["runtime não local", { ...LOCAL, VITALOS_RUNTIME_ENV: "staging" }],
    ["banco não local", { ...LOCAL, VITALOS_DB_TARGET: "remote" }],
    ["Supabase remoto", { ...LOCAL, SUPABASE_URL: "https://abc.supabase.co" }],
    ["host que só começa com localhost", { ...LOCAL, SUPABASE_URL: "http://localhost.attacker.example" }],
    ["URL inválida", { ...LOCAL, SUPABASE_URL: "not a url" }],
    ["URL ausente", { ...LOCAL, SUPABASE_URL: undefined }],
  ];
  for (const [nome, env] of recusas) {
    test(`recusa: ${nome}`, () => expect(isQ3Q4SyntheticRehearsal(env)).toBe(false));
  }
});

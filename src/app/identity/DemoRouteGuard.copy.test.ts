import { describe, expect, test } from "bun:test";
import { guardCopy } from "./DemoRouteGuard";

describe("texto do bloqueio de rota", () => {
  test("conta real não é tratada como modo demonstração", () => {
    const c = guardCopy("session");
    expect(c.eyebrow).toBe("Acesso restrito ao seu papel");
    expect(c.eyebrow.toLowerCase()).not.toContain("demonstra");
    expect(c.body).not.toContain("canário");
  });
  test("demonstração mantém a explicação da política", () => {
    const c = guardCopy("demo");
    expect(c.eyebrow).toContain("modo demonstração");
    expect(c.body).toContain("não substitui autenticação");
  });
});

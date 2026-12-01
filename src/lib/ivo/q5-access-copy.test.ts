import { describe, expect, test } from "bun:test";
import { q5AccessMessage } from "./q5-access-copy";

describe("mensagem de acesso da síntese do Q5", () => {
  test("recusa por papel fala da síntese, não de FIB-T, e dá próximo passo", () => {
    const m = q5AccessMessage(
      "forbidden",
      "A leitura FIB-T por setor é conduzida pelo RH da organização.",
    );
    expect(m).toContain("síntese do ciclo");
    expect(m).not.toContain("FIB-T");
    expect(m).toContain("Próximo passo");
  });
  test("outras categorias mantêm a mensagem do servidor", () => {
    expect(q5AccessMessage("backend", "Falhou.")).toBe("Falhou.");
  });
});

import { leaderAccessMessage } from "./q5-access-copy";
describe("mensagem de acesso da visão de liderança", () => {
  test("recusa por papel não fala de FIB-T e dá próximo passo", () => {
    const m = leaderAccessMessage(
      "forbidden",
      "A leitura FIB-T por setor é conduzida pelo RH da organização.",
    );
    expect(m).not.toContain("FIB-T");
    expect(m).toContain("Próximo passo");
    expect(leaderAccessMessage("backend", "x")).toBe("x");
  });
});

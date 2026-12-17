// Guarda: a preferência de movimento reduzido do SISTEMA vale sempre, não só na primeira visita.
// O A11yProvider usa o sistema apenas como padrão inicial e depois a escolha salva vence; sem a regra de
// mídia abaixo, quem ativa "reduzir movimento" no sistema depois da primeira visita seguia com animações.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const css = readFileSync(join(process.cwd(), "src/styles.css"), "utf8");

describe("movimento reduzido no CSS global", () => {
  test("há uma regra @media (prefers-reduced-motion: reduce) que zera animações e transições", () => {
    const start = css.search(/@media \(prefers-reduced-motion: reduce\)\s*\{/);
    expect(start).toBeGreaterThan(-1);
    const block = css.slice(start, start + 600);
    expect(block).toContain("animation-duration: 0.001ms !important");
    expect(block).toContain("transition-duration: 0.001ms !important");
  });

  test("a classe do provedor continua existindo (escolha manual no painel de acessibilidade)", () => {
    expect(css).toContain(".a11y-reduce-motion *");
  });
});

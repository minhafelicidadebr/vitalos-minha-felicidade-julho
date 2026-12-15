// Guarda 0.3c: o ícone de ajuda lê a persona demonstrativa quando não recebe o papel.
// Toda tela empresarial que o usa deve passar o papel efetivo (useEffectiveRole),
// para que conta real não veja a ajuda de uma persona salva no navegador.
import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const SRC = join(import.meta.dir, "..", "..");

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.tsx$/.test(name) && !/\.test\.tsx?$/.test(name)) out.push(full);
  }
  return out;
}

describe("ContextualHelp · papel efetivo nos chamadores", () => {
  const files = walk(SRC).filter((f) => !f.includes(join("features", "help")));
  test("todo <ContextualHelp> recebe roleId", () => {
    const sem: string[] = [];
    for (const file of files) {
      const src = readFileSync(file, "utf8");
      for (const m of src.matchAll(/<ContextualHelp\b[^>]*?\/>/gs)) {
        if (!/\broleId=/.test(m[0])) sem.push(relative(SRC, file).split("\\").join("/"));
      }
    }
    expect(sem).toEqual([]);
  });
});

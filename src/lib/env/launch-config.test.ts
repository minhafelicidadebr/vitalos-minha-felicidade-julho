// Guarda: as configurações de preview do Claude Code nunca iniciam o app por um caminho sem trava.
// Motivo (30/11/2026): `bun run dev` (= `vite dev`, exceção do sandbox do Lovable) lê o `.env` versionado,
// cujo VITE_SUPABASE_URL aponta para produção. O preview deve usar `dev:checked` (preflight, recusa produção)
// ou a pilha descartável (`--no-env-file`, preflight próprio com --db=local).
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

interface Launch {
  configurations: { name: string; runtimeExecutable: string; runtimeArgs: string[] }[];
}

const launch = JSON.parse(
  readFileSync(join(process.cwd(), ".claude/launch.json"), "utf8"),
) as Launch;
const scripts = (
  JSON.parse(readFileSync(join(process.cwd(), "package.json"), "utf8")) as {
    scripts: Record<string, string>;
  }
).scripts;

describe(".claude/launch.json", () => {
  test("nenhuma configuração usa o `dev` sem preflight nem `vite dev` direto", () => {
    for (const c of launch.configurations) {
      const line = [c.runtimeExecutable, ...c.runtimeArgs].join(" ");
      expect({
        name: c.name,
        bare: /\bbun run dev\b(?!:)/.test(line) || /\bvite\b/.test(line),
      }).toEqual({
        name: c.name,
        bare: false,
      });
    }
  });

  test("cada configuração é `dev:checked` ou a pilha descartável com --no-env-file", () => {
    for (const c of launch.configurations) {
      const guarded = c.runtimeArgs.includes("dev:checked");
      const disposable =
        c.runtimeArgs.includes("--no-env-file") &&
        c.runtimeArgs.includes("scripts/integ-local/app.ts");
      expect({ name: c.name, ok: guarded || disposable }).toEqual({ name: c.name, ok: true });
    }
  });

  test("o script apontado como guardado passa pelo preflight", () => {
    expect(scripts["dev:checked"]).toContain("preflight");
  });
});

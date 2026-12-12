// Guarda da integração enxuta do ECC (affaan-m/ECC@4adeee6) — ver docs/vitalos/ecc/INTEGRACAO_ECC_ENXUTA.md.
// Garante: 8 skills ECC + perfil VitalOS presentes, cópias Claude Code (.claude/skills) e
// Codex (.agents/skills) idênticas, origem/licença registradas e nenhum hook ativado.
import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const ROOT = resolve(import.meta.dir, "..");
const CLAUDE_DIR = join(ROOT, ".claude/skills");
const CODEX_DIR = join(ROOT, ".agents/skills");
const ECC_SHA = "4adeee6";
const ECC_SKILLS = [
  "strategic-compact",
  "iterative-retrieval",
  "contract-first",
  "product-capability",
  "click-path-audit",
  "eval-harness",
  "test-collaboration",
  "code-tour",
] as const;
const ALL_SKILLS = [...ECC_SKILLS, "vitalos-ecc-perfil"] as const;

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    return statSync(full).isDirectory() ? filesUnder(full) : [full];
  });
}

function frontmatter(text: string): string {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!match) throw new Error("SKILL.md sem frontmatter");
  return match[1];
}

describe("integração ECC enxuta", () => {
  test.each(ALL_SKILLS)("%s existe nas duas pastas com conteúdo idêntico", (skill) => {
    const claudeSkill = join(CLAUDE_DIR, skill);
    const codexSkill = join(CODEX_DIR, skill);
    expect(existsSync(join(claudeSkill, "SKILL.md"))).toBe(true);
    expect(existsSync(join(codexSkill, "SKILL.md"))).toBe(true);
    const claudeFiles = filesUnder(claudeSkill)
      .map((f) => relative(claudeSkill, f))
      .sort();
    const codexFiles = filesUnder(codexSkill)
      .map((f) => relative(codexSkill, f))
      .sort();
    expect(codexFiles).toEqual(claudeFiles);
    for (const file of claudeFiles) {
      expect(readFileSync(join(codexSkill, file), "utf8")).toBe(
        readFileSync(join(claudeSkill, file), "utf8"),
      );
    }
  });

  test.each(ALL_SKILLS)("%s tem frontmatter com name e description", (skill) => {
    const fm = frontmatter(readFileSync(join(CLAUDE_DIR, skill, "SKILL.md"), "utf8"));
    expect(fm).toMatch(new RegExp(`^name: ${skill}$`, "m"));
    expect(fm).toMatch(/^description: .{40,1024}$/m);
  });

  test.each(ECC_SKILLS)("%s registra origem ECC fixada e licença MIT", (skill) => {
    const fm = frontmatter(readFileSync(join(CLAUDE_DIR, skill, "SKILL.md"), "utf8"));
    expect(fm).toContain(`upstream: affaan-m/ECC@${ECC_SHA}`);
    expect(fm).toContain("license: MIT");
  });

  test("licença MIT do ECC acompanha as duas cópias", () => {
    for (const dir of [CLAUDE_DIR, CODEX_DIR]) {
      expect(readFileSync(join(dir, "ECC_LICENSE.txt"), "utf8")).toContain("MIT License");
    }
  });

  test("nenhum hook do ECC foi ativado", () => {
    const settings = JSON.parse(readFileSync(join(ROOT, ".claude/settings.json"), "utf8"));
    expect(settings.hooks).toBeUndefined();
    expect(existsSync(join(ROOT, ".claude/hooks"))).toBe(false);
    expect(existsSync(join(ROOT, ".codex/hooks.json"))).toBe(false);
    for (const skill of ALL_SKILLS) {
      for (const file of filesUnder(join(CLAUDE_DIR, skill))) {
        expect(file.endsWith(".md") || file.endsWith(".txt")).toBe(true);
      }
    }
  });

  test("AGENTS.md existe e continua enxuto (carregado em toda sessão do Codex)", () => {
    const agents = readFileSync(join(ROOT, "AGENTS.md"), "utf8");
    expect(agents.length).toBeLessThan(4000);
    expect(agents).toContain("bun run gate");
  });
});

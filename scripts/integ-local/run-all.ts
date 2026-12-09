// Orquestrador das provas locais: sobe a pilha descartável (vitalos-q1q2-integ), aplica a cadeia de migrations
// do checkout, inicia o app em 127.0.0.1:8094, roda TODAS as jornadas e derruba tudo ao final (mesmo se algo falhar).
// Só loopback e dados sintéticos; as jornadas recusam qualquer outro alvo. Nenhum segredo é impresso.
//
// Uso:  bun scripts/integ-local/run-all.ts            (completo)
//       bun scripts/integ-local/run-all.ts --keep     (não derruba a pilha, para depurar)
//       bun scripts/integ-local/run-all.ts --only=mo2,q1-review,browser
//
// Pré-requisitos: Docker em execução, `sh` no PATH (como nos demais scripts desta pasta) e as imagens da pilha.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const here = import.meta.dir;
const repo = join(here, "..", "..");
const envFile = join(here, ".env.integ");
const compose = join(here, "compose.yml");
const keep = process.argv.includes("--keep");
const only = process.argv
  .find((a) => a.startsWith("--only="))
  ?.slice(7)
  .split(",");

// Ordem importa: mo2 cria Alfa/Beta e as contas; as demais dependem dele (`isolation` também precisa da onda
// aberta por `respondent`); o navegador vai perto do fim e `removal` por último.
const JOURNEYS = [
  "onboarding",
  "mo2",
  "q1-review",
  "invite-revoke",
  "ondas-authz",
  "respondent",
  "first-rh",
  "isolation",
  "browser",
  "academia",
  "cycle",
  "q3q4",
  "removal",
] as const;

// Saída COMPLETA de cada jornada, preservada fora do repositório (a primeira falha não se perde numa repetição).
// Só dados sintéticos da pilha descartável. Pasta escolhível por VITALOS_E2E_LOG_DIR.
const sha = Bun.spawnSync(["git", "rev-parse", "--short", "HEAD"], { cwd: repo })
  .stdout.toString()
  .trim();
const logDir =
  process.env.VITALOS_E2E_LOG_DIR ??
  join(tmpdir(), `vitalos-e2e-${sha || "sem-git"}-${Date.now()}`);
mkdirSync(logDir, { recursive: true });
const file = (j: string) => join(here, j === "browser" ? "browser-journey.ts" : `${j}-journey.ts`);

type Result = { step: string; ok: boolean; seconds: number; detail: string };
const results: Result[] = [];

function sh(cmd: string[], opts: { cwd?: string; quiet?: boolean } = {}) {
  const r = Bun.spawnSync(cmd, { cwd: opts.cwd ?? repo, stdout: "pipe", stderr: "pipe" });
  const out = r.stdout.toString() + r.stderr.toString();
  if (!opts.quiet && r.exitCode !== 0) console.log(out.split(/\r?\n/).slice(-8).join("\n"));
  return { ok: r.exitCode === 0, out };
}
const dc = (...args: string[]) =>
  sh(["docker", "compose", "-f", compose, "--env-file", envFile, ...args], { quiet: true });

async function step(
  name: string,
  fn: () => Promise<{ ok: boolean; detail: string }> | { ok: boolean; detail: string },
) {
  const t0 = Date.now();
  console.log(`\n▶ ${name}`);
  let r: { ok: boolean; detail: string };
  try {
    r = await fn();
  } catch (e) {
    r = { ok: false, detail: (e as Error).message };
  }
  const seconds = Math.round((Date.now() - t0) / 1000);
  results.push({ step: name, ok: r.ok, seconds, detail: r.detail });
  console.log(`${r.ok ? "✔" : "✘"} ${name} (${seconds}s) ${r.detail}`);
  return r.ok;
}

let app: ReturnType<typeof Bun.spawn> | null = null;

function stopApp() {
  if (!app) return;
  if (process.platform === "win32")
    Bun.spawnSync(["taskkill", "/PID", String(app.pid), "/T", "/F"], {
      stdout: "ignore",
      stderr: "ignore",
    });
  else app.kill();
  app = null;
}

async function waitHttp(url: string, ms: number) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    try {
      const r = await fetch(url);
      if (r.status < 500) return true;
    } catch {
      /* ainda subindo */
    }
    await Bun.sleep(1500);
  }
  return false;
}

async function main() {
  if (!sh(["docker", "info"], { quiet: true }).ok) throw new Error("Docker não está em execução.");
  if (existsSync(join(repo, "node_modules")) === false)
    throw new Error("Dependências ausentes: rode `bun install`.");

  const ok1 = await step("pilha: chaves, banco, serviços e cadeia de migrations", () => {
    const k = sh(["bun", join(here, "keygen.ts")], { quiet: true });
    if (!k.ok) return { ok: false, detail: "keygen falhou" };
    const r = sh(["sh", join(here, "reset.sh")], { quiet: true });
    if (!r.ok)
      return { ok: false, detail: r.out.split(/\r?\n/).filter(Boolean).slice(-3).join(" | ") };
    dc("restart", "auth", "rest");
    return {
      ok: true,
      detail: r.out.split(/\r?\n/).filter((l) => /migrations aplicadas/.test(l))[0] ?? "",
    };
  });
  if (!ok1) return;

  const ok2 = await step("app em 127.0.0.1:8094 (sem .env, preflight local)", async () => {
    const log = join(tmpdir(), "vitalos-run-all-app.log");
    const f = Bun.file(log);
    app = Bun.spawn(["bun", "--no-env-file", join(here, "app.ts")], {
      cwd: repo,
      stdout: f,
      stderr: f,
    });
    const up = await waitHttp("http://localhost:8094/", 120_000);
    return { ok: up, detail: up ? "" : `não respondeu em 120s (log: ${log})` };
  });
  if (!ok2) return;

  for (const j of JOURNEYS) {
    if (only && !only.includes(j)) continue;
    await step(`jornada ${j}`, () => {
      const r = sh(["bun", "--no-env-file", file(j)], { quiet: true });
      writeFileSync(join(logDir, `${j}.log`), r.out);
      const lines = r.out.split(/\r?\n/);
      const pass = lines.filter((l) => /^PASS/.test(l)).length;
      const fail = lines.filter((l) => /^FAIL/.test(l));
      if (!r.ok || fail.length) {
        console.log(
          lines
            .filter((l) => /^FAIL|erro|Error/.test(l))
            .slice(0, 8)
            .join("\n"),
        );
      }
      return {
        ok: r.ok && fail.length === 0,
        detail: `${pass} PASS${fail.length ? `, ${fail.length} FAIL` : ""}`,
      };
    });
  }
}

try {
  await main();
} catch (e) {
  results.push({ step: "orquestração", ok: false, seconds: 0, detail: (e as Error).message });
  console.log(`✘ ${(e as Error).message}`);
} finally {
  if (keep) {
    console.log(
      "\n--keep: pilha e app mantidos (derrube com `docker compose ... down` e remova scripts/integ-local/.env.integ).",
    );
  } else {
    stopApp();
    if (existsSync(envFile)) {
      dc("down");
      rmSync(envFile, { force: true });
    }
    const left = sh(["docker", "ps", "--format", "{{.Names}}"], { quiet: true })
      .out.split(/\r?\n/)
      .filter((n) => n.includes("q1q2")).length;
    results.push({
      step: "limpeza: pilha derrubada e .env.integ removido",
      ok: left === 0,
      seconds: 0,
      detail: left ? `${left} container(s) restantes` : "",
    });
  }
}

console.log("\n──────── resumo ────────");
console.log(`SHA ${sha} · saídas completas por jornada em ${logDir}`);
for (const r of results)
  console.log(
    `${r.ok ? "PASS" : "FAIL"} · ${r.step}${r.detail ? ` · ${r.detail}` : ""} · ${r.seconds}s`,
  );
const failed = results.filter((r) => !r.ok).length;
console.log(
  failed
    ? `\nProvas locais: ${failed} etapa(s) falharam.`
    : "\nProvas locais: todas as etapas passaram.",
);
process.exit(failed ? 1 : 0);

// Capturas lado a lado por fatia do Painel do Ciclo GRO: tela da VitalOS (modo demonstração, backend
// FALSO) × tela de referência, em 390/1040/1440 px.
// Uso: VITALOS_DEMO_LOCAL_PASSWORD=... bun --no-env-file scripts/q1-gro/painel-capturas.ts <pasta> <nome>=<caminho>|<seletor>[|<url-ref>] ...
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { connectPage, navigate, shot, spawnEdge, viewport, waitFor } from "../ivo-cdp";

const [OUT, ...specs] = process.argv.slice(2);
if (!OUT || specs.length === 0) throw new Error("informe a pasta e ao menos uma tela");
const APP = process.env.VITALOS_PAINEL_APP ?? "http://localhost:8096";
const PASSWORD = process.env.VITALOS_DEMO_LOCAL_PASSWORD ?? "";
const telas = specs.map((s) => {
  const i = s.indexOf("=");
  const nome = s.slice(0, i);
  const resto = s.slice(i + 1);
  const [caminho, seletor, ref] = resto.split("|");
  return { nome, caminho: caminho!, seletor: seletor || "main", ref };
});
mkdirSync(OUT, { recursive: true });
const log = (s: string) => console.log(s);
const WIDTHS = [
  [390, 844, true],
  [1040, 900, false],
  [1440, 900, false],
] as const;

const edge = spawnEdge(9354, mkdtempSync(join(tmpdir(), "vitalos-capturas-")));
try {
  const cdp = await connectPage(9354);
  await cdp.send("Runtime.enable");
  await cdp.send("Log.enable");
  const erros = () =>
    cdp.events
      .filter((e) => e.method === "Runtime.exceptionThrown" || (e.method === "Runtime.consoleAPICalled" && e.params.type === "error") || e.method === "Log.entryAdded")
      .map((e) => JSON.stringify(e.params).slice(0, 400));
  await navigate(cdp, `${APP}/`);
  await cdp.eval(`localStorage.setItem("vita-persona", JSON.stringify({ state: { roleId: ${JSON.stringify(process.env.VITALOS_CAPTURA_PAPEL ?? "RH_ADMIN")} }, version: 0 })); true`);
  const unlocked = await cdp.eval<string>(
    `fetch("/api/apresentacao?scope=demo", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ password: ${JSON.stringify(PASSWORD)} }) }).then(r => r.status + "")`,
  );
  log(`desbloqueio da demo local: HTTP ${unlocked}`);
  for (const [w, h, mobile] of WIDTHS) {
    await viewport(cdp, w, h, mobile);
    for (const t of telas) {
      await navigate(cdp, `${APP}${t.caminho}`);
      try {
        await waitFor(cdp, `document.querySelector(${JSON.stringify(t.seletor)})`, `${t.nome} pronta`, 90000);
      } catch (e) {
        for (const l of erros().slice(-8)) log(`console: ${l}`);
        throw e;
      }
      await Bun.sleep(4000);
      await shot(cdp, OUT, `${t.nome}-vitalos-${w}`, log, false);
      if (!t.ref) continue;
      try {
        await navigate(cdp, t.ref);
        await Bun.sleep(6000);
        await shot(cdp, OUT, `${t.nome}-referencia-${w}`, log, false);
      } catch (e) {
        log(`referência indisponível em ${w}px: ${(e as Error).message.slice(0, 160)}`);
      }
    }
  }
  cdp.close();
} finally {
  edge.kill();
}

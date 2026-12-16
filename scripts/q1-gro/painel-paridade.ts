// Capturas de paridade do Painel do Ciclo GRO: referência × VitalOS (modo demonstração).
// App local com backend FALSO (nenhum banco real) e senha local da demo passada por ambiente.
// Uso: VITALOS_DEMO_LOCAL_PASSWORD=... bun --no-env-file scripts/q1-gro/painel-paridade.ts <pasta> [app] [referencia]
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { connectPage, navigate, shot, spawnEdge, viewport, waitFor } from "../ivo-cdp";

const OUT = process.argv[2];
if (!OUT) throw new Error("informe a pasta das capturas");
const APP = process.argv[3] ?? "http://localhost:8096";
const REF = process.argv[4] ?? "https://felicidadeparatodos2027.onrender.com/playbook-nr1/app";
const PASSWORD = process.env.VITALOS_DEMO_LOCAL_PASSWORD ?? "";
mkdirSync(OUT, { recursive: true });
const log = (s: string) => console.log(s);
const WIDTHS = [
  [390, 844, true],
  [1040, 900, false],
  [1440, 900, false],
] as const;

const edge = spawnEdge(9353, mkdtempSync(join(tmpdir(), "vitalos-painel-")));
try {
  const cdp = await connectPage(9353);
  await navigate(cdp, `${APP}/`);
  // Persona RH (menu) e desbloqueio da demo local.
  await cdp.eval(`localStorage.setItem("vita-persona", JSON.stringify({ state: { roleId: "RH_ADMIN" }, version: 0 })); true`);
  const unlocked = await cdp.eval<string>(
    `fetch("/api/apresentacao?scope=demo", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ password: ${JSON.stringify(PASSWORD)} }) }).then(r => r.status + "")`,
  );
  log(`desbloqueio da demo local: HTTP ${unlocked}`);

  for (const [w, h, mobile] of WIDTHS) {
    await viewport(cdp, w, h, mobile);
    await navigate(cdp, `${APP}/nr1/painel?demo=1`);
    await waitFor(cdp, `document.querySelector("[data-kpi=documentos]")`, "painel VitalOS pronto", 90000);
    await Bun.sleep(800);
    await shot(cdp, OUT, `vitalos-${w}`, log, true);
    if (w === 390) {
      await navigate(cdp, `${APP}/nr1/painel?modulo=aep`);
      await waitFor(cdp, `document.querySelector("#painel-todo-title")`, "módulo a fazer", 60000);
      await Bun.sleep(500);
      await shot(cdp, OUT, `vitalos-${w}-modulo-a-fazer`, log, false);
    }
    try {
      await navigate(cdp, REF);
      await Bun.sleep(6000);
      await shot(cdp, OUT, `referencia-${w}`, log, true);
    } catch (e) {
      log(`referência indisponível em ${w}px: ${(e as Error).message.slice(0, 160)}`);
    }
  }
  cdp.close();
} finally {
  edge.kill();
}

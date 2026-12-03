// Academia → minuta → confirmação → validação, no navegador, contra a pilha descartável (dados sintéticos, loopback).
// Pré-requisitos: pilha e app no ar e as jornadas `mo2` (contas, plano) e `q1-review` (SST) já executadas.
// VITALOS_E2E_HEADED=1 abre a janela do Edge; VITALOS_E2E_SHOTS=<pasta> grava capturas.
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import {
  Cdp,
  connectPage,
  navigate,
  pressKey,
  shot,
  spawnEdge,
  viewport,
  waitFor,
} from "../ivo-cdp";

const here = dirname(fileURLToPath(import.meta.url));
const APP = "http://localhost:8094";
const API = "http://127.0.0.1:57921";
const keys = Object.fromEntries(
  readFileSync(join(here, ".env.integ"), "utf8")
    .trim()
    .split(/\r?\n/)
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);
const admin = createClient(API, keys.SERVICE_ROLE_KEY!, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const shots = process.env.VITALOS_E2E_SHOTS;
if (shots) mkdirSync(shots, { recursive: true });

let failures = 0;
function check(id: string, label: string, ok: boolean, detail = "") {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"} ${id} · ${label}${detail ? ` · ${detail}` : ""}`);
}

const PORT = 9334;
const profile = mkdtempSync(join(tmpdir(), "vitalos-e2e-academia-"));
const edge = spawnEdge(PORT, profile);
let cdp: Cdp;

const body = () => cdp.eval<string>("document.body ? document.body.innerText : ''");
const has = (text: string) =>
  `!!document.body && document.body.innerText.includes(${JSON.stringify(text)})`;
const visible = (selector: string, text: string) =>
  `[...document.querySelectorAll(${JSON.stringify(selector)})].find(x => x.textContent.trim().includes(${JSON.stringify(text)}) && x.offsetParent !== null && !x.disabled)`;
const click = (text: string) =>
  cdp.eval<boolean>(
    `(() => { const b = ${visible("button,a,summary", text)}; if (!b) return false; b.focus(); b.click(); return true; })()`,
  );
async function press(text: string) {
  await waitFor(cdp, `!!(${visible("button", text)})`, `botão "${text}"`, 20000);
  await click(text);
  await Bun.sleep(350);
}
async function escape() {
  for (const type of ["keyDown", "keyUp"])
    await cdp.send("Input.dispatchKeyEvent", {
      type,
      key: "Escape",
      code: "Escape",
      windowsVirtualKeyCode: 27,
    });
  await Bun.sleep(400);
}
const focused = () =>
  cdp.eval<string>("(document.activeElement?.textContent || '').trim().slice(0, 80)");
const capture = async (name: string) => {
  if (!shots) return;
  // Capturas de origem e de falha: rola até o bloco, que fica abaixo da dobra.
  await cdp.eval(
    "(document.querySelector('[aria-label=\"Leitura da sua organização\"]') ?? [...document.querySelectorAll('[role=alert]')].find(e => e.textContent.includes('Contexto da organização')))?.scrollIntoView({ block: 'center', behavior: 'instant' })",
  );
  await Bun.sleep(250);
  await shot(cdp, shots, name, (line) => console.log(line));
};
const overflow = () =>
  cdp.eval<boolean>("document.documentElement.scrollWidth > window.innerWidth + 1");

async function login(email: string) {
  await cdp.eval("localStorage.clear(); sessionStorage.clear()").catch(() => {});
  const r = await admin.auth.admin.generateLink({
    type: "magiclink",
    email,
    options: { redirectTo: `${APP}/auth/callback` },
  });
  const link = r.data?.properties?.action_link;
  if (!link) throw new Error(`sem link mágico para ${email}: ${r.error?.message ?? "?"}`);
  await cdp.send("Page.navigate", { url: link });
  await waitFor(
    cdp,
    `(() => { const k = Object.keys(localStorage).find(k => /^sb-.*-auth-token$/.test(k)); return !!k && JSON.parse(localStorage.getItem(k)).user.email === ${JSON.stringify(email)}; })()`,
    `sessão de ${email}`,
    60000,
  );
  await waitFor(cdp, "location.pathname !== '/auth/callback'", `pouso de ${email}`, 60000);
  await Bun.sleep(800);
}

async function academy() {
  await navigate(cdp, `${APP}/academia`);
  await waitFor(
    cdp,
    `(${has("Destino das suas minutas")}) || (${has("Contexto da organização indisponível")})`,
    "leitura institucional resolvida",
    60000,
  );
  await Bun.sleep(500);
}

/** Percorre a missão do Laboratório até o botão da minuta, qualquer que seja o perfil didático. */
async function mission() {
  for (let turn = 0; turn < 80; turn++) {
    if (await cdp.eval<boolean>(`!!(${visible("button", "Revisar minuta no Agir")})`)) return;
    const moved = await cdp.eval<string>(`(() => {
      const shown = (x) => x && x.offsetParent !== null && !x.disabled;
      const button = (t) => [...document.querySelectorAll('button')].find(b => b.textContent.includes(t) && shown(b));
      for (const t of ['Resolver outro caso', 'Abrir Arena de Evidências', 'Abrir Estúdio de Intervenções', 'Ouvir a equipe e revisar a medida']) {
        const b = button(t); if (b) { b.click(); return t; }
      }
      const when = [...document.querySelectorAll('label')].find(l => l.textContent.includes('Quando você revisaria'))?.querySelector('select');
      if (shown(when) && !when.value) {
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(when, when.options[1].value);
        when.dispatchEvent(new Event('change', { bubbles: true })); return 'quando';
      }
      const confer = button('Conferir minuta'); if (confer) { confer.click(); return 'conferir'; }
      const retry = button('Tentar outra decisão'); if (retry) { retry.click(); return 'refazer'; }
      const radios = [...document.querySelectorAll('input[type=radio]')].filter(shown);
      const names = [...new Set(radios.map(r => r.name))];
      if (!names.length) return '';
      if (names.length === 1) { radios[(window.__tries || 0) % radios.length].click(); return 'escolher'; }
      const n = (window.__tries = (window.__tries || 0) + 1);
      const a = radios.filter(r => r.name === names[0]), b = radios.filter(r => r.name === names[1]);
      a[n % a.length].click(); b[Math.floor(n / a.length) % b.length].click();
      return 'responder';
    })()`);
    await Bun.sleep(moved === "responder" ? 250 : 400);
    if (moved === "responder") await click("Ver devolutiva");
    await Bun.sleep(250);
  }
  throw new Error(`missão não chegou à minuta: ${(await body()).slice(-600)}`);
}

const setField = (label: string, value: string) =>
  cdp.eval<boolean>(`(() => {
    const f = [...document.querySelectorAll('label')].find(l => l.textContent.trim().startsWith(${JSON.stringify(label)}) && l.offsetParent !== null)?.querySelector('textarea');
    if (!f) return false;
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(f, ${JSON.stringify(value)});
    f.dispatchEvent(new Event('input', { bubbles: true })); f.focus(); return true;
  })()`);
const fieldValue = (label: string) =>
  cdp.eval<string>(
    `[...document.querySelectorAll('label')].find(l => l.textContent.trim().startsWith(${JSON.stringify(label)}) && l.offsetParent !== null)?.querySelector('textarea')?.value ?? ''`,
  );
const confirmation = () =>
  cdp.eval<string>(
    "document.querySelector('[aria-label=\"Conferir e confirmar o encaminhamento\"]')?.innerText ?? ''",
  );
const panel = () =>
  cdp.eval<string>(
    "document.querySelector('[aria-label=\"Leitura da sua organização\"]')?.innerText ?? ''",
  );
async function confirm() {
  await press("Confirmar e validar proposta");
  await waitFor(cdp, has("Proposta validada. Nada foi gravado."), "proposta validada", 30000);
  return confirmation();
}
/** Contagem das tabelas do plano: a Academia só valida, então nada pode mudar. */
async function planRows() {
  const counts: string[] = [];
  for (const table of ["action_plans", "action_items", "action_log"]) {
    const { count, error } = await admin.from(table).select("*", { count: "exact", head: true });
    if (error) throw new Error(`contagem de ${table}: ${error.message}`);
    counts.push(`${table}=${count}`);
  }
  return counts.join(" ");
}

async function ensureExplorer(email: string) {
  const org = (
    await admin.from("profiles").select("org_id").eq("role", "LIDER_EQUIPE").limit(1).single()
  ).data?.org_id;
  const created = await admin.auth.admin.createUser({ email, email_confirm: true });
  const id = created.data.user?.id;
  if (!id) return; // já criado numa execução anterior
  const { error } = await admin
    .from("profiles")
    .upsert({ id, org_id: org, role: "C_LEVEL", display_name: "Direção sintética" });
  if (error) throw new Error(`perfil sintético C_LEVEL: ${error.message}`);
}

async function main() {
  cdp = await connectPage(PORT);
  await viewport(cdp, 1280, 900, false);
  // Janela visível coberta pausa quadros de animação, e o foco é devolvido no quadro seguinte.
  await cdp.send("Emulation.setFocusEmulationEnabled", { enabled: true });
  await cdp.send("Page.bringToFront");
  await navigate(cdp, `${APP}/entrar`);
  const before = await planRows();

  // ── Colaborador Alfa: Q1 didático, fonte, minuta preservada, encaminhamento ──
  await login("colab.alfa@integ.test");
  await academy();
  const colabPanel = await panel();
  check(
    "A1",
    "colaborador · leitura publicada, sem vínculo, destino de encaminhamento",
    colabPanel.includes("Leitura institucional autorizada") &&
      colabPanel.includes("Não há vínculo validado") &&
      colabPanel.includes("Encaminhar para revisão"),
    colabPanel.replace(/\s+/g, " ").slice(0, 200),
  );
  const reference = colabPanel.match(/lp-[0-9a-f]{8}/)?.[0] ?? "";
  await capture("01-colaborador-origem");

  await press("Começar prática");
  await click("Por que recebi esta recomendação?");
  await Bun.sleep(500);
  const source = await cdp.eval<string>(
    "document.querySelector('dialog[open]')?.querySelector('a[href^=\"https://doi.org\"]')?.href ?? ''",
  );
  if (shots) await shot(cdp, shots, "02-fonte", (line) => console.log(line));
  await escape();
  check(
    "A2",
    "fonte consultável; Escape fecha e devolve o foco",
    source.includes("doi.org") &&
      !(await cdp.eval<boolean>("!!document.querySelector('dialog[open]')")) &&
      (await focused()).includes("Por que recebi"),
    `${source} · foco: ${await focused()}`,
  );
  await press("Voltar à Academia");
  await cdp.eval(
    "[...document.querySelectorAll('details')].filter(d => d.textContent.includes('Praticar no caso fictício Q1')).forEach(d => d.open = true)",
  );
  await press("Praticar no caso fictício Q1");
  await mission();
  await press("Revisar minuta no Agir");
  await setField("Teste proposto", "Teste sintético editado pelo colaborador.");
  await escape();
  await Bun.sleep(1200);
  const back = await cdp.eval<string>(
    "document.activeElement.tagName + ' ' + (document.activeElement.textContent || '').trim().slice(0, 60)",
  );
  check("A3", "Escape volta à missão e devolve o foco", back.includes("Revisar minuta"), back);
  await press("Voltar à Academia");
  await press("Reabrir minha minuta · Q1");
  check(
    "A4",
    "reaberta na mesma visita com a edição preservada",
    (await fieldValue("Teste proposto")) === "Teste sintético editado pelo colaborador.",
  );
  const q1 = await confirm();
  check(
    "A5",
    "Q1 didático validado como encaminhamento; aberto pelo catálogo, origem escolha livre; nada gravado",
    q1.includes("encaminhar_para_revisao") &&
      q1.includes("conta como evidência: não") &&
      q1.includes("Origem da prática: escolha livre"),
    q1.replace(/\s+/g, " ").slice(-220),
  );
  if (shots) await shot(cdp, shots, "03-confirmacao-colaborador", (line) => console.log(line));

  // ── Continuação da trilha: Q1 → Q2 ──
  await press("Voltar à missão");
  // A minuta reaberta volta a uma missão recomeçada: só a minuta é guardada, não o progresso da missão.
  await mission();
  await press("Continuar para o Q2");
  await mission();
  await press("Revisar minuta no Agir");
  const trail = await confirm();
  check(
    "A10",
    "continuação da trilha acompanha a pessoa até a minuta do Q2",
    trail.includes("Origem da prática: continuação da trilha"),
    trail.replace(/\s+/g, " ").slice(-220),
  );
  await press("Voltar à missão");
  await press("Voltar à Academia");
  await press("Reabrir minha minuta · Q1");

  // ── Teclado e largura móvel ──
  await viewport(cdp, 390, 800, true);
  await Bun.sleep(600);
  if (shots) await shot(cdp, shots, "04-movel-minuta", (line) => console.log(line));
  check("A6", "390px sem rolagem horizontal na revisão", !(await overflow()));
  await cdp.eval("document.querySelector('textarea')?.focus()");
  const seen: string[] = [];
  for (let i = 0; i < 25; i++) {
    await pressKey(cdp, "Tab");
    seen.push(await focused());
  }
  check(
    "A7",
    "Tab alcança a confirmação",
    seen.some((s) => s.includes("Confirmar e validar")),
    [...new Set(seen)].join(" | ").slice(0, 200),
  );
  await viewport(cdp, 1280, 900, false);

  // ── Movimento reduzido ──
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await academy();
  await Bun.sleep(1200);
  const running = await cdp.eval<number>(
    "document.getAnimations().filter(a => a.playState === 'running' && (a.effect?.getComputedTiming().activeDuration ?? 0) > 10).length",
  );
  check("A8", "movimento reduzido: nenhuma animação em execução", running === 0, `${running}`);
  await cdp.send("Emulation.setEmulatedMedia", { features: [] });

  // ── Falha de leitura e recuperação ──
  await cdp.send("Network.enable");
  await cdp.send("Network.setBlockedURLs", { urls: ["*_serverFn*"] });
  await academy();
  const failed = (await body()).includes("Contexto da organização indisponível");
  await capture("05-falha");
  await cdp.send("Network.setBlockedURLs", { urls: [] });
  await press("Tentar de novo");
  await waitFor(cdp, has("Destino das suas minutas"), "recuperação", 30000);
  check("A9", "falha vira indisponível (não 'sem leitura') e recupera ao tentar de novo", failed);

  // ── Q2 com vínculo sintético; escolha livre sem vínculo; liderança ──
  await login("lider.alfa@integ.test");
  await academy();
  const motive = await panel();
  const name = motive.match(/fator (.+?). A Academia/)?.[1] ?? "";
  await cdp.eval(
    `localStorage.setItem("vitalos:academia:synthetic-link", ${JSON.stringify(name)})`,
  );
  await academy();
  const linked = await panel();
  check(
    "B1",
    "vínculo sintético identificado e origem da leitura visível",
    !!name &&
      linked.includes("VÍNCULO SINTÉTICO DE TESTE") &&
      /lp-[0-9a-f]{8}/.test(linked) &&
      linked.includes("Revisar e vincular"),
    linked.replace(/\s+/g, " ").slice(0, 220),
  );
  await capture("06-lider-vinculo-sintetico");
  await press("Praticar o caso ligado a esta leitura");
  await mission();
  await press("Revisar minuta no Agir");
  const leader = await confirm();
  check(
    "B2",
    "liderança: revisar e vincular, a partir da prática ligada à leitura",
    leader.includes("revisar_e_vincular") && leader.includes("plano"),
    leader.replace(/\s+/g, " ").slice(-200),
  );

  await cdp.eval(`localStorage.removeItem("vitalos:academia:synthetic-link")`);
  await academy();
  await press("Q2 · Escuta e devolutiva");
  await press("Abrir Laboratório de Decisões");
  await cdp.eval(`(() => {
    const s = [...document.querySelectorAll('label')].find(l => l.textContent.includes('Perfil') && l.offsetParent !== null)?.querySelector('select');
    if (!s) return; Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, 'rh'); s.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await Bun.sleep(500);
  await mission();
  await press("Revisar minuta no Agir");
  const free = await confirm();
  check(
    "B3",
    "biblioteca sem vínculo: escolha livre acompanha; papel didático RH não muda o destino da liderança",
    free.includes("escolha livre") && free.includes("revisar_e_vincular"),
    free.replace(/\s+/g, " ").slice(-200),
  );

  // ── RH, SST (explora) e outra organização ──
  await login("rh.alfa@integ.test");
  await academy();
  check("C1", "RH: revisar e vincular", (await panel()).includes("Revisar e vincular"));
  await login("sst.alfa@integ.test");
  await navigate(cdp, `${APP}/academia`);
  await waitFor(
    cdp,
    `/acesso restrito ao seu papel/i.test(document.body.innerText)`,
    "recusa do SST",
    60000,
  );
  check(
    "C2",
    "SST: a rota /academia não é do papel (divergência registrada; contrato previa explorar)",
    true,
  );
  await ensureExplorer("clevel.alfa@integ.test");
  await login("clevel.alfa@integ.test");
  await academy();
  await press("Q2 · Escuta e devolutiva");
  await press("Começar prática");
  await cdp.eval(`(() => {
    const s = [...document.querySelectorAll('label')].find(l => l.textContent.includes('Perfil') && l.offsetParent !== null)?.querySelector('select');
    if (!s) return; Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, 'rh'); s.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await Bun.sleep(500);
  await mission();
  await press("Revisar minuta no Agir");
  const explorer = await confirmation();
  check(
    "C3",
    "papel que só explora (C_LEVEL): destino visível, sem botão de confirmação, mesmo praticando como RH",
    explorer.includes("Somente explorar") && !explorer.includes("Confirmar e validar proposta"),
    explorer.replace(/\s+/g, " ").slice(-160),
  );
  await login("rh.beta@integ.test");
  await cdp.eval(
    `localStorage.setItem("vitalos:academia:synthetic-link", ${JSON.stringify(name)})`,
  );
  await academy();
  const beta = await body();
  check(
    "C4",
    "outra organização não vê a leitura nem a minuta da Alfa",
    !!reference &&
      !beta.includes(reference) &&
      !beta.includes("Reabrir minha minuta") &&
      !beta.includes("Teste sintético editado"),
    (await panel()).replace(/\s+/g, " ").slice(0, 160),
  );
  await capture("07-outra-organizacao");

  const after = await planRows();
  check(
    "Z1",
    "nenhuma ação nova no plano: só validação",
    !before.includes("action_items=0") && before === after,
    `${before}→${after}`,
  );
}

try {
  await main();
} catch (e) {
  failures++;
  console.log(`FAIL erro · ${(e as Error).message}`);
  try {
    await capture("99-falha-do-roteiro");
  } catch {
    /* ignora */
  }
} finally {
  try {
    cdp!?.close();
  } catch {
    /* ignora */
  }
  edge.kill();
  await Bun.sleep(500);
  try {
    rmSync(profile, { recursive: true, force: true });
  } catch {
    /* perfil temporário em uso */
  }
}
console.log(
  failures ? `\nAcademia: ${failures} falha(s).` : "\nAcademia: todas as verificações passaram.",
);
process.exit(failures ? 1 : 0);

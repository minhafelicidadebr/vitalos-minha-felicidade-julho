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
    `(${has("Destino das suas minutas")}) || (${has("Contexto da organização indisponível")}) || (${has("Q2 ainda não habilitado")})`,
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

// ── Somente teclado: nenhum click() nem focus() por script no caminho ──
const KEYS = { Tab: 9, Enter: 13, Space: 32, ArrowDown: 40 } as const;
async function key(name: keyof typeof KEYS) {
  const base = {
    key: name === "Space" ? " " : name,
    code: name,
    windowsVirtualKeyCode: KEYS[name],
  };
  const text = name === "Enter" ? "\r" : name === "Space" ? " " : undefined;
  await cdp.send("Input.dispatchKeyEvent", { type: "keyDown", ...base, ...(text ? { text } : {}) });
  await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", ...base });
  await Bun.sleep(40);
}
async function tabTo(test: string, label: string) {
  for (let i = 0; i < 250; i++) {
    const here = "(() => { const e = document.activeElement; return !!e && (" + test + "); })()";
    if (await cdp.eval<boolean>(here)) return;
    await key("Tab");
  }
  throw new Error("Tab não alcançou: " + label);
}
async function enterOn(text: string) {
  await waitFor(cdp, "!!(" + visible("button", text) + ")", "botão " + text, 20000);
  await tabTo(
    "e.tagName === 'BUTTON' && e.textContent.trim().includes(" + JSON.stringify(text) + ")",
    text,
  );
  await key("Enter");
  await Bun.sleep(450);
}
/** Mesma missão de mission(), operada só por Tab, Enter, Espaço e setas. */
async function keyboardMission() {
  let tries = 0;
  for (let turn = 0; turn < 80; turn++) {
    if (await cdp.eval<boolean>("!!(" + visible("button", "Revisar minuta no Agir") + ")")) return;
    const step = await cdp.eval<{
      kind: string;
      text?: string;
      names?: string[];
      sizes?: number[];
    }>(
      "(() => {" +
        "const shown = (x) => x && x.offsetParent !== null && !x.disabled;" +
        "const has = (t) => [...document.querySelectorAll('button')].some(b => b.textContent.includes(t) && shown(b));" +
        "for (const t of ['Resolver outro caso', 'Abrir Arena de Evidências', 'Abrir Estúdio de Intervenções', 'Ouvir a equipe e revisar a medida']) if (has(t)) return { kind: 'button', text: t };" +
        "const when = [...document.querySelectorAll('label')].find(l => l.textContent.includes('Quando você revisaria'))?.querySelector('select');" +
        "if (shown(when) && !when.value) return { kind: 'select' };" +
        "for (const t of ['Conferir minuta', 'Tentar outra decisão']) if (has(t)) return { kind: 'button', text: t };" +
        "const radios = [...document.querySelectorAll('input[type=radio]')].filter(shown);" +
        "const names = [...new Set(radios.map(r => r.name))];" +
        "if (!names.length) return { kind: 'wait' };" +
        "return { kind: 'radio', names, sizes: names.map(n => radios.filter(r => r.name === n).length) };" +
        "})()",
    );
    if (step.kind === "button") await enterOn(step.text!);
    else if (step.kind === "select") {
      await tabTo(
        "e.tagName === 'SELECT' && !!e.closest('label')?.textContent.includes('Quando você revisaria')",
        "quando revisar",
      );
      await key("ArrowDown");
    } else if (step.kind === "radio") {
      let n = ++tries;
      for (let g = 0; g < Math.min(step.names!.length, 2); g++) {
        await tabTo("e.type === 'radio' && e.name === " + JSON.stringify(step.names![g]), "opção");
        await key("Space");
        for (let i = 0; i < n % step.sizes![g]!; i++) await key("ArrowDown");
        n = Math.floor(n / step.sizes![g]!);
      }
      await Bun.sleep(200);
      if (await cdp.eval<boolean>("!!(" + visible("button", "Ver devolutiva") + ")"))
        await enterOn("Ver devolutiva");
    }
    await Bun.sleep(350);
  }
  throw new Error("missão por teclado não chegou à minuta: " + (await body()).slice(-600));
}
function sql(text: string) {
  const r = Bun.spawnSync(
    [
      "docker",
      "exec",
      "-i",
      "vitalos-q1q2-integ-db",
      "psql",
      "-U",
      "postgres",
      "-d",
      "postgres",
      "-X",
      "-q",
      "-tA",
      "-v",
      "ON_ERROR_STOP=1",
    ],
    { stdin: new TextEncoder().encode(text) },
  );
  if (r.exitCode !== 0) throw new Error("SQL falhou: " + r.stderr.toString().slice(0, 200));
  return r.stdout.toString().trim();
}
const setBetaQ2 = (enabled: boolean) =>
  sql(
    "update public.org_module_entitlements set enabled=" +
      enabled +
      " where module='Q2' and org_id=(select id from public.organizations where slug='mo2-beta') returning enabled;",
  );

/** Abre a gaveta do menu (390 px) e segue o item pelo nome. */
async function openFromMenu(label: string) {
  await viewport(cdp, 390, 800, true);
  await Bun.sleep(500);
  await cdp.eval("document.querySelector('[aria-label=\"Abrir menu\"]').click()");
  await waitFor(cdp, "!!(" + visible("a", label) + ")", "item " + label, 20000);
  if (shots && label === "Academia Viva") await shot(cdp, shots, "11-sst-menu", () => {});
  await click(label);
  await Bun.sleep(2500);
  await viewport(cdp, 1280, 900, false);
  await Bun.sleep(500);
}
const path = () => cdp.eval<string>("location.pathname");
const blocked = async () => /acesso restrito ao seu papel/i.test(await body());
const labText = () =>
  cdp.eval<string>(
    "document.querySelector('[aria-label=\"Missão do Laboratório de Decisões\"]')?.innerText ?? ''",
  );

async function ensureSst(email: string, slug: string) {
  const org = (await admin.from("organizations").select("id").eq("slug", slug).single()).data?.id;
  const created = await admin.auth.admin.createUser({ email, email_confirm: true });
  const id = created.data.user?.id;
  if (!id) return;
  const { error } = await admin
    .from("profiles")
    .upsert({ id, org_id: org, role: "SST_PROFISSIONAL", display_name: "SST sintético" });
  if (error) throw new Error("perfil sintético SST: " + error.message);
}

async function sstJourney(factor: string, reference: string) {
  // ── SST designado na Alfa (designação feita pela jornada q1-review) ──
  await login("sst.alfa@integ.test");
  await navigate(cdp, APP + "/sst");
  await Bun.sleep(3000);
  await openFromMenu("Academia Viva");
  await waitFor(cdp, has("Destino das suas minutas"), "Academia pelo menu", 60000);
  check("S1", "SST: Academia Viva pelo menu", (await path()) === "/academia" && !(await blocked()));
  await openFromMenu("Preparação técnica do Q1");
  await waitFor(cdp, has("Revisão técnica do ciclo"), "revisão técnica", 60000);
  await Bun.sleep(2000);
  const prep = await body();
  check(
    "S2",
    "SST designado: entrada direta do menu abre a preparação técnica do Q1",
    (await path()) === "/ivo-integral/preparar-q1" && !(await blocked()),
    prep.slice(prep.indexOf("Revisão técnica do ciclo")).replace(/\s+/g, " ").slice(0, 200),
  );
  await capture("12-sst-preparacao");
  await navigate(cdp, APP + "/academia/ciencia");
  await Bun.sleep(3500);
  check(
    "S3",
    "SST: /academia/ciencia por URL direta",
    !(await blocked()) && /ci[êe]ncia em pr[áa]tica/i.test(await body()),
  );
  await academy();
  const own = await panel();
  check(
    "S4",
    "SST: /academia por URL direta mostra a leitura autorizada da Alfa, só para explorar",
    !!reference && own.includes(reference) && own.includes("Somente explorar"),
    own.replace(/\s+/g, " ").slice(0, 200),
  );

  // Q1 e Q2 didáticos: o papel do exercício não muda o destino da sessão.
  for (const stage of ["Q1", "Q2"] as const) {
    if (stage === "Q2") await press("Q2 · Escuta e devolutiva");
    await press("Começar prática");
    await mission();
    const lab = await labText();
    await press("Revisar minuta no Agir");
    await setField("Teste proposto", "Minuta " + stage + " guardada pelo SST.");
    const draft = await confirmation();
    const view = await body();
    check(
      "S5" + stage,
      stage + ": cenário fictício identificado; sem confirmação mesmo com papel didático",
      lab.includes("Curadoria por perfil · Caso fictício") &&
        !lab.includes("Leitura fictícia") &&
        view.includes("Agir · Revisar proposta de prática") &&
        view.includes("vem de um cenário fictício") &&
        draft.includes("Somente explorar") &&
        !draft.includes("Confirmar e validar proposta"),
    );
    await press("Voltar à missão");
    await press("Voltar à Academia");
  }
  for (const [id, entry, stage] of [
    ["S6", "Retomar planejamento Q2", "Q2"],
    ["S7", "Reabrir minha minuta · Q1", "Q1"],
    ["S8", "Reabrir minha minuta · Q2", "Q2"],
  ] as const) {
    await press(entry);
    if (id === "S6") await press("Revisar minuta no Agir");
    check(
      id,
      entry + " preserva a minuta",
      (await fieldValue("Teste proposto")) === "Minuta " + stage + " guardada pelo SST.",
    );
    await press("Voltar à missão");
    await press("Voltar à Academia");
  }

  // Prática aberta pela leitura (vínculo sintético): a origem institucional é nomeada.
  await cdp.eval(
    "localStorage.setItem('vitalos:academia:synthetic-link', " + JSON.stringify(factor) + ")",
  );
  await academy();
  await press("Praticar o caso ligado a esta leitura");
  const linkedLab = await labText();
  check(
    "S9",
    "prática aberta pela leitura nomeia a leitura e mantém o caso como fictício",
    linkedLab.includes("vínculo sintético de teste") &&
      linkedLab.includes("Referência da leitura: " + reference) &&
      linkedLab.includes("cenário fictício"),
    linkedLab.replace(/\s+/g, " ").slice(0, 200),
  );
  await capture("13-sst-origem");

  // ── SST de outra organização ──
  await ensureSst("sst.beta@integ.test", "mo2-beta");
  await login("sst.beta@integ.test");
  await cdp.eval(
    "localStorage.setItem('vitalos:academia:synthetic-link', " + JSON.stringify(factor) + ")",
  );
  await navigate(cdp, APP + "/sst");
  await Bun.sleep(3000);
  await openFromMenu("Academia Viva");
  await waitFor(cdp, has("Destino das suas minutas"), "Academia pelo menu (Beta)", 60000);
  const other = await panel();
  const whole = await body();
  check(
    "S10",
    "SST Beta: pelo menu, sem leitura elegível e sem nada da Alfa",
    other.includes("Sem leitura elegível") &&
      other.includes("Somente explorar") &&
      !whole.includes(reference) &&
      !whole.includes("Praticar o caso ligado") &&
      !whole.includes("Reabrir minha minuta"),
    other.replace(/\s+/g, " ").slice(0, 160),
  );
  await academy();
  const direct = !(await blocked()) && !(await body()).includes(reference);
  await navigate(cdp, APP + "/academia/ciencia");
  await Bun.sleep(3500);
  check(
    "S11",
    "SST Beta: as duas rotas por URL direta, sem a leitura da Alfa",
    direct && !(await blocked()),
  );
}

/** Fonte, decisão, segundo cenário, devolutiva, revisão por perfil e retomada na etapa 4. */
async function transferJourney() {
  const heading = "O que mudou entre os casos?";
  const compared = () => cdp.eval<boolean>(has(heading));
  const pick = async (choice: string, reason: number) => {
    await cdp.eval(
      "[...document.querySelectorAll('label')].find(l => l.offsetParent !== null && l.textContent.includes(" +
        JSON.stringify(choice) +
        ") && l.querySelector('input[type=radio]')).querySelector('input').click()",
    );
    await Bun.sleep(300);
    await cdp.eval(
      "[...document.querySelectorAll('fieldset')].find(f => f.offsetParent !== null && f.querySelector('legend')?.textContent.includes('O que pesou')).querySelectorAll('input')[" +
        reason +
        "].click()",
    );
    await Bun.sleep(300);
    await press("Ver devolutiva");
  };
  const when =
    "[...document.querySelectorAll('label')].find(l => l.textContent.includes('Quando você revisaria') && l.offsetParent !== null)?.querySelector('select')";

  for (const c of [
    {
      id: "T1",
      stage: "Q1",
      email: "sst.alfa@integ.test",
      role: "sst",
      label: "SST",
      first: "Observar a atividade nos horários críticos",
      wrong: "Repetir o ajuste de prazos",
      right: "Conferir nos horários de pico",
      reason: 1,
      texts: ["cobertura e apoio na troca de turno", "a carga passou para outro turno"],
      question: "a fila diminuiu de manhã, mas aumentou na troca de turno da tarde",
      answer: "Observe a atividade nos dois horários",
      limit: "A distribuição da carga entre os turnos precisa ser verificada",
    },
    {
      id: "T2",
      stage: "Q2",
      email: "lider.alfa@integ.test",
      role: "lideranca",
      label: "Liderança",
      first: "Confirmar o que a equipe espera saber",
      wrong: "Repetir o acordo de prazo",
      right: "Oferecer, com apoio do RH",
      reason: 0,
      texts: [
        "deixam de chegar por receio de exposição",
        "pactue com o RH",
        "diga quando você dará retorno",
      ],
      question: "só o RH pode mudar o canal",
      answer: "Dê uma atualização coletiva sem identificar",
      limit: "escolhas a testar com a equipe",
    },
  ]) {
    await login(c.email);
    const key_ = "vitalos:academia:" + c.stage.toLowerCase() + ":review:v2:" + c.role;
    const saved = JSON.stringify({
      dueAt: "2090-01-01T12:00:00Z",
      schedule: { repetition: 1, easiness: 2.5, intervalDays: 1, lapses: 0 },
      nextVariant: 1,
    });
    await cdp.eval(
      "localStorage.setItem(" + JSON.stringify(key_) + ", " + JSON.stringify(saved) + ")",
    );
    const stored = () => cdp.eval<string>("localStorage.getItem(" + JSON.stringify(key_) + ")");
    await academy();
    // O cartão salvo repete o nome da etapa: o seletor da trilha é o de texto exato.
    if (c.stage === "Q2")
      await cdp.eval(
        "[...document.querySelectorAll('button')].find(b => b.offsetParent !== null && b.textContent.trim() === 'Q2 · Escuta e devolutiva').click()",
      );
    await press("Começar prática");
    const start = await labText();
    check(
      c.id + "a",
      c.stage + " " + c.label + ": origem do caso identificada na abertura",
      start.includes(c.stage + " · " + c.label + " · Caso fictício") &&
        start.includes("Curadoria por perfil · Caso fictício"),
      start.replace(/\s+/g, " ").slice(0, 160),
    );
    await pick(c.first, 0);
    const early = await compared();
    await press("Resolver outro caso");
    await pick(c.wrong, c.reason);
    const onWrong = await compared();
    await press("Tentar outra decisão");
    await pick(c.right, 1 - c.reason);
    const onReason = await compared();
    await press("Tentar outra decisão");
    await pick(c.right, c.reason);
    const text = await labText();
    check(
      c.id + "b",
      c.stage + ": comparação só após decisão e justificativa adequadas, com nova tentativa",
      !early &&
        !onWrong &&
        !onReason &&
        (await compared()) &&
        c.texts.every((t) => text.includes(t)),
      JSON.stringify({ early, onWrong, onReason }),
    );

    await viewport(cdp, 360, 780, true);
    await Bun.sleep(600);
    const layout = await cdp.eval<{ cards: number; stacked: boolean; font: number; fits: boolean }>(
      "(() => { const h = [...document.querySelectorAll('h3')].find(x => x.textContent.includes('O que mudou') && x.offsetParent !== null); h.scrollIntoView({ block: 'start', behavior: 'instant' });" +
        " const items = [...h.parentElement.querySelectorAll('dl > div')]; const r = items.map(i => i.getBoundingClientRect());" +
        " return { cards: items.length, stacked: r.length === 2 && r[1].top >= r[0].bottom, font: parseFloat(getComputedStyle(items[0].querySelector('dd')).fontSize), fits: [...h.parentElement.querySelectorAll('*')].every(e => e.getBoundingClientRect().right <= window.innerWidth + 1) }; })()",
    );
    check(
      c.id + "c",
      c.stage + ": comparação legível a 360 px (empilhada, 14 px ou mais, sem corte)",
      layout.cards === 2 &&
        layout.stacked &&
        layout.font >= 14 &&
        layout.fits &&
        !(await overflow()),
      JSON.stringify(layout),
    );
    if (shots) await shot(cdp, shots, "16-comparacao-360-" + c.stage, () => {});
    await viewport(cdp, 1280, 900, false);
    await Bun.sleep(500);

    await cdp.send("Accessibility.enable");
    const tree = (await cdp.send("Accessibility.getFullAXTree")) as {
      nodes: Array<{ ignored?: boolean; role?: { value?: string }; name?: { value?: string } }>;
    };
    const names = tree.nodes
      .filter((n) => !n.ignored)
      .map((n) => (n.role?.value ?? "") + ":" + (n.name?.value ?? ""));
    check(
      c.id + "d",
      c.stage + ": árvore de acessibilidade expõe a comparação como região nomeada",
      names.includes("region:" + heading) && names.includes("heading:" + heading),
      names.filter((n) => n.includes(heading)).join(" | "),
    );

    await mission();
    const point = await cdp.eval<string>(when + "?.value ?? ''");
    await enterOn("Revisar o que aprendi").catch(async () => {
      await tabTo(
        "e.tagName === 'SUMMARY' && e.textContent.includes('Revisar o que aprendi')",
        "revisão",
      );
      await key("Enter");
      await Bun.sleep(450);
    });
    const hidden = !(await body()).includes(c.answer);
    const question = (await body()).includes(c.question);
    await enterOn("Revelar resposta");
    const revealed = (await body()).includes(c.answer);
    await enterOn("Ver fonte e limites da revisão");
    const dialog = await cdp.eval<{ inside: boolean; text: string }>(
      "(() => { const d = document.querySelector('dialog[open]'); return { inside: !!d && d.contains(document.activeElement), text: d?.innerText ?? '' }; })()",
    );
    if (shots) await shot(cdp, shots, "17-fonte-revisao-" + c.stage, () => {});
    await escape();
    const returned = await cdp.eval<boolean>(
      "!document.querySelector('dialog[open]') && !!document.activeElement?.textContent.includes('Ver fonte e limites da revisão')",
    );
    check(
      c.id + "e",
      c.stage +
        ": cartão do perfil, resposta oculta até revelar, fonte por teclado com retorno de foco",
      question && hidden && revealed && dialog.inside && dialog.text.includes(c.limit) && returned,
      JSON.stringify({ question, hidden, revealed, inside: dialog.inside, returned }),
    );

    await press("Revisar minuta no Agir");
    await setField("Teste proposto", "Minuta " + c.stage + " com revisão por perfil.");
    await press("Voltar à missão");
    await press("Voltar à Academia");
    const everything = () =>
      cdp.eval<string>(
        "JSON.stringify(Object.keys(localStorage).filter(k => k.startsWith('vitalos:')).sort().map(k => [k, localStorage.getItem(k)]))",
      );
    const before = await everything();
    await press("Retomar planejamento " + c.stage);
    const resumed = await labText();
    const kept = await cdp.eval<string>(when + "?.value ?? ''");
    await press("Revisar minuta no Agir");
    const draft = await fieldValue("Teste proposto");
    const view = await body();
    check(
      c.id + "f",
      c.stage +
        ": retomada na etapa 4 mantém texto, momento de revisão e origem, sem nova gravação",
      resumed.includes("Etapa 4 de 4") &&
        resumed.includes("Curadoria por perfil · Caso fictício") &&
        !!point &&
        kept === point &&
        draft === "Minuta " + c.stage + " com revisão por perfil." &&
        view.includes("vem de um cenário fictício") &&
        (await stored()) === saved &&
        (await everything()) === before,
      JSON.stringify({ point, kept }),
    );
    await press("Voltar à missão");
    await press("Voltar à Academia");
  }
}

/** Atalho de revisões e percurso driver, fonte, prática, revisão, proposta e retomada. */
async function libraryJourney() {
  for (const c of [
    {
      id: "L1",
      stage: "Q2",
      driver: "Voz dos trabalhadores",
      email: "lider.alfa@integ.test",
      role: "lideranca",
      label: "Liderança",
      explorer: false,
    },
    {
      id: "L2",
      stage: "Q1",
      driver: "Desenho operacional",
      email: "sst.alfa@integ.test",
      role: "sst",
      label: "SST",
      explorer: true,
    },
  ]) {
    await login(c.email);
    const key_ = "vitalos:academia:" + c.stage.toLowerCase() + ":review:v2:" + c.role;
    const saved = JSON.stringify({
      dueAt: "2020-01-01T12:00:00Z",
      schedule: { repetition: 1, easiness: 2.5, intervalDays: 1, lapses: 0 },
    });
    await cdp.eval(
      "localStorage.setItem(" + JSON.stringify(key_) + ", " + JSON.stringify(saved) + ")",
    );
    await academy();
    const rows = await planRows();

    await tabTo(
      "e.tagName === 'A' && e.textContent.includes('Ver revisões disponíveis')",
      "atalho",
    );
    await key("Enter");
    await Bun.sleep(800);
    const opened = await cdp.eval<{ filter: string; focus: string; cards: number; top: number }>(
      "(() => { const s = document.querySelector('[aria-label=\"Minhas revisões\"]'); return { filter: s.querySelector('select').value, focus: document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.tagName ?? '', cards: s.querySelectorAll('li button').length, top: Math.round(s.getBoundingClientRect().top) }; })()",
    );
    check(
      c.id + "a",
      c.label + ": atalho por teclado abre os cartões disponíveis, com foco na seção",
      opened.filter === "due" &&
        opened.focus === "Minhas revisões" &&
        opened.cards === 1 &&
        opened.top >= 0 &&
        opened.top < 500,
      JSON.stringify(opened),
    );
    if (shots) await shot(cdp, shots, "18-atalho-revisoes-" + c.stage, () => {});

    await academy();
    await tabTo(
      "e.type === 'checkbox' && !!e.closest('label')?.textContent.includes('prática guiada')",
      "filtro",
    );
    await key("Space");
    await Bun.sleep(500);
    const filtered = await cdp.eval<number>(
      "[...document.querySelectorAll('button')].filter(b => b.textContent.includes('Praticar no caso fictício') && b.closest('details')).length",
    );
    check(
      c.id + "b",
      "filtro oferece os três drivers com prática guiada",
      filtered === 3 && (await body()).includes("3 de 18 drivers"),
      String(filtered),
    );

    await tabTo(
      "e.tagName === 'SUMMARY' && e.textContent.trim() === " + JSON.stringify(c.driver),
      c.driver,
    );
    await key("Enter");
    await Bun.sleep(500);
    const source = await cdp.eval<string>(
      "document.activeElement.closest('details').querySelector('a[href^=\"https://\"]')?.href ?? ''",
    );
    await enterOn("Praticar no caso fictício " + c.stage);
    const start = await labText();
    check(
      c.id + "c",
      c.label + ": ficha mostra a fonte e a prática aberta pela biblioteca registra a escolha",
      !!source &&
        start.includes("Escolhido por você · Caso fictício") &&
        start.includes(c.stage + " · " + c.label),
      source,
    );

    await mission();
    await enterOn("Revisar o que aprendi").catch(async () => {
      await tabTo(
        "e.tagName === 'SUMMARY' && e.textContent.includes('Revisar o que aprendi')",
        "revisão",
      );
      await key("Enter");
    });
    await enterOn("Revelar resposta");
    const reviewed = (await body()).includes("Ver fonte e limites da revisão");

    await press("Revisar minuta no Agir");
    await tabTo(
      "e.tagName === 'SUMMARY' && e.textContent.includes('Como acompanhar a proposta?')",
      "acompanhar",
    );
    await key("Enter");
    await Bun.sleep(400);
    const follow = await body();
    await setField("Teste proposto", "Proposta aberta pela biblioteca " + c.stage + ".");
    let confirmation_ = await confirmation();
    const hasButton = confirmation_.includes("Confirmar e validar proposta");
    if (!c.explorer && hasButton) confirmation_ = await confirm();
    check(
      c.id + "d",
      c.explorer
        ? "SST: proposta em exploração, sem confirmação"
        : c.label + ": proposta validada sem gravação no Agir",
      reviewed &&
        follow.includes("Resultado observado") &&
        follow.includes("Escolhido por você") &&
        (c.explorer
          ? !hasButton && confirmation_.includes("Somente explorar")
          : confirmation_.includes("Proposta validada. Nada foi gravado.")) &&
        (await planRows()) === rows,
      rows,
    );
    if (shots) await shot(cdp, shots, "19-proposta-biblioteca-" + c.stage, () => {});

    await press("Voltar à missão");
    await press("Voltar à Academia");
    await press("Retomar planejamento " + c.stage);
    const resumed = await labText();
    await press("Revisar minuta no Agir");
    check(
      c.id + "e",
      c.label + ": retomada na etapa 4 mantém a origem da biblioteca e a edição",
      resumed.includes("Etapa 4 de 4") &&
        resumed.includes("Escolhido por você · Caso fictício") &&
        (await fieldValue("Teste proposto")) ===
          "Proposta aberta pela biblioteca " + c.stage + "." &&
        (await body()).includes("Escolhido por você") &&
        (await planRows()) === rows,
    );
    await press("Voltar à missão");
    await press("Voltar à Academia");
  }
}

/** Abertura, microfaixas de ajuda por teclado e matriz Q1 no celular. */
async function visualJourney() {
  await academy();
  const h1 = await cdp.eval<string>(
    "[...document.querySelectorAll('h1')].map(h => h.textContent.trim()).join(' | ')",
  );
  check(
    "V1",
    "abertura da Academia com um único título principal",
    /^Academia Viva\s*2\.0$/.test(h1),
    h1,
  );
  await capture("14-abertura");

  for (const [id, area, question, action, targetTest] of [
    [
      "V2",
      "Meu aprendizado",
      "Como funciona?",
      "Ir para a trilha",
      "e.tagName === 'H2' && e.textContent.includes('Sua trilha')",
    ],
    [
      "V3",
      "Drivers do bem-estar",
      "Por que isso importa?",
      "Buscar um driver",
      "e.tagName === 'INPUT' && e.type === 'search'",
    ],
  ] as const) {
    const trigger =
      "e.tagName === 'BUTTON' && e.getAttribute('aria-haspopup') === 'dialog' && e.textContent.includes(" +
      JSON.stringify(question) +
      ") && e.parentElement.textContent.includes(" +
      JSON.stringify(area) +
      ")";
    const state = () =>
      cdp.eval<{ open: boolean; inside: boolean }>(
        "(() => { const d = document.querySelector('dialog[open]'); return { open: !!d, inside: !!d && d.contains(document.activeElement) }; })()",
      );
    const onTrigger = () =>
      cdp.eval<boolean>("(() => { const e = document.activeElement; return " + trigger + "; })()");
    await tabTo(trigger, question);
    await key("Enter");
    await Bun.sleep(500);
    const opened = await state();
    await escape();
    const returned = !(await state()).open && (await onTrigger());
    await key("Enter");
    await Bun.sleep(500);
    await tabTo("e.getAttribute('aria-label') === 'Fechar explicação'", "fechar");
    await key("Enter");
    await Bun.sleep(500);
    const closedByButton = !(await state()).open && (await onTrigger());
    await key("Enter");
    await Bun.sleep(500);
    await enterOn(action);
    await Bun.sleep(600);
    const atTarget = await cdp.eval<boolean>(
      "(() => { const e = document.activeElement; return " + targetTest + "; })()",
    );
    check(
      id,
      area + ": ajuda abre e fecha por teclado, devolve o foco e leva ao destino",
      opened.open && opened.inside && returned && closedByButton && atTarget,
      JSON.stringify({ opened, returned, closedByButton, atTarget }),
    );
  }

  // Nomes expostos na árvore de acessibilidade (não é teste com leitor de tela).
  await cdp.send("Accessibility.enable");
  const tree = (await cdp.send("Accessibility.getFullAXTree")) as {
    nodes: Array<{ ignored?: boolean; role?: { value?: string }; name?: { value?: string } }>;
  };
  const names = tree.nodes
    .filter((n) => !n.ignored)
    .map((n) => (n.role?.value ?? "") + ":" + (n.name?.value ?? ""));
  check(
    "V4",
    "árvore de acessibilidade expõe título, ajudas, origem institucional e destino",
    ["heading:Academia Viva", "button:Como funciona?", "region:Leitura da sua organização"].every(
      (want) => names.some((n) => n.startsWith(want)),
    ),
    names
      .filter((n) => /Academia Viva|Como funciona|Leitura da sua/.test(n))
      .join(" | ")
      .slice(0, 200),
  );

  await viewport(cdp, 390, 800, true);
  await Bun.sleep(500);
  await press("Começar prática");
  await cdp.eval(
    "[...document.querySelectorAll('details')].find(d => d.querySelector('summary')?.textContent.includes('Explorar temas do COPSOQ') && d.offsetParent !== null).open = true",
  );
  const select =
    "[...document.querySelectorAll('label')].find(l => l.textContent.includes('Tema para investigar') && l.offsetParent !== null)?.querySelector('select')";
  const themes = await cdp.eval<string[]>("[..." + select + ".options].map(o => o.value)");
  const bad: string[] = [];
  const sources = new Set<string>();
  for (const theme of themes) {
    await cdp.eval(
      "(() => { const s = " +
        select +
        "; Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, " +
        JSON.stringify(theme) +
        "); s.dispatchEvent(new Event('change', { bubbles: true })); })()",
    );
    const image = "[..." + select + ".closest('details').querySelectorAll('img')].at(-1)";
    await cdp.eval(image + "?.scrollIntoView({ block: 'center', behavior: 'instant' })");
    await waitFor(cdp, "!!(" + image + ")?.complete", "foto " + theme, 20000);
    const info = await cdp.eval<{ width: number; src: string }>(
      "({ width: " + image + ".naturalWidth, src: " + image + ".src })",
    );
    sources.add(info.src);
    if (!info.width || (await overflow())) bad.push(theme);
  }
  check(
    "V5",
    "matriz Q1 no celular: 11 temas, 11 fotos carregadas e sem rolagem horizontal",
    themes.length === 11 && sources.size === 11 && bad.length === 0,
    themes.length + " temas · " + sources.size + " fotos · falhas: " + bad.join(","),
  );
  if (shots) await shot(cdp, shots, "15-matriz-q1-390", () => {});
  await viewport(cdp, 1280, 900, false);
  await press("Voltar à Academia");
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
  // A minuta reaberta volta à missão já na etapa de planejamento.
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

  await visualJourney();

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
  const motivated = leader.match(/Leitura que motivou: (lp-[0-9a-f]{8})/)?.[1] ?? "";
  check(
    "B4",
    "a referência opaca acompanha a proposta validada no servidor",
    !!motivated && linked.includes(motivated),
    motivated,
  );
  await press("Voltar à missão");
  await press("Voltar à Academia");
  await press("Reabrir minha minuta · Q2");
  const resumed = await confirm();
  check(
    "B5",
    "minuta retomada mantém a referência e valida de novo",
    !!motivated && resumed.includes("Leitura que motivou: " + motivated),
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
    free.includes("escolha livre") &&
      free.includes("revisar_e_vincular") &&
      !free.includes("Leitura que motivou"),
    free.replace(/\s+/g, " ").slice(-200),
  );

  // ── Percurso inteiro só por teclado e retorno de foco ──
  await academy();
  await enterOn("Começar prática");
  await keyboardMission();
  await enterOn("Revisar minuta no Agir");
  await enterOn("Confirmar e validar proposta");
  await waitFor(cdp, has("Proposta validada. Nada foi gravado."), "validação por teclado", 30000);
  check("K1", "origem → missão → minuta → confirmação → validação só por teclado", true);
  await enterOn("Voltar à missão");
  await Bun.sleep(600);
  check(
    "K2",
    "sair da minuta devolve o foco a quem a abriu",
    (await focused()).includes("Revisar minuta"),
    await focused(),
  );
  await enterOn("Voltar à Academia");
  await Bun.sleep(600);
  check(
    "K3",
    "sair do Laboratório devolve o foco ao início da prática",
    (await focused()).includes("Começar prática"),
    await focused(),
  );
  const reopened = (await body()).match(/Reabrir minha minuta · Q[12]/)?.[0] ?? "";
  await enterOn(reopened || "Reabrir minha minuta");
  await Bun.sleep(600);
  const inside = await cdp.eval<boolean>("document.activeElement !== document.body");
  await enterOn("Voltar à missão");
  await enterOn("Voltar à Academia");
  await Bun.sleep(600);
  check(
    "K4",
    "minuta reaberta por teclado: foco entra nela e volta ao botão de reabrir",
    !!reopened && inside && (await focused()).includes("Reabrir minha minuta"),
    await focused(),
  );

  // ── Saída e retomada na etapa 4 de 4 ──
  await login("lider.alfa@integ.test");
  await academy();
  await cdp.eval(
    "localStorage.setItem('vitalos:academia:synthetic-link', " + JSON.stringify(name) + ")",
  );
  await academy();
  await press("Praticar o caso ligado a esta leitura");
  const labSelect =
    "[...document.querySelectorAll('label')].find(l => l.textContent.includes('Perfil no laboratório') && l.offsetParent !== null)?.querySelector('select')";
  await cdp.eval(
    "(() => { const s = " +
      labSelect +
      "; Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, 'rh'); s.dispatchEvent(new Event('change', { bubbles: true })); })()",
  );
  await Bun.sleep(500);
  await mission();
  const planning = () =>
    cdp.eval<string>(
      "(() => { const when = [...document.querySelectorAll('label')].find(l => l.textContent.includes('Quando você revisaria') && l.offsetParent !== null)?.querySelector('select'); return [/Etapa 4 de 4/i.test(document.body.innerText), " +
        labSelect +
        "?.value, when?.value].join(' | '); })()",
    );
  const left = await planning();
  await press("Revisar minuta no Agir");
  await setField("Teste proposto", "Teste sintético guardado antes de sair.");
  const whenInDraft =
    "[...document.querySelectorAll('label')].find(l => l.textContent.includes('Quando revisar?') && l.offsetParent !== null)?.querySelector('select')";
  const chosenWhen = await cdp.eval<string>(
    "(() => { const s = " +
      whenInDraft +
      "; const v = s.options[s.options.length - 1].value; Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, v); s.dispatchEvent(new Event('change', { bubbles: true })); return v; })()",
  );
  const originLine = (await confirmation()).match(/Origem da prática: .*/)?.[0] ?? "";
  await press("Voltar à missão");
  await press("Voltar à Academia");
  const store = () =>
    cdp.eval<string>(
      "JSON.stringify(Object.keys(localStorage).filter(k => !k.startsWith('sb-')).sort().map(k => [k, localStorage.getItem(k)]))",
    );
  const storedBefore = await store();
  const rowsBefore = await planRows();
  await enterOn("Retomar planejamento Q2");
  await Bun.sleep(600);
  const resumedAt = await planning();
  check(
    "R1",
    "retomada na etapa 4 de 4 com papel didático e ponto de revisão",
    left.startsWith("true | rh | ") && resumedAt === left,
    resumedAt,
  );
  await capture("10-retomada-etapa-4");
  await press("Revisar minuta no Agir");
  const restored = await confirmation();
  check(
    "R2",
    "edições, origem e referência da leitura preservadas",
    (await fieldValue("Teste proposto")) === "Teste sintético guardado antes de sair." &&
      !!originLine &&
      restored.includes(originLine) &&
      restored.includes("Leitura que motivou: lp-"),
    originLine,
  );
  check(
    "R6",
    "momento de revisão editado e origem sintética preservados na retomada",
    !!chosenWhen &&
      (await cdp.eval<string>(whenInDraft + "?.value ?? ''")) === chosenWhen &&
      (await body()).includes("vínculo sintético de teste"),
    chosenWhen,
  );
  await press("Voltar à missão");
  await press("Voltar à Academia");
  await Bun.sleep(600);
  check(
    "R3",
    "sair da missão retomada devolve o foco ao botão de retomar",
    (await focused()).includes("Retomar planejamento Q2"),
    await focused(),
  );
  await press("Reabrir minha minuta · Q2");
  await press("Voltar à missão");
  check(
    "R4",
    "pela minuta reaberta, voltar à missão também mostra a etapa 4",
    (await planning()) === left,
  );
  await press("Voltar à Academia");
  check(
    "R5",
    "retomar não gera conclusão, crédito nem registro",
    (await store()) === storedBefore && (await planRows()) === rowsBefore,
  );

  // ── RH, SST (explora) e outra organização ──
  await login("rh.alfa@integ.test");
  await academy();
  check("C1", "RH: revisar e vincular", (await panel()).includes("Revisar e vincular"));
  await sstJourney(name, reference);
  await transferJourney();
  await libraryJourney();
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

  // ── Empresa sem o Q2 habilitado (só no banco descartável; restaurado em seguida) ──
  check("N0", "Q2 da Beta desligado para a prova", setBetaQ2(false) === "f");
  try {
    await login("rh.beta@integ.test");
    await academy();
    const off = await panel();
    check(
      "N1",
      "Q2 ainda não habilitado: não é falha, sem repetição, sem leitura",
      off.includes("Q2 ainda não habilitado") &&
        !off.includes("Tentar de novo") &&
        !/lp-[0-9a-f]{8}/.test(off) &&
        !(await body()).includes("Contexto da organização indisponível"),
      off.replace(/\s+/g, " ").slice(0, 200),
    );
    await capture("09-q2-nao-habilitado");
    const library = (await body()).includes("Biblioteca de evidências");
    await press("Começar prática");
    await mission();
    await press("Revisar minuta no Agir");
    const draft = await confirmation();
    check(
      "N2",
      "biblioteca e prática seguem acessíveis; minuta sem destino nem confirmação",
      library &&
        draft.includes("Q2 ainda não habilitado") &&
        !draft.includes("Confirmar e validar proposta"),
      draft.replace(/\s+/g, " ").slice(-160),
    );
  } finally {
    check("N3", "Q2 da Beta restaurado", setBetaQ2(true) === "t");
  }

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
    cdp?.close();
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

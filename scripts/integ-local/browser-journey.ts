// Jornadas de NAVEGADOR contra a pilha descartável (regressão repetível das provas manuais).
// Dirige um Edge headless por CDP, sem dependência nova (reusa scripts/ivo-cdp.ts).
//
// Pré-requisitos (ver README): pilha no ar, `bun --no-env-file scripts/integ-local/app.ts` na 8094 e as
// jornadas de dados já executadas (`mo2-journey.ts` cria as contas e o plano; `q1-review-journey.ts`, a conta SST).
// Só loopback. Contas e dados sintéticos.
//
// Uso: bun scripts/integ-local/browser-journey.ts   (sai com código 1 se qualquer verificação falhar)
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { Cdp, connectPage, navigate, pressKey, spawnEdge, viewport, waitFor } from "../ivo-cdp";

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

let failures = 0;
function check(id: string, label: string, ok: boolean, detail = "") {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"} ${id} · ${label}${detail ? ` · ${detail}` : ""}`);
}

const PORT = 9333;
const profile = mkdtempSync(join(tmpdir(), "vitalos-e2e-"));
const edge = spawnEdge(PORT, profile);
let cdp: Cdp;

const body = () => cdp.eval<string>("document.body ? document.body.innerText : ''");
const has = (text: string) =>
  `document.body && document.body.innerText.includes(${JSON.stringify(text)})`;
const hasRe = (re: string) => `document.body && /${re}/i.test(document.body.innerText)`;
const clickText = (text: string) =>
  cdp.eval<boolean>(
    `(() => { const b = [...document.querySelectorAll('button,a')].find(x => x.textContent.includes(${JSON.stringify(text)}) && x.offsetParent !== null); if (!b) return false; b.click(); return true; })()`,
  );
const clickSel = (sel: string) =>
  cdp.eval<boolean>(
    `(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; e.click(); return true; })()`,
  );
const overflow = () =>
  cdp.eval<boolean>("document.documentElement.scrollWidth > window.innerWidth + 1");

async function pressEscape() {
  await cdp.send("Input.dispatchKeyEvent", {
    type: "keyDown",
    key: "Escape",
    code: "Escape",
    windowsVirtualKeyCode: 27,
  });
  await cdp.send("Input.dispatchKeyEvent", {
    type: "keyUp",
    key: "Escape",
    code: "Escape",
    windowsVirtualKeyCode: 27,
  });
}

async function login(email: string): Promise<string> {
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
  return cdp.eval<string>("location.pathname");
}

/** Grava um progresso sintético no escopo da sessão atual (só para chegar a uma tela sem repetir todo o fluxo). */
async function seedProgress(roleKey: string, activity: string, step: number, completed: boolean) {
  await cdp.eval(`(() => {
    const k = Object.keys(localStorage).find(k => /^sb-.*-auth-token$/.test(k));
    const id = JSON.parse(localStorage.getItem(k)).user.id;
    const now = new Date().toISOString();
    const doc = { v: 1, activities: { [${JSON.stringify(activity)}]: { step: ${step}, choices: {}, completedAt: ${completed ? "now" : "null"}, reviewDueAt: ${completed ? "now" : "null"}, transferOk: null, updatedAt: now } } };
    localStorage.setItem('vitalos:academia:ciencia:v1:u:' + id + ':' + ${JSON.stringify(roleKey)}, JSON.stringify(doc));
  })()`);
}

/**
 * Contraste WCAG AA dos textos DENTRO dos blocos de Ciência em prática, calculado na página:
 * qualquer cor CSS (oklch, rgb, alpha) é convertida via canvas; o fundo efetivo é composto subindo os ancestrais.
 * Ignora controles desabilitados (isentos). Texto grande: ≥ 24px, ou ≥ 18,66px em negrito (limite 3:1).
 */
const CONTRAST_SCRIPT = `(() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  // Compõe as camadas sobre branco no próprio canvas (o navegador faz a mistura de cores e de alfa).
  const comp = (layers) => { cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#fff'; cx.fillRect(0, 0, 1, 1); for (const c of layers) { cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); } const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; };
  const lum = (c) => { const t = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * t[0] + 0.7152 * t[1] + 0.0722 * t[2]; };
  const bgLayers = (el) => { const chain = []; for (let n = el; n; n = n.parentElement) chain.push(getComputedStyle(n).backgroundColor); return chain.reverse(); };
  const bad = [];
  for (const root of document.querySelectorAll('[data-ciencia]')) {
    for (const el of root.querySelectorAll('*')) {
      if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') continue;
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
      if (!own || el.closest('button:disabled,[disabled]')) continue;
      const st = getComputedStyle(el);
      const layers = bgLayers(el);
      const bg = comp(layers);
      const fg = comp([...layers, st.color]);
      const L1 = lum(fg), L2 = lum(bg);
      const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      const size = parseFloat(st.fontSize), bold = parseInt(st.fontWeight, 10) >= 700;
      const need = size >= 24 || (bold && size >= 18.66) ? 3 : 4.5;
      if (ratio < need) bad.push(el.tagName.toLowerCase() + ' "' + el.textContent.trim().slice(0, 28) + '" ' + ratio.toFixed(2) + '<' + need);
    }
  }
  return bad;
})()`;
async function contrastIssues(): Promise<string[]> {
  return cdp.eval<string[]>(CONTRAST_SCRIPT);
}
const stageLinks = () =>
  cdp.eval<string>(
    "[...document.querySelectorAll('nav[aria-label^=\"Onde isso entra\"] a')].map(a => a.textContent.trim()).join(' | ')",
  );

/** Login pelo link mágico e conferência do destino de pouso do papel (resolveAuthDestination). */
async function loginLanding(email: string, expected: string, id: string) {
  const landed = await login(email);
  check(id, `login pousa em ${expected} (${email.split("@")[0]})`, landed === expected, landed);
}

/** Estado do mapa Mensurar · Educar · Transformar · Evoluir da visão geral. */
const meteState = () =>
  cdp.eval<{ steps: string[]; current: string | null; next: string | null }>(`(() => {
    const root = document.querySelector('[data-testid=mete-map]');
    if (!root) return { steps: [], current: null, next: null };
    const items = [...root.querySelectorAll('ol > li')];
    const cur = items.find((li) => li.getAttribute('aria-current') === 'step');
    const nextLink = [...root.querySelectorAll('[data-operation] a')][0];
    return {
      steps: items.map((li) => (li.textContent || '').replace(/^\\d+\\.\\s*/, '').split(/Agora|Conclu|Dispon/)[0].trim()),
      current: cur ? (cur.textContent || '').replace(/^\\d+\\.\\s*/, '').split(/Agora|Conclu|Dispon/)[0].trim() : null,
      next: nextLink ? nextLink.getAttribute('href') : null,
    };
  })()`);

async function go(path: string) {
  await navigate(cdp, `${APP}${path}`);
}

async function main() {
  cdp = await connectPage(PORT);
  await viewport(cdp, 1280, 900, false);

  // ── Colaborador: recusa da síntese, Radar de Atenção, retomada, diálogo, armazenamento ──
  await loginLanding("colab.alfa@integ.test", "/colaborador", "P1");
  await waitFor(
    cdp,
    "!!document.querySelector('[data-testid=mete-map]')",
    "mapa na visão do colaborador",
    60000,
  );
  const mapColab = await meteState();
  check(
    "M1",
    "colaborador · mapa Mensurar, Educar, Transformar, Evoluir com estudo separado da operação",
    mapColab.steps.join("|") === "Mensurar|Educar|Transformar|Evoluir" &&
      (mapColab.next === null || mapColab.next === "/ivo-integral/q2") &&
      await cdp.eval<boolean>("!!document.querySelector('[data-testid=mete-map] a[href=\"/academia/ciencia\"]')"),
    JSON.stringify(mapColab),
  );
  await go("/ivo-integral/sintese");
  await waitFor(cdp, hasRe("acesso restrito ao seu papel"), "recusa da síntese para colaborador");
  check("C1", "colaborador · síntese recusada com a mensagem do shell", true);

  // ── Devolutiva coletiva recebida pelo colaborador (C2): projeção fechada, sem dado de pessoa ──
  await go("/diario");
  await waitFor(
    cdp,
    has("O que a organização está fazendo"),
    "devolutiva coletiva no Diário",
    60000,
  );
  await waitFor(cdp, hasRe("Equipe alfa"), "ações da organização na devolutiva", 60000);
  const feedback = await cdp.eval<string>(
    "document.getElementById('member-feedback-title')?.closest('section')?.innerText || ''",
  );
  check(
    "D1",
    "colaborador recebe a devolutiva coletiva: ações, recorte e estado, sem responsável nem descrição",
    /Equipe alfa/.test(feedback) &&
      /Bem-Estar/.test(feedback) &&
      !/Liderança da equipe|Ação sintética|accountable|evidência de execução/i.test(feedback),
    feedback.replace(/\s+/g, " ").slice(0, 140),
  );
  check(
    "D2",
    "a devolutiva traz 'O que foi observado' e 'O que ainda precisa ser avaliado', sem execução nem evidência",
    /O que foi observado/.test(feedback) &&
      /O que ainda precisa ser avaliado/.test(feedback) &&
      /Ainda não há comparação/.test(feedback) &&
      /não que algo melhorou/.test(feedback) &&
      !/evidência\(s\)|Plano de ação do ciclo ativado/i.test(feedback),
  );

  await go("/academia/ciencia?estudo=radar-atencao");
  await waitFor(cdp, has("Examinar o caso"), "abertura do Radar");
  await clickText("Por que isso importa?");
  await waitFor(cdp, "!!document.querySelector('dialog[open]')", "diálogo aberto");
  await pressEscape();
  await Bun.sleep(300);
  const closed = await cdp.eval<boolean>("!document.querySelector('dialog[open]')");
  const focusBack = await cdp.eval<boolean>(
    "document.activeElement?.textContent?.includes('Por que isso importa?') === true",
  );
  check(
    "C2",
    "diálogo fecha com Escape e devolve o foco ao botão",
    closed && focusBack,
    `fechou=${closed} foco=${focusBack}`,
  );

  await clickText("Examinar o caso");
  await waitFor(cdp, "!!document.querySelector('input[name=radar-predict]')", "etapa Prever");
  check(
    "C3",
    "devolutiva oculta antes da resposta",
    !(await cdp.eval<boolean>(hasRe("Decisão adequada|Reveja esta decisão"))),
  );
  await clickSel("input[name=radar-predict][value=quem-prioriza]");
  await waitFor(cdp, has("Decisão adequada ao caso"), "devolutiva depois da resposta");
  check("C4", "devolutiva aparece só depois da resposta", true);

  await cdp.send("Page.reload");
  await Bun.sleep(800);
  await waitFor(
    cdp,
    "!!document.querySelector('input[name=radar-predict]:checked')",
    "retomada após recarregar",
    60000,
  );
  const resumed = await cdp.eval<string>(
    "document.querySelector('input[name=radar-predict]:checked').value",
  );
  check("C5", "recarregar retoma a etapa e a escolha", resumed === "quem-prioriza", resumed);

  await clickText("Experimentar cenários");
  await waitFor(
    cdp,
    "!!document.querySelector('input[name=radar-scenario]')",
    "etapa Experimentar",
  );
  await clickSel("input[name=radar-scenario]");
  await clickText("Comparar com a pesquisa");
  await waitFor(cdp, has("O que a pesquisa observou"), "etapa Comparar");
  await clickText("Ver fonte e limites");
  await waitFor(cdp, "!!document.querySelector('dialog[open]')", "janela de evidência");
  const ev = await cdp.eval<string>("document.querySelector('dialog[open]').innerText");
  check(
    "C6",
    "evidência mostra limite e hipótese pedagógica",
    /Limite/.test(ev) && /Hipótese pedagógica/.test(ev) && /Crossref/.test(ev),
  );
  await clickSel("dialog[open] button[aria-label='Fechar evidência']");
  await Bun.sleep(300);
  await clickText("Aplicar no meu papel");
  await waitFor(cdp, "!!document.querySelector('#radar-perspective')", "etapa Aplicar");
  check(
    "C7",
    "aplicação abre no papel da sessão",
    (await cdp.eval<string>("document.querySelector('#radar-perspective').value")) ===
      "colaborador",
  );
  await clickSel("input[name=radar-apply-colaborador][value=redistribuir]");
  await Bun.sleep(300);
  const blocked = await cdp.eval<boolean>(
    "[...document.querySelectorAll('button')].find(b => b.textContent.includes('Concluir e agendar')).disabled",
  );
  check("C8", "ação fora do papel bloqueia a conclusão", blocked);
  await clickSel("input[name=radar-apply-colaborador][value=sinalizar]");
  await Bun.sleep(300);
  await clickText("Concluir e agendar revisão");
  await waitFor(cdp, has("Estudo concluído."), "conclusão");
  check(
    "C9",
    "estudo conclui com revisão agendada",
    (await body()).includes("Revisão com um caso diferente"),
  );

  await go("/academia/ciencia");
  await waitFor(cdp, has("Meu aprendizado"), "hub");
  const hubText = await cdp.eval<string>(
    "document.querySelector('#meu-aprendizado').parentElement.innerText",
  );
  check(
    "C10",
    "Meu aprendizado indica onde o progresso fica salvo",
    /Salvo neste navegador/.test(hubText),
  );

  const key = await cdp.eval<string>(
    "Object.keys(localStorage).find(k => k.startsWith('vitalos:academia:ciencia:v1:')) || ''",
  );
  await cdp.eval(`localStorage.setItem(${JSON.stringify(key)}, '{quebrado')`);
  await cdp.send("Page.reload");
  await Bun.sleep(800);
  await waitFor(cdp, has("incompleto ou corrompido"), "aviso de registro corrompido", 60000);
  check("C11", "registro corrompido gera aviso e recomeça", true);

  await go("/colaborador");
  await waitFor(
    cdp,
    "!!document.querySelector('#meu-aprendizado-card')",
    "cartão Meu aprendizado na visão do colaborador",
    60000,
  );
  const card = await cdp.eval<boolean>(
    "!!document.querySelector('#meu-aprendizado-card')?.closest('section')?.querySelector('a[href^=\"/academia/ciencia\"]')",
  );
  check("C12", "visão do colaborador traz o cartão Meu aprendizado com a ação principal", card);

  await seedProgress("COLABORADOR", "radar-atencao", 5, true);
  await go("/academia/ciencia?estudo=radar-atencao");
  await waitFor(cdp, has("Estudo concluído."), "painel de conclusão do Radar");
  const colabLinks = await stageLinks();
  check(
    "C13",
    "colaborador · elo com o Q1 pelo guia, sem atalho para a preparação do RH",
    /Ver o Q1 para Colaborador/.test(colabLinks) && !/preparação do Q1/.test(colabLinks),
    colabLinks,
  );

  // ── Liderança: painel, ordem, ausência de demonstração, progresso isolado, menu mobile ──
  await loginLanding("lider.alfa@integ.test", "/lider", "P2");
  const seen = new Set<string>();
  await cdp.send("Page.navigate", { url: `${APP}/lider` });
  const t0 = Date.now();
  while (Date.now() - t0 < 9000) {
    try {
      const t = await body();
      if (/Rafael|\b645\b/.test(t)) seen.add("demonstração");
    } catch {
      /* navegação em curso */
    }
    await Bun.sleep(150);
  }
  await waitFor(cdp, has("Próximo passo"), "painel da liderança");
  const lt = await body();
  check("L1", "nenhum quadro com dados de demonstração durante o carregamento", seen.size === 0);
  check(
    "L2",
    "próximo passo vem antes do texto de responsabilidade",
    lt.indexOf("Próximo passo") > -1 &&
      lt.indexOf("Próximo passo") < lt.indexOf("Sua responsabilidade"),
  );
  check(
    "L3",
    "painel liga a registrar e à síntese",
    await cdp.eval<boolean>(
      "!!document.querySelector('a[href=\"/ivo-integral/acoes\"]') && !!document.querySelector('a[href=\"/ivo-integral/sintese\"]')",
    ),
  );
  await waitFor(
    cdp,
    "!!document.querySelector('[data-testid=mete-map]')",
    "mapa na visão da liderança",
    30000,
  );
  const mapLead = await meteState();
  check(
    "M2",
    "liderança · mapa em Transformar, com a próxima tarefa de registrar nas ações",
    mapLead.current === "Transformar" && mapLead.next === "/ivo-integral/acoes",
    JSON.stringify(mapLead),
  );

  await go("/academia/ciencia");
  await waitFor(cdp, has("Meu aprendizado"), "hub da liderança");
  const lead = await cdp.eval<string>(
    "document.querySelector('#meu-aprendizado').parentElement.innerText",
  );
  check(
    "L4",
    "progresso do colaborador não aparece para a liderança",
    /Sugestão para começar/.test(lead) && !/Concluído/.test(await body()),
  );

  await viewport(cdp, 390, 800, true);
  await go("/lider");
  await waitFor(cdp, has("Próximo passo"), "painel no celular");
  await clickSel("button[aria-label='Abrir menu']");
  await Bun.sleep(500);
  const inMenu = await cdp.eval<boolean>(
    "[...document.querySelectorAll('a')].some(a => a.getAttribute('href') === '/ivo-integral/sintese' && a.textContent.includes('Síntese do ciclo') && a.offsetParent !== null)",
  );
  check("L5", "menu mobile da liderança lista Síntese do ciclo", inMenu);

  // ── Larguras: sem rolagem horizontal ──
  for (const w of [320, 375, 768, 1440]) {
    await viewport(cdp, w, 900, w < 768);
    for (const path of [
      "/academia/ciencia",
      "/academia/ciencia?estudo=plano-se-entao",
      "/lider",
      "/diario",
    ]) {
      await go(path);
      await Bun.sleep(1200);
      check(`W${w}`, `${path} sem rolagem horizontal`, !(await overflow()));
    }
  }
  await viewport(cdp, 1280, 900, false);

  await seedProgress("LIDER_EQUIPE", "plano-se-entao", 5, true);
  await go("/academia/ciencia?estudo=plano-se-entao");
  await waitFor(cdp, has("Estudo concluído."), "painel de conclusão do Se–Então");
  const leadLinks = await stageLinks();
  check(
    "L6",
    "liderança · Se–Então leva às ações do ciclo",
    /Ver o Q2 para/.test(leadLinks) && /Registrar a ação no ciclo/.test(leadLinks),
    leadLinks,
  );

  // ── Acessibilidade: teclado, tema claro e escuro, movimento reduzido, contraste ──
  await cdp.eval(
    "Object.keys(localStorage).filter(k => k.endsWith(':LIDER_EQUIPE') && k.startsWith('vitalos:academia:ciencia:v1:')).forEach(k => localStorage.removeItem(k))",
  );
  await go("/academia/ciencia?estudo=plano-se-entao");
  await waitFor(cdp, has("Montar um plano"), "abertura do Se–Então");
  let reached = false;
  let noRing = "";
  for (let i = 0; i < 80; i++) {
    await pressKey(cdp, "Tab");
    const info = await cdp.eval<{ inside: boolean; ring: boolean; name: string }>(`(() => {
      const a = document.activeElement; const st = getComputedStyle(a);
      const ring = (st.outlineStyle !== 'none' && parseFloat(st.outlineWidth) > 0) || (!!st.boxShadow && st.boxShadow !== 'none');
      return { inside: !!a.closest('[data-ciencia]'), ring, name: (a.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 40) };
    })()`);
    if (info.inside && !info.ring) noRing = info.name;
    if (info.inside && info.name.includes("Montar um plano")) {
      reached = true;
      break;
    }
  }
  check(
    "A1",
    "teclado alcança o CTA principal e todo foco dentro do bloco tem indicador visível",
    reached && !noRing,
    noRing ? `sem indicador: ${noRing}` : "",
  );
  if (reached) {
    await pressKey(cdp, "Enter");
    await waitFor(cdp, hasRe("etapa 1 de 4"), "etapa 1 aberta pelo teclado");
    check("A2", "Enter no CTA abre a primeira etapa", true);
  }

  for (const [theme, reduce] of [
    ["light", false],
    ["dark", false],
    ["light", true],
  ] as const) {
    await cdp.eval(`localStorage.setItem('vita.theme', ${JSON.stringify(theme)})`);
    await cdp.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: reduce ? "reduce" : "no-preference" }],
    });
    for (const path of ["/academia/ciencia", "/academia/ciencia?estudo=radar-atencao"]) {
      await go(path);
      await Bun.sleep(1500);
      const themed = await cdp.eval<boolean>(
        `document.documentElement.classList.contains('dark') === ${theme === "dark"}`,
      );
      const probe = await cdp.eval<string>(
        "(() => { const e = document.createElement('div'); e.style.transition = 'opacity 1s'; document.body.appendChild(e); const d = getComputedStyle(e).transitionDuration; e.remove(); return d; })()",
      );
      const motion = reduce ? parseFloat(probe) < 0.01 : parseFloat(probe) >= 1;
      const animating = await cdp.eval<number>(
        "document.getAnimations().filter(a => a.effect?.target?.closest?.('[data-ciencia]')).length",
      );
      const issues = await contrastIssues();
      check(
        "A3",
        `${theme}${reduce ? " + movimento reduzido" : ""} · ${path} · tema aplicado, contraste AA${reduce ? ", sem animações" : ""}`,
        themed && motion && issues.length === 0 && (!reduce || animating === 0),
        `${issues.slice(0, 2).join("; ")}${reduce ? ` animações=${animating}` : ""}`,
      );
    }
  }
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
  });
  await cdp.eval("localStorage.setItem('vita.theme', 'dark')");

  // ── RH: elo com a preparação do Q1 ──
  await loginLanding("rh.alfa@integ.test", "/rh", "P3");
  await waitFor(
    cdp,
    "!!document.querySelector('[data-testid=mete-map] [aria-current=step]')",
    "mapa do RH com o passo atual",
    60000,
  );
  const mapRh = await meteState();
  check(
    "M3",
    "RH · mapa em Transformar (há ações em aberto), com a próxima tarefa de priorizar e registrar ações",
    mapRh.current === "Transformar" && mapRh.next === "/ivo-integral/acoes",
    JSON.stringify(mapRh),
  );
  await seedProgress("RH_ADMIN", "radar-atencao", 5, true);
  await go("/academia/ciencia?estudo=radar-atencao");
  await waitFor(cdp, has("Estudo concluído."), "painel de conclusão do Radar para RH");
  const rhLinks = await stageLinks();
  check(
    "R1",
    "RH · Radar leva à preparação do Q1",
    /Levar a hipótese à preparação do Q1/.test(rhLinks),
    rhLinks,
  );

  // ── SST: síntese recusada, item fora do menu ──
  await loginLanding("sst.alfa@integ.test", "/sst", "P4");
  await waitFor(cdp, "!!document.querySelector('[data-testid=sst-q1-review-shortcut]')", "atalho do SST para a revisão do Q1", 60000);
  check("S0", "SST · /sst oferece o atalho para a revisão técnica do Q1", true);
  await clickSel("[data-testid=sst-q1-review-shortcut] a");
  await waitFor(cdp, "location.pathname === '/ivo-integral/preparar-q1'", "abertura da preparação do Q1 pelo SST", 30000);
  // O título "Preparar avaliação Q1" existe antes de o vínculo carregar (e o "Voltar" aponta para /painel enquanto o papel é desconhecido):
  // só o painel "Revisão técnica do ciclo" prova que o vínculo do SST já foi resolvido.
  await waitFor(cdp, "document.body.innerText.includes('Revisão técnica do ciclo')", "painel de revisão técnica (vínculo do SST resolvido)", 60000);
  const sstBack = await cdp.eval<string | null>("(() => { const a = [...document.querySelectorAll('a')].find(x => /Voltar ao painel/.test(x.textContent)); return a ? a.getAttribute('href') : null; })()");
  check("S0b", "SST · \"Voltar\" da preparação leva de volta a /sst (não ao /painel)", sstBack === "/sst", String(sstBack));
  check("S0c", "SST · a página não exibe o aviso antigo de revisão indisponível", !(await body()).includes("ainda não está disponível nesta área"));
  await waitFor(cdp, "document.body.innerText.includes('Detalhar o indicador e a periodicidade da medida antes da coleta.')", "devolutiva do SST designado na página de revisão", 60000);
  check("S0d", "SST designado · a revisão do Q1 abre pelo atalho e mostra o que ele mesmo devolveu (com a justificativa)", true);
  await go("/ivo-integral/sintese");
  await waitFor(cdp, hasRe("acesso restrito ao seu papel"), "recusa da síntese para SST");
  check("S1", "SST · síntese recusada", true);
  await clickSel("button[aria-label='Abrir menu']");
  await Bun.sleep(500);
  check(
    "S2",
    "SST · menu não lista Síntese do ciclo",
    !(await cdp.eval<boolean>(
      "[...document.querySelectorAll('a')].some(a => a.getAttribute('href') === '/ivo-integral/sintese' && a.offsetParent !== null)",
    )),
  );

  // ── Beta (setor com 4 respostas, sem SST): fronteira e estado protegido no navegador ──
  await loginLanding("rh.beta@integ.test", "/rh", "B0");
  await go("/ivo-integral/q2");
  await waitFor(cdp, "document.body.innerText.length > 200 && !/Conferindo/.test(document.body.innerText)", "leitura Q2 da Beta", 60000);
  await Bun.sleep(1500);
  const betaQ2 = await body();
  check("B1", "RH Beta · a leitura do Q2 não mostra nome nem dados da organização Alfa", !/Alfa/.test(betaQ2), JSON.stringify(betaQ2.slice(0, 500)));
  check("B2", "RH Beta · a página da Beta traz texto de limiar ou de leitura protegida (indicativo; a prova forte é X3, no servidor)", /prote|ainda n[aã]o|aguard|m[ií]nimo|n[aã]o publicad|sem leitura/i.test(betaQ2), "");
  await go("/ivo-integral/acoes");
  await Bun.sleep(2500);
  const betaAcoes = await body();
  check("B3", "RH Beta · ações não listam o plano da Alfa", !/Alfa/.test(betaAcoes), JSON.stringify(betaAcoes.slice(0, 300)));

  // ── Operador da plataforma: observação do pouso (não afirma o destino; registra o que acontece) ──
  const opLanding = await login("platform@integ.test");
  console.log(`INFO O1 · operador da plataforma pousa em ${opLanding} (o login só resolve papéis com vínculo; ver matriz G10)`);
  await go("/plataforma");
  await waitFor(cdp, "document.body.innerText.length > 200", "página da plataforma", 60000);
  await Bun.sleep(2000);
  const opPage = await body();
  check("O2", "operador · /plataforma abre com as funções de ativação e convite", /Primeiro administrador|Habilitar|M[óo]dulos|convite/i.test(opPage), opPage.replace(/\s+/g," ").slice(0, 120));
}

try {
  await main();
} catch (e) {
  failures++;
  console.log(`FAIL erro · ${(e as Error).message}`);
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
    /* perfil temporário em uso: o sistema limpa depois */
  }
}
console.log(
  failures
    ? `\nBrowser: ${failures} verificação(ões) falharam.`
    : "\nBrowser: todas as verificações passaram.",
);
process.exit(failures ? 1 : 0);

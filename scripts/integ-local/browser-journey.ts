// Jornadas de NAVEGADOR contra a pilha descartável (regressão repetível das provas manuais).
// Dirige um Edge headless por CDP, sem dependência nova (reusa scripts/ivo-cdp.ts).
//
// Pré-requisitos (ver README): pilha no ar, `bun --no-env-file scripts/integ-local/app.ts` na 8094 e as
// jornadas de dados já executadas (`mo2-journey.ts` cria as contas e o plano; `q1-review-journey.ts`, a conta SST).
// Só loopback. Contas e dados sintéticos.
//
// Uso: bun scripts/integ-local/browser-journey.ts   (sai com código 1 se qualquer verificação falhar)
import { mkdtempSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { Cdp, connectPage, navigate, spawnEdge, viewport, waitFor } from "../ivo-cdp";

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

async function login(email: string) {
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
  await Bun.sleep(800);
}

async function go(path: string) {
  await navigate(cdp, `${APP}${path}`);
}

async function main() {
  cdp = await connectPage(PORT);
  await viewport(cdp, 1280, 900, false);

  // ── Colaborador: recusa da síntese, Radar de Atenção, retomada, diálogo, armazenamento ──
  await login("colab.alfa@integ.test");
  await go("/ivo-integral/sintese");
  await waitFor(cdp, hasRe("acesso restrito ao seu papel"), "recusa da síntese para colaborador");
  check("C1", "colaborador · síntese recusada com a mensagem do shell", true);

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

  // ── Liderança: painel, ordem, ausência de demonstração, progresso isolado, menu mobile ──
  await login("lider.alfa@integ.test");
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
    for (const path of ["/academia/ciencia", "/academia/ciencia?estudo=plano-se-entao", "/lider"]) {
      await go(path);
      await Bun.sleep(1200);
      check(`W${w}`, `${path} sem rolagem horizontal`, !(await overflow()));
    }
  }
  await viewport(cdp, 1280, 900, false);

  // ── SST: síntese recusada, item fora do menu ──
  await login("sst.alfa@integ.test");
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
  mkdirSync(profile, { recursive: true });
  rmSync(profile, { recursive: true, force: true });
}
console.log(
  failures
    ? `\nBrowser: ${failures} verificação(ões) falharam.`
    : "\nBrowser: todas as verificações passaram.",
);
process.exit(failures ? 1 : 0);

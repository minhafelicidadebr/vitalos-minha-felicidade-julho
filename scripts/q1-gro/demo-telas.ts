// Demo LOCAL das telas do GRO na pilha descartável vitalos-q1q2-integ (app em 127.0.0.1:8094).
// Dados de exemplo FICTÍCIOS. Preenche a ficha, emite versões, assina (RH e SST), cria links e
// tira prints a 1366 px de largura no diretório indicado (fora do repositório).
// Uso: bun --no-env-file scripts/q1-gro/demo-telas.ts <pasta-dos-prints>
// Pré-requisito: `bun scripts/integ-local/run-all.ts --keep --only=mo2,q1-review` (pilha e contas).
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { Cdp, connectPage, navigate, spawnEdge, viewport, waitFor } from "../ivo-cdp";

const OUT = process.argv[2];
if (!OUT) throw new Error("informe a pasta dos prints");
mkdirSync(OUT, { recursive: true });
const APP = "http://localhost:8094";
const API = "http://127.0.0.1:57921";
const keys = Object.fromEntries(
  readFileSync(join(import.meta.dir, "..", "integ-local", ".env.integ"), "utf8").trim().split(/\r?\n/).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);
const admin = createClient(API, keys.SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

const PORT = 9341;
const edge = spawnEdge(PORT, mkdtempSync(join(tmpdir(), "vitalos-gro-demo-")));
let cdp: Cdp;
const log = (s: string) => console.log(s);

async function login(email: string) {
  const r = await admin.auth.admin.generateLink({ type: "magiclink", email, options: { redirectTo: `${APP}/auth/callback?redirect=%2Fnr1%2Fgro` } });
  const link = r.data?.properties?.action_link;
  if (!link) throw new Error(`sem link para ${email}`);
  await cdp.send("Page.navigate", { url: link });
  await waitFor(cdp, `(() => { const k = Object.keys(localStorage).find(k => /^sb-.*-auth-token$/.test(k)); return !!k && JSON.parse(localStorage.getItem(k)).user.email === ${JSON.stringify(email)}; })()`, `sessão de ${email}`, 60000);
  await waitFor(cdp, "location.pathname !== '/auth/callback'", "pouso", 60000);
  await navigate(cdp, `${APP}/nr1/gro`);
  await waitFor(cdp, "!!document.querySelector('#gro-ficha')", "tela GRO pronta", 60000);
  await Bun.sleep(800);
}

const js = (s: string) => JSON.stringify(s);
async function click(text: string, within = "document") {
  const ok = await cdp.eval<boolean>(`(() => { const b = [...${within}.querySelectorAll('button')].find(b => b.textContent.trim() === ${js(text)} && !b.disabled); if (!b) return false; b.scrollIntoView({block:'center'}); b.click(); return true; })()`);
  if (!ok) throw new Error(`botão não encontrado: ${text}`);
}
async function fill(label: string, value: string) {
  const ok = await cdp.eval<boolean>(`(() => {
    const l = [...document.querySelectorAll('label')].find(l => l.textContent.trim().startsWith(${js(label)}));
    const el = l && l.querySelector('input,select'); if (!el) return false;
    const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, ${js(value)});
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    return true; })()`);
  if (!ok) throw new Error(`campo não encontrado: ${label}`);
}
const waitText = (t: string) => waitFor(cdp, `document.body.innerText.includes(${js(t)})`, t, 30000);
async function shot(name: string, selector?: string, full = false) {
  if (selector) await cdp.eval(`document.querySelector(${js(selector)})?.scrollIntoView({block:'start'})`);
  else await cdp.eval("window.scrollTo(0,0)");
  await Bun.sleep(500);
  const r = await cdp.send<{ data: string }>("Page.captureScreenshot", { format: "png", captureBeyondViewport: full });
  writeFileSync(join(OUT!, `${name}.png`), Buffer.from(r.data, "base64"));
  log(`print ${name}.png`);
}
async function signRow(prefix: string, button: string) {
  const ok = await cdp.eval<boolean>(`(() => {
    // Lista em ordem de versão decrescente: assina a mais recente ainda sem a assinatura deste papel.
    const b = [...document.querySelectorAll('[aria-label="Assinaturas por versão"] > li')]
      .filter(li => li.textContent.includes(${js(prefix)}))
      .map(li => [...li.querySelectorAll('button')].find(b => b.textContent.trim() === ${js(button)} && !b.disabled))
      .find(Boolean);
    if (!b) return false; b.scrollIntoView({block:'center'}); b.click(); return true; })()`);
  if (!ok) throw new Error(`assinatura indisponível: ${prefix}`);
  await waitText("Assinatura registrada.");
  await Bun.sleep(800);
}

try {
  cdp = await connectPage(PORT);
  await viewport(cdp, 1366, 900, false);

  // RH
  await login("rh.alfa@integ.test");
  await shot("01-tela-gro-inicio");
  await click("Preencher com exemplo fictício");
  await shot("02-ficha-exemplo-pendencias", "#gro-ficha");
  await click("Salvar ficha");
  await waitText("Ficha salva como nova versão.");
  await fill("Canal de resposta", "CIPA da unidade e canal anônimo da empresa (exemplo)");
  for (const k of ["inventário de riscos (fig. 39)", "versão de transparência", "plano de ação", "critérios de classificação"]) {
    await click(`Emitir ${k}`);
    await waitFor(cdp, `document.body.innerText.includes('nova versão emitida como rascunho')`, `emitir ${k}`, 30000);
    await Bun.sleep(1200);
  }
  await fill("Seu nome", "Carla Exemplo (fictícia), Diretora");
  await signRow("Inventário de riscos (Fig. 39) · v", "Assinar pela organização");
  await signRow("Versão de transparência · v", "Assinar pela organização");
  await shot("03-documentos-e-assinaturas", "#gro-docs");
  await fill("Para quem", "trabalhadores");
  await click("Criar link");
  await waitFor(cdp, "!!document.querySelector('[data-testid=link-unico] code')", "link criado", 30000);
  const linkTrab = await cdp.eval<string>("document.querySelector('[data-testid=link-unico] code').textContent");
  await shot("04-link-de-leitura-unico", "#gro-links");
  await fill("Para quem", "inspecao");
  await click("Criar link");
  await waitFor(cdp, `document.querySelector('[data-testid=link-unico] code')?.textContent !== ${js(linkTrab)}`, "segundo link", 30000);
  const linkInsp = await cdp.eval<string>("document.querySelector('[data-testid=link-unico] code').textContent");
  await Bun.sleep(800);
  await shot("05-inventario-fig39", "#gro-inventario");
  await shot("06-mapa-arvore-gro", "#gro-mapa");
  await shot("07-tela-gro-completa-rh", undefined, true);

  // SST designado assina como responsável técnico.
  await cdp.eval("localStorage.clear()");
  await login("sst.alfa@integ.test");
  await fill("Seu nome", "Dra. Beatriz Exemplo (fictícia), SST");
  await signRow("Inventário de riscos (Fig. 39) · v", "Assinar como responsável técnico");
  await shot("08-sst-assinatura-rt", "#gro-assinaturas");

  // Leitura pública (sem login).
  await cdp.eval("localStorage.clear()");
  await navigate(cdp, linkTrab);
  await waitFor(cdp, "document.body.innerText.includes('versão vigente')", "leitura trabalhadores", 60000);
  await Bun.sleep(600);
  await shot("09-leitura-publica-trabalhadores", undefined, true);
  await navigate(cdp, linkInsp);
  await waitFor(cdp, "document.body.innerText.includes('versão vigente')", "leitura inspeção", 60000);
  await Bun.sleep(600);
  await shot("10-leitura-publica-inspecao", undefined, true);
  await navigate(cdp, `${APP}/leitura/gro/${"x".repeat(43)}`);
  await waitFor(cdp, "!!document.querySelector('[data-public-invalid]')", "link inválido", 60000);
  await shot("11-leitura-link-invalido");
  writeFileSync(join(OUT, "links-de-exemplo.txt"), `trabalhadores: ${linkTrab}\ninspecao: ${linkInsp}\n`);
  log("ok");
} finally {
  edge.kill();
}

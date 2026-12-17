// Onda 1 NR-1 · jornada AUTENTICADA por papel em 320 px na pilha descartável (loopback, dados sintéticos).
// Nota (Onda 2, 5049e7a): RH passou a ter visão própria e o SST precisa de designação no ciclo;
// a jornada vigente por papel é `q1-nr1-onda2-journey.ts`. Este script registra o contrato da Onda 1.
// Prova: separação entre papéis (o servidor só devolve as seções do papel), supressão direta (n < 5)
// e por diferença (adesão e triagem), ausência de rolagem horizontal e destino só local.
// Pré-requisitos: pilha no ar, `app.ts` em 8094 e `mo2-journey.ts` já executada (contas Alfa).
// Uso: bun --no-env-file scripts/integ-local/q1-nr1-onda1-journey.ts [pasta-de-capturas]
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { Cdp, connectPage, navigate, shot, spawnEdge, viewport, waitFor } from "../ivo-cdp";

const here = dirname(fileURLToPath(import.meta.url));
const APP = "http://localhost:8094";
const API = "http://127.0.0.1:57921";
const OUT = process.argv[2] ?? mkdtempSync(join(tmpdir(), "onda1-shots-"));
mkdirSync(OUT, { recursive: true });
const keys = Object.fromEntries(
  readFileSync(join(here, ".env.integ"), "utf8").trim().split(/\r?\n/).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);
const admin = createClient(API, keys.SERVICE_ROLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });

let failures = 0;
function check(id: string, label: string, ok: boolean, detail = "") {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"} ${id} · ${label}${detail ? ` · ${detail}` : ""}`);
}

const PORT = 9341;
const profile = mkdtempSync(join(tmpdir(), "vitalos-onda1-"));
const edge = spawnEdge(PORT, profile);
let cdp: Cdp;

const text = () => cdp.eval<string>("document.querySelector('main') ? document.querySelector('main').innerText : ''");
const overflow = () => cdp.eval<boolean>("document.documentElement.scrollWidth > window.innerWidth + 1");
const hosts = () =>
  cdp.eval<string[]>(
    "[...new Set(performance.getEntriesByType('resource').map(e => new URL(e.name).host))]",
  );
const section = (title: string) =>
  cdp.eval<string>(
    `(() => { const h = [...document.querySelectorAll('h2')].find(x => x.textContent.includes(${JSON.stringify(title)})); return h ? h.closest('section').innerText : ''; })()`,
  );

async function login(email: string) {
  const r = await admin.auth.admin.generateLink({ type: "magiclink", email, options: { redirectTo: `${APP}/auth/callback` } });
  const link = r.data?.properties?.action_link;
  if (!link?.startsWith(`${API}/`)) throw new Error(`link fora da pilha local para ${email}`);
  await cdp.send("Page.navigate", { url: link });
  await waitFor(
    cdp,
    `(() => { const k = Object.keys(localStorage).find(k => /^sb-.*-auth-token$/.test(k)); return !!k && JSON.parse(localStorage.getItem(k)).user.email === ${JSON.stringify(email)}; })()`,
    `sessão de ${email}`,
    60000,
  );
  await waitFor(cdp, "location.pathname !== '/auth/callback'", `pouso de ${email}`, 60000);
}

async function openDraft(cenario?: string) {
  await navigate(cdp, `${APP}/inventario-q1-rascunho${cenario ? `?cenario=${cenario}` : ""}`);
  await waitFor(
    cdp,
    "!!document.querySelector('[data-audience]') || !!document.querySelector('main [role=alert]') || location.pathname === '/entrar'",
    "rascunho pronto",
    60000,
  );
  await Bun.sleep(300);
}

const FORBIDDEN_FOR_NON_SST = /Inventário \(três elementos|Quadro de fatores|Triagem protegida|Critérios de avaliação/;

async function main() {
  cdp = await connectPage(PORT);
  await viewport(cdp, 320, 800, true);

  // ── Sem sessão: nada é montado ──
  await navigate(cdp, `${APP}/inventario-q1-rascunho`);
  await waitFor(cdp, "location.pathname === '/entrar'", "redirecionar sem sessão", 60000);
  check("S0", "sem sessão · rascunho redireciona para /entrar, sem dado", !/Turno fictício/.test(await text()));

  // ── Trabalhador ──
  await login("colab.alfa@integ.test");
  await openDraft();
  let t = await text();
  check("T1", "trabalhador · visão do próprio papel, sem seletor de papel", /Visão do seu papel: Trabalhador/.test(t) && (await cdp.eval<number>("document.querySelectorAll('input[type=radio]').length")) === 0);
  check("T2", "trabalhador · como participa e próximo passo do papel", /Como o trabalhador participa/.test(t) && /Sua resposta individual nunca é mostrada/.test(t));
  check("T3", "trabalhador · sem adesão, grupos, inventário, quadro, triagem, critérios nem atalho do SST", !/Adesão por grupo|Turno fictício [AB]|Equipe fictícia|Voltar ao SST/.test(t) && !FORBIDDEN_FOR_NON_SST.test(t));
  check("T4", "trabalhador · 320 px sem rolagem horizontal", !(await overflow()));
  await shot(cdp, OUT, "onda1-trabalhador-320", console.log, true);
  await openDraft("diferenca");
  check("T5", "trabalhador · trocar o cenário não abre nada a mais", (await text()) === t);

  // ── Liderança ──
  await login("lider.alfa@integ.test");
  await openDraft();
  t = await text();
  const cov = await section("Adesão por grupo");
  check("L1", "liderança · visão do próprio papel", /Visão do seu papel: Liderança/.test(t) && /Como a liderança participa/.test(t));
  check("L2", "liderança · grupo com n ≥ 5 visível (A 70%)", /Turno fictício A: 70% de adesão/.test(cov));
  check("L3", "liderança · supressão direta: C (n = 3) protegido, sem taxa", /Equipe fictícia C: Protegido/.test(cov) && !/Equipe fictícia C: \d/.test(cov));
  check("L4", "liderança · supressão por diferença: B protegido porque total − A revelaria C", /Turno fictício B: Protegido/.test(cov) && /Todos os grupos: 59%/.test(cov));
  check("L5", "liderança · nenhuma contagem de respostas ou quadro na tela", !/\b(14|9|3)\s*(de|\/)\s*(20|18|6)\b|respostas válidas: \d/.test(cov));
  check("L6", "liderança · sem inventário, quadro, triagem ou critérios", !FORBIDDEN_FOR_NON_SST.test(t));
  check("L7", "liderança · 320 px sem rolagem horizontal", !(await overflow()));
  await shot(cdp, OUT, "onda1-lideranca-320", console.log, true);

  // ── SST ──
  await login("sst.alfa@integ.test");
  await openDraft();
  t = await text();
  check("E1", "SST · visão do próprio papel com todas as seções", /Visão do seu papel: SST/.test(t) && /Quadro de fatores/.test(t) && /Critérios de avaliação/.test(t));
  check("E2", "SST · quadro com 13 fatores conferidos com o guia do MTE", (await cdp.eval<number>("document.querySelectorAll('table tbody tr').length")) === 13 && /guia do MTE/.test(t));
  let sen = await section("Triagem protegida");
  check("E3", "SST · triagem sintética: A aciona, B sem relato", /Turno fictício A: Há relato a acolher/.test(sen) && /Turno fictício B: Sem relato/.test(sen));
  check("E4", "SST · supressão direta: C protegido sem dizer se houve relato", /Equipe fictícia C: Protegido \(menos de 5 respostas\): nada é dito/.test(sen));
  const cBase = sen.split("\n").find((l) => l.includes("Equipe fictícia C"));
  check("E5", "SST · recurso real segue desligado", /Na coleta real o recurso segue desligado/.test(sen));
  check("E6", "SST · 320 px sem rolagem horizontal da página (tabela rola no próprio quadro)", !(await overflow()));
  await shot(cdp, OUT, "onda1-sst-320", console.log, true);
  await openDraft("diferenca");
  sen = await section("Triagem protegida");
  const cDiff = sen.split("\n").find((l) => l.includes("Equipe fictícia C"));
  check("E7", "SST · supressão por diferença: só C tem 'sim' e o total é retido", /Todos os grupos: Não divulgado: o total revelaria, por diferença/.test(sen) && !/Há relato/.test(sen));
  check("E8", "SST · linha de C idêntica com e sem relato em A (não distingue os mundos)", !!cBase && cBase === cDiff, cBase ?? "");
  await shot(cdp, OUT, "onda1-sst-diferenca-320", console.log, true);

  // ── Papel fora dos três (RH) ──
  await login("rh.alfa@integ.test");
  await openDraft();
  t = await text();
  check("R1", "RH · rascunho recusado sem dado (visão ainda não definida)", /aberto a trabalhador, liderança e SST/.test(t) && !/Turno fictício|Adesão por grupo/.test(t));

  const h = await hosts();
  check("H1", "destino só local (app e API em loopback)", h.every((x) => x === "localhost:8094" || x === "127.0.0.1:57921"), h.join(", "));
  console.log(`capturas em ${OUT}`);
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
    /* perfil em uso */
  }
}
console.log(failures === 0 ? "\nOnda 1 · todas as verificações passaram." : `\nOnda 1 · ${failures} falha(s).`);
process.exit(failures === 0 ? 0 : 1);

// Onda 2 Q1 · jornada AUTENTICADA em 320 px na pilha descartável (loopback, dados sintéticos).
// Prova o contrato de acesso por organização, ciclo e designação; a visão do RH (ciclo, prazos,
// pendências, adesão só publicável); o registro de perigos fora do catálogo (proposta, revisão e
// validação pelo SST designado, sem autor para gestão) e as recusas: papel errado, outra empresa,
// outro ciclo, designação revogada, Q1 desabilitado, papel enviado pelo navegador, respostas brutas.
// Pré-requisitos: pilha no ar com a cadeia aplicada, `app.ts` em 8094, `mo2-journey.ts` executada.
// Uso: bun --no-env-file scripts/integ-local/q1-nr1-onda2-journey.ts [pasta-de-capturas]
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { toJSONAsync, fromCrossJSON } from "seroval";
import { Cdp, connectPage, navigate, shot, spawnEdge, viewport, waitFor } from "../ivo-cdp";

const here = dirname(fileURLToPath(import.meta.url));
const g = Bun.spawnSync(["sh", join(here, "guard.sh")]);
if (g.exitCode !== 0) throw new Error(g.stdout.toString());
const APP = "http://localhost:8094";
const API = "http://127.0.0.1:57921";
const CYCLE = "2027-T1";
const PASSWORD = "Synthetic-local-only-2026!";
const OUT = process.argv[2] ?? mkdtempSync(join(tmpdir(), "onda2-shots-"));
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

// ── Chamadas HTTP às server functions (mesmo caminho das telas) ──
const mods = new Map<string, string>();
async function call(file: string, name: string, data: unknown): Promise<any> {
  if (!mods.has(file)) {
    const r = await fetch(`${APP}/src/lib/api/${file}.functions.ts`);
    if (!r.ok) throw new Error("app indisponível");
    mods.set(file, await r.text());
  }
  const id = new RegExp(`export const ${name} = [^\\n]+createClientRpc\\("([^"]+)"`).exec(mods.get(file)!)?.[1];
  if (!id) throw new Error("server fn ausente: " + name);
  const r = await fetch(`${APP}/_serverFn/${id}`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json", "x-tsr-serverFn": "true", origin: APP },
    body: JSON.stringify(await toJSONAsync({ data })),
  });
  let value: any = { httpStatus: r.status };
  try {
    const json = await r.json();
    value = r.headers.has("x-tss-serialized") ? fromCrossJSON(json, {}) : json;
    value = value?.result ?? value;
  } catch {
    /* corpo vazio */
  }
  return value;
}
async function token(email: string) {
  const c = createClient(API, keys.ANON_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await c.auth.signInWithPassword({ email, password: PASSWORD });
  if (error || !data.session) throw new Error("login sintético falhou: " + email.split("@")[0]);
  return { accessToken: data.session.access_token, userId: data.user!.id as string };
}
const hazard = (who: { accessToken: string }, command: unknown, extra: object = {}) =>
  call("hazard-register", "operateHazardRegisterFn", { accessToken: who.accessToken, cycle: CYCLE, command, ...extra });
const roleView = (who: { accessToken: string }, extra: object = {}) =>
  call("onda1-role-view", "loadOnda1RoleViewFn", { accessToken: who.accessToken, cycle: CYCLE, ...extra });

// ── Navegador ──
const PORT = 9342;
const profile = mkdtempSync(join(tmpdir(), "vitalos-onda2-"));
const edge = spawnEdge(PORT, profile);
let cdp: Cdp;
const text = () => cdp.eval<string>("document.querySelector('main') ? document.querySelector('main').innerText : ''");
const overflow = () => cdp.eval<boolean>("document.documentElement.scrollWidth > window.innerWidth + 1");
const hosts = () => cdp.eval<string[]>("[...new Set(performance.getEntriesByType('resource').map(e => new URL(e.name).host))]");
const h2s = () => cdp.eval<string[]>("[...document.querySelectorAll('main h2')].map(h => h.textContent)");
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
async function openDraft(query = "") {
  await navigate(cdp, `${APP}/inventario-q1-rascunho${query}`);
  await waitFor(
    cdp,
    "!!document.querySelector('[data-audience]') || !!document.querySelector('main [role=alert]') || location.pathname === '/entrar'",
    "rascunho pronto",
    60000,
  );
  await Bun.sleep(300);
}
async function clickButton(label: string) {
  const ok = await cdp.eval<boolean>(
    `(() => { const b = [...document.querySelectorAll('main button')].find(x => x.textContent.trim() === ${JSON.stringify(label)}); if (!b) return false; b.click(); return true; })()`,
  );
  if (!ok) throw new Error("botão ausente: " + label);
}
async function typeInto(selector: string, value: string) {
  await cdp.eval(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, ${JSON.stringify(value)});
    el.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
}

const NOTICE = "Alguns recortes podem não ser exibidos para proteger o anonimato. Para aprofundar, use a escuta coletiva.";
const SUPPRESSED = /grupo protegido|menos de 5 respostas ou|por diferença, um|below_k|secondary|withheld/;
const NO_READING = "Não há uma leitura disponível para este recorte. Use a escuta coletiva para orientar os próximos passos.";
const NO_OVERALL = "A adesão geral não está disponível neste ciclo.";
const GROUPS = ["Turno fictício A", "Turno fictício B", "Equipe fictícia C"];
const allNeutral = (cov: string) => GROUPS.every((g) => cov.includes(`${g}: ${NO_READING}`)) && cov.includes(`Todos os grupos: ${NO_OVERALL}`) && !/\d+% de adesão/.test(cov);
const notices = () => cdp.eval<string[]>("[...document.querySelectorAll('[data-anonymity-notice]')].map(n => n.textContent)");

const PROPOSAL = {
  kind: "propose",
  label: "Calor excessivo na doca de carga",
  description: "No verão a doca passa de 35 graus à tarde e a fila de caminhões não permite pausa.",
  possibleConsequence: "Fadiga; tensão",
  groupIds: ["turno_a", "equipe_c"],
  origin: "observacao_trabalho",
  evidenceRef: "registro:doca-fev",
};

async function main() {
  const rh = await token("rh.alfa@integ.test");
  const lider = await token("lider.alfa@integ.test");
  const colab = await token("colab.alfa@integ.test");
  const sst = await token("sst.alfa@integ.test");
  const platform = await token("platform@integ.test");
  const review = (command: unknown) =>
    call("q1-technical-review", "operateQ1TechnicalReview", { accessToken: platform.accessToken, cycle: CYCLE, command });
  const scope = (await call("q1-preparation", "readQ1Preparation", { accessToken: rh.accessToken, cycle: CYCLE }))?.view?.scope;
  const inspect = async () => (await review({ kind: "inspect", org: scope }))?.sequence ?? 0;

  cdp = await connectPage(PORT);
  await viewport(cdp, 320, 800, true);

  // ── Sem sessão ──
  await navigate(cdp, `${APP}/inventario-q1-rascunho`);
  await waitFor(cdp, "location.pathname === '/entrar'", "redirecionar sem sessão", 60000);
  check("S0", "sem sessão · redireciona para /entrar, sem dado", !/Turno fictício|Ciclo do Q1/.test(await text()));

  // ── SST ainda NÃO designado no ciclo ──
  await login("sst.alfa@integ.test");
  await openDraft();
  let t = await text();
  check("N1", "SST sem designação · recusado, sem dado", /não é o SST designado para este ciclo/.test(t) && !/Turno fictício|Quadro de fatores|Triagem/.test(t));
  check("N2", "SST sem designação · 320 px sem rolagem horizontal", !(await overflow()));
  await shot(cdp, OUT, "onda2-sst-nao-designado-320", console.log, true);

  // Plataforma designa o SST da Alfa para 2027-T1 (pedido do RH).
  const asg = await review({ kind: "assign", org: scope, reviewerId: sst.userId, base: await inspect() });
  check("D0", "plataforma designa sst.alfa no ciclo 2027-T1", asg?.status === "ready" && asg.reviewerId === sst.userId, String(asg?.status));

  // ── Propostas (HTTP, mesmo caminho da tela) e recusas por papel ──
  const p1 = await hazard(rh, PROPOSAL);
  check("P1", "RH propõe perigo fora do catálogo", p1?.ok === true, JSON.stringify(p1));
  const p2 = await hazard(lider, { ...PROPOSAL, label: "Ruído contínuo no galpão", groupIds: ["turno_b"], evidenceRef: null });
  check("P2", "liderança propõe perigo", p2?.ok === true, JSON.stringify(p2));
  const pw = await hazard(colab, { ...PROPOSAL, label: "Outro perigo do trabalhador" });
  check("P3", "recusa · trabalhador não propõe (papel errado)", pw?.ok === false && pw.reason === "role_not_allowed", JSON.stringify(pw));
  const pc = await hazard(rh, { ...PROPOSAL, label: "Excesso de demandas no trabalho (sobrecarga)" });
  check("P4", "recusa · perigo que já está no catálogo do guia", pc?.ok === false && pc.reason === "duplicate_catalog", JSON.stringify(pc));
  const pp = await hazard(rh, { ...PROPOSAL, label: "Cobrança na expedição", description: "Relatado por joao@empresa.com no turno da noite." });
  check("P5", "recusa · dado pessoal no texto", pp?.ok === false && pp.reason === "personal_data", JSON.stringify(pp));
  const pe = await hazard(rh, { ...PROPOSAL, label: "Escuta sem SST", origin: "escuta_coletiva" });
  check("P6", "recusa · escuta coletiva fora do SST designado", pe?.ok === false && pe.reason === "origin_not_allowed", JSON.stringify(pe));
  const sv = await roleView(sst);
  const ids = (sv?.view?.hazardsSst ?? []).map((h: any) => h.hazardId);
  const rr = await hazard(rh, { kind: "start_review", hazardId: ids[0] });
  check("P7", "recusa · RH não revisa (só o SST designado)", rr?.ok === false && rr.reason === "role_not_allowed", JSON.stringify(rr));
  const fr = await hazard(rh, { kind: "start_review", hazardId: ids[0] }, { role: "sst_designado" });
  check("P8", "recusa · papel enviado pelo navegador é rejeitado pelo esquema", fr?.ok !== true, JSON.stringify(fr).slice(0, 80));
  const raw = await roleView(sst, { rawResponses: true });
  check("P9", "recusa explícita · pedido de respostas brutas rejeitado", raw?.ok !== true && !JSON.stringify(raw).includes('"answers"'), JSON.stringify(raw).slice(0, 80));
  const forbidden = ["answers", "respondents", "responses", "headcount", "actorId", "reviewerId", "orgId", "email"];
  check("P10", "resposta do SST sem respostas, contagens, ids de pessoa ou organização", sv?.ok === true && forbidden.every((k) => !JSON.stringify(sv.view).includes(`"${k}"`)));

  // ── Trabalhador ──
  await login("colab.alfa@integ.test");
  await openDraft();
  t = await text();
  check("T1", "trabalhador · só a devolutiva do papel", /Visão do seu papel: Trabalhador/.test(t));
  check("T2", "trabalhador · sem ciclo, adesão, perigos, inventário, triagem", !/Ciclo do Q1|Adesão por grupo|Perigos da organização|Revisão do SST|Quadro de fatores|Triagem protegida|Calor excessivo/.test(t));
  check("T3", "trabalhador · 320 px sem rolagem horizontal", !(await overflow()));
  await shot(cdp, OUT, "onda2-trabalhador-320", console.log, true);

  // ── Liderança ──
  await login("lider.alfa@integ.test");
  await openDraft();
  t = await text();
  const lh = await section("Perigos da organização");
  check("L1", "liderança · devolutiva, adesão e perigos sem autor nem descrição", /Visão do seu papel: Liderança/.test(t) && /Calor excessivo na doca/.test(lh) && !/35 graus|proposto por|registro:doca/.test(lh));
  check("L2", "liderança · perigo mostra os grupos do cadastro, sem marcar supressão nem causa", /Grupos: .*Turno fictício A/.test(lh) && !SUPPRESSED.test(t));
  const ln = await notices();
  {
    const lcov = await section("Adesão por grupo");
    check("L2c", "liderança · com supressão: os 3 grupos com a mesma frase neutra e adesão geral indisponível (regra N)", allNeutral(lcov));
  }
  check("L2b", "liderança · mensagem genérica constante na adesão e nos perigos", ln.length === 2 && ln.every((x) => x === NOTICE));
  check("L3", "liderança · sem ciclo do RH, fila do SST, inventário ou triagem", !/Ciclo do Q1|Revisão do SST designado|Quadro de fatores|Triagem protegida/.test(t));
  check("L4", "liderança · 320 px sem rolagem horizontal", !(await overflow()));
  await shot(cdp, OUT, "onda2-lideranca-320", console.log, true);
  await openDraft("?cenario=completo");
  check("Z3", "liderança · nenhum recorte suprimido: leitura por grupo disponível (material do kit)", /Turno fictício A: 70% de adesão/.test(await section("Adesão por grupo")));
  await shot(cdp, OUT, "onda2-lideranca-completo-320", console.log, true);

  // ── RH ──
  await login("rh.alfa@integ.test");
  await openDraft();
  t = await text();
  const heads = await h2s();
  const cyc = await section("Ciclo do Q1");
  const cov = await section("Adesão por grupo");
  check("R1", "RH · a tela começa pelo ciclo", heads[0] === "Ciclo do Q1", heads.join(" | "));
  check("R2", "RH · etapa atual, prazos e pendências", /Etapa atual: Revisão técnica pelo SST/.test(cyc) && /Prazos/.test(cyc) && /2 perigo\(s\) proposto\(s\) aguardando/.test(cyc) && /Coleta real do Q1 bloqueada/.test(cyc));
  check("R3", "RH · SST designado: sem pendência de designação", !/Designar o SST/.test(cyc));
  check("R4", "RH · com supressão: nenhum grupo com leitura, mesma frase para todos e adesão geral indisponível (regra N)", allNeutral(cov) && !/59%/.test(t) && !SUPPRESSED.test(t));
  const rn = await notices();
  check("R4b", "RH · mensagem genérica constante na adesão e nos perigos", rn.length === 2 && rn.every((x) => x === NOTICE));
  check("R5", "RH · nunca respostas, triagem, inventário, autor ou devolutiva de grupo", !/Triagem protegida|Quadro de fatores|Inventário \(três|proposto por|Visão do seu papel|35 graus/.test(t));
  check("R6", "RH · 320 px sem rolagem horizontal", !(await overflow()));
  await shot(cdp, OUT, "onda2-rh-320", console.log, true);
  // Cenários 0 / vários recortes suprimidos (rodada N): leitura disponível × mesma tela com 1 ou vários.
  await openDraft("?cenario=completo");
  const covFull = await section("Adesão por grupo");
  check("Z1", "RH · nenhum recorte suprimido: leitura por grupo e adesão geral disponíveis", /Turno fictício A: 70% de adesão/.test(covFull) && /Equipe fictícia C: 100% de adesão/.test(covFull) && /Todos os grupos: \d+% de adesão/.test(covFull));
  await shot(cdp, OUT, "onda2-rh-completo-320", console.log, true);
  await openDraft("?cenario=varios");
  const covMany = await section("Adesão por grupo");
  check("Z2", "RH · vários recortes suprimidos: tela de adesão idêntica à de um suprimido", covMany === cov);
  await shot(cdp, OUT, "onda2-rh-varios-320", console.log, true);

  // ── SST designado: fila, revisão e validação pela tela ──
  await login("sst.alfa@integ.test");
  await openDraft();
  t = await text();
  let q = await section("Revisão do SST designado");
  check("E1", "SST designado · fila com origem, papel de quem propôs e evidência", /proposto por: RH/.test(q) && /proposto por: Liderança/.test(q) && /Evidência: registro:doca-fev/.test(q));
  check("E2", "SST designado · inventário, 13 fatores, triagem sintética e critérios", /Quadro de fatores/.test(t) && (await cdp.eval<number>("document.querySelectorAll('table tbody tr').length")) === 13 && /Triagem protegida/.test(t) && /Na coleta real o recurso segue desligado/.test(t));
  const sen = await section("Triagem protegida");
  const sadh = await section("Adesão por grupo");
  check("E3c", "SST designado · adesão: mesma frase neutra nos 3 grupos e adesão geral indisponível (regra N)", allNeutral(sadh));
  check("E3", "SST designado · triagem: nenhum recorte e total indisponível com a frase neutra (regra TT); sem 'Há relato'", !/Turno fictício|Equipe fictícia/.test(sen) && sen.includes(`Todos os grupos: ${NO_READING}`) && !/Há relato|Sem relato/.test(sen) && sen.includes(NOTICE) && sadh.includes(NOTICE));
  const inv = await section("Inventário");
  check(
    "E3b",
    "SST designado · cadastro com os 3 grupos expostos e leitura por grupo retida para todos (nenhum grupo marcado sozinho)",
    ["Turno fictício A", "Turno fictício B", "Equipe fictícia C"].every((g) => inv.includes(`Grupo exposto: ${g}`)) &&
      /a leitura por grupo está retida para proteger o anonimato/.test(t) &&
      !/Turno fictício A: (\d|Há relato|Sem relato)/.test(sadh + sen) &&
      !/Leitura própria deste grupo/.test(t),
  );
  await clickButton("Iniciar revisão");
  // Após gravar, a tela relê a visão do papel; espera o novo estado aparecer na fila.
  await waitFor(cdp, "/Em revisão · versão 1/.test(document.querySelector('main').innerText) && !!document.querySelector(\"main textarea[id^='rat-']\")", "revisão iniciada", 30000);
  await typeInto("main textarea[id^='rat-']", "Confirmado em visita à doca em fevereiro.");
  await clickButton("Validar");
  await waitFor(cdp, "/Validado pelo SST · versão 1/.test(document.querySelector('main').innerText)", "perigo validado", 30000);
  q = await section("Revisão do SST designado");
  check("E4", "SST designado · inicia revisão e valida pela tela, com justificativa no histórico", /Validado pelo SST · versão 1/.test(q));
  check("E5", "SST designado · 320 px sem rolagem horizontal da página", !(await overflow()));
  await shot(cdp, OUT, "onda2-sst-pendencia-aberta-320", console.log, true);
  const pend = await cdp.eval<string>("document.querySelector('[data-protected-pending]')?.innerText ?? ''");
  check("K1", "SST designado · pendência protegida aberta, sem grupo, contagem ou sinal de relato", /Aberta/.test(pend) && /não indica se houve relato nem em qual grupo/.test(pend) && !/Turno|Equipe|\d+ relato/.test(pend));
  await cdp.eval("(() => { const s = document.querySelector('[data-protected-pending] select'); const set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set; set.call(s, 'servico_saude_trabalho'); s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()");
  await clickButton("Encaminhar");
  await waitFor(cdp, "/Encaminhada para: Serviço de saúde e segurança do trabalho/.test(document.querySelector('[data-protected-pending]')?.innerText ?? '')", "pendência encaminhada", 30000);
  check("K2", "SST designado · encaminha a pendência pelo fluxo protegido (ensaio)", true);
  await shot(cdp, OUT, "onda2-sst-pendencia-320", console.log, true);
  await openDraft("?cenario=completo");
  {
    const senFull = await section("Triagem protegida");
    check("Z4", "SST designado · nenhum recorte suprimido: triagem por grupo e total disponíveis (material do kit)", /Turno fictício A: Há relato a acolher/.test(senFull) && /Todos os grupos: Há relato a acolher/.test(senFull));
  }
  await shot(cdp, OUT, "onda2-sst-completo-320", console.log, true);
  await shot(cdp, OUT, "onda2-sst-designado-320", console.log, true);

  // ── Outro ciclo ──
  await openDraft("?ciclo=2027-T2");
  t = await text();
  check("C1", "recusa · SST designado em 2027-T1 não entra em 2027-T2", /não é o SST designado para este ciclo/.test(t) && !/Calor excessivo|Turno fictício/.test(t));

  // ── Designação revogada ──
  const rv = await review({ kind: "assign", org: scope, reviewerId: null, base: await inspect() });
  check("V0", "plataforma revoga a designação", rv?.status === "ready" && rv.reviewerId === null, String(rv?.status));
  await openDraft();
  t = await text();
  check("V1", "recusa · SST com designação revogada perde o acesso", /não é o SST designado para este ciclo/.test(t) && !/Calor excessivo|Quadro de fatores/.test(t));
  const late = await hazard(sst, { kind: "archive", hazardId: ids[0], rationale: "Tentativa depois de revogado." });
  check("V2", "recusa · SST revogado não grava no registro", late?.ok === false && late.reason === "not_designated", JSON.stringify(late));
  await shot(cdp, OUT, "onda2-sst-revogado-320", console.log, true);
  const rhAfter = await roleView(rh);
  check("V3", "RH · revogação reaparece como pendência que bloqueia", rhAfter?.view?.hrCycle?.pending?.[0]?.id === "designar_sst");

  // ── Outra empresa ──
  await login("rh.beta@integ.test");
  await openDraft();
  t = await text();
  check("B1", "outra empresa · RH Beta vê o ciclo da Beta, sem perigos da Alfa", /Ciclo do Q1/.test(t) && /Nenhum perigo proposto neste ciclo/.test(t) && !/Calor excessivo|Ruído contínuo/.test(t));
  check("B2", "outra empresa · Beta sem SST designado: pendência que bloqueia", /Bloqueia: Designar o SST/.test(await section("Ciclo do Q1")));
  await shot(cdp, OUT, "onda2-outra-empresa-320", console.log, true);

  // ── Q1 desabilitado (Beta) ──
  const { data: beta } = await admin.from("profiles").select("org_id").eq("id", (await token("rh.beta@integ.test")).userId).single();
  // Mesmo caminho da tela da plataforma (changeModuleFn com revisão esperada).
  const setQ1 = async (enabled: boolean) => {
    const inv = await call("module-access", "listPlatformModulesFn", { accessToken: platform.accessToken });
    const m = inv?.organizations?.find((o: any) => o.id === beta!.org_id)?.modules.find((x: any) => x.module === "Q1");
    return call("module-access", "changeModuleFn", { accessToken: platform.accessToken, organizationId: beta!.org_id, module: "Q1", enabled, expectedRevision: m?.revision ?? 0, requestId: crypto.randomUUID() });
  };
  const off = await setQ1(false);
  check("M0", "plataforma desabilita o Q1 da Beta", off?.ok === true, JSON.stringify(off).slice(0, 80));
  await openDraft();
  t = await text();
  check("M1", "recusa · módulo Q1 desabilitado: nada é montado", /O módulo Q1 não está habilitado/.test(t) && !/Ciclo do Q1/.test(t));
  await shot(cdp, OUT, "onda2-q1-desabilitado-320", console.log, true);
  const on = await setQ1(true);
  check("M2", "plataforma reabilita o Q1 da Beta (estado restaurado)", on?.ok === true, JSON.stringify(on).slice(0, 80));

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
console.log(failures === 0 ? "\nOnda 2 · todas as verificações passaram." : `\nOnda 2 · ${failures} falha(s).`);
process.exit(failures === 0 ? 0 : 1);

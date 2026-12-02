// Q2 · resposta do colaborador por link anônimo, vista no NAVEGADOR (Edge headless por CDP), na pilha descartável.
// Pré-requisitos: pilha no ar, app na 8094 e `mo2-journey.ts` já executada (cria Alfa/Beta, a onda MO2 e o setor "equipe").
// O link é emitido pelo RH Alfa sintético pela mesma server function da tela; só loopback; nada vai a ambiente real.
// Prova: consentimento → 32 itens → envio → agradecimento sem dados de terceiros; link inválido; largura móvel.
// Uso: bun --no-env-file scripts/integ-local/respondent-journey.ts
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomBytes } from "node:crypto";

const here = import.meta.dir;
const repo = join(here, "..", "..");
const g = Bun.spawnSync(["sh", join(here, "guard.sh")]);
if (g.exitCode !== 0) throw new Error(g.stdout.toString());
const keys = Object.fromEntries(
  readFileSync(join(here, ".env.integ"), "utf8")
    .trim()
    .split(/\r?\n/)
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);
const API = "http://127.0.0.1:57921";
const origin = "http://localhost:8094";
const PASSWORD = "Synthetic-local-only-2026!";
process.chdir(repo);
const { createClient } = await import(Bun.resolveSync("@supabase/supabase-js", repo));
const { toJSONAsync, fromCrossJSON } = await import(Bun.resolveSync("seroval", repo));
const { connectPage, navigate, spawnEdge, viewport, waitFor } = await import(
  join(repo, "scripts", "ivo-cdp.ts")
);

let failures = 0;
const check = (id: string, label: string, ok: boolean, detail = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"} ${id} · ${label}${detail ? ` · ${detail}` : ""}`);
};

const mods = new Map<string, string>();
async function call(file: string, name: string, data: unknown): Promise<any> {
  if (!mods.has(file)) {
    const r = await fetch(`${origin}/src/lib/api/${file}.functions.ts`);
    if (!r.ok) throw new Error("app indisponível em 8094");
    mods.set(file, await r.text());
  }
  const id = new RegExp(`export const ${name} = [^\\n]+createClientRpc\\("([^"]+)"`).exec(
    mods.get(file)!,
  )?.[1];
  if (!id) throw new Error("server fn ausente: " + name);
  const r = await fetch(`${origin}/_serverFn/${id}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
      "x-tsr-serverFn": "true",
      origin,
    },
    body: JSON.stringify(await toJSONAsync({ data })),
  });
  const json = await r.json();
  const value = r.headers.has("x-tss-serialized") ? fromCrossJSON(json, {}) : json;
  return value?.result ?? value;
}

const admin = createClient(API, keys.SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const anon = createClient(API, keys.ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const rh = await anon.auth.signInWithPassword({ email: "rh.alfa@integ.test", password: PASSWORD });
if (!rh.data.session) throw new Error("login sintético do RH Alfa falhou");
const org = (await admin.from("organizations").select("id").eq("slug", "mo2-alfa").single()).data;
const at = rh.data.session.access_token;
// A onda MO2 já foi encerrada e selada pela jornada anterior; esta jornada abre a sua própria onda de coleta.
// Repetir a jornada na mesma pilha reaproveita a onda desta jornada (limite mensal do plano) e revoga o link anterior.
let waveId: string | undefined = (
  await admin.from("waves").select("id").eq("org_id", org.id).ilike("label", "RESP-%").limit(1).maybeSingle()
).data?.id;
if (waveId) await admin.from("sector_links").update({ status: "revoked", revoked_at: new Date().toISOString() }).eq("wave_id", waveId).eq("status", "active");
let detail = "";
if (!waveId) {
  const w = await call("wave-admin", "adminCreateWave", {
    accessToken: at, instrument: "FIB_T", inviteCount: 5, linkModel: "SECTOR", label: `RESP-${randomBytes(2).toString("hex")}`,
  });
  waveId = w?.waveId;
  detail = JSON.stringify(w).slice(0, 160);
  if (waveId && !detail.includes("reutilizada")) {
    const sct = await call("sector-operations", "adminCreateWaveSector", {
      accessToken: at, waveId, key: "equipe", label: "Equipe Alfa",
    });
    if (!sct?.created) detail = JSON.stringify(sct).slice(0, 160);
  }
}
const link = waveId
  ? await call("sector-operations", "adminIssueWaveSectorLink", {
      accessToken: at, waveId, cohortKey: "equipe", expiresInDays: 1,
    })
  : null;
if (link && !link.token) detail = JSON.stringify(link).slice(0, 160);
const token: string | undefined = link?.token;
check("Q0", "RH Alfa abre uma onda de coleta e emite o link do setor (mesmas funções da tela)", !!token, detail);
if (!token) {
  edgeEarlyExit();
}

function edgeEarlyExit() {
  console.log("Respondente: sem link, jornada interrompida.");
  process.exit(1);
}
const PORT = 9334;
const profile = mkdtempSync(join(tmpdir(), "vitalos-resp-"));
const edge = spawnEdge(PORT, profile);
let cdp: any;
const body = () => cdp.eval("document.body ? document.body.innerText : ''") as Promise<string>;
const has = (t: string) => `document.body && document.body.innerText.includes(${JSON.stringify(t)})`;

try {
  cdp = await connectPage(PORT);
  await viewport(cdp, 390, 800, true);
  await navigate(cdp, `${origin}/respond/s/${token}`);
  await waitFor(
    cdp,
    "!!document.querySelector('input[type=checkbox][aria-label^=\"Concordo\"]')",
    "tela de consentimento",
    60000,
  );
  const consentText = await body();
  check("Q1", "consentimento aparece antes das perguntas, com nota de privacidade", /anônim/i.test(consentText));
  check(
    "Q1b",
    "sem rolagem horizontal no celular (390px)",
    !(await cdp.eval("document.documentElement.scrollWidth > window.innerWidth + 1")),
  );
  const startBtn = () =>
    cdp.eval(`(() => { const b = [...document.querySelectorAll('button')].find(x => /Começar|Continuar|Iniciar|Prosseguir/i.test(x.textContent)); return b ? { disabled: b.disabled, text: b.textContent.trim() } : null; })()`) as Promise<{
      disabled: boolean;
      text: string;
    } | null>;
  const before = await startBtn();
  check("Q2", "botão de avançar fica desabilitado até aceitar o consentimento", !!before && before.disabled, JSON.stringify(before));
  // Em desenvolvimento a primeira visita compila o módulo da rota: espera a hidratação (props do React no campo).
  await waitFor(cdp, "Object.keys(document.querySelector('input[type=checkbox]') || {}).some(k => k.startsWith('__react'))", "hidratação da página de consentimento", 90000);
  // Clique real do mouse no centro do campo (mais fiel ao colaborador que .click() programático).
  const CB = 'input[type=checkbox][aria-label^="Concordo"]';
  const pt = (await cdp.eval(
    `(() => { const e = document.querySelector(${JSON.stringify(CB)}); e.scrollIntoView({ block: "center", behavior: "instant" }); const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; })()`,
  )) as { x: number; y: number };
  await cdp.eval(`(() => { const e = document.querySelector(${JSON.stringify(CB)}); e.__marca = 1; window.__trace = []; e.addEventListener('click', () => window.__trace.push('click:' + e.checked)); new MutationObserver(() => window.__trace.push('dom:' + (document.querySelector(${JSON.stringify(CB)}).__marca ? 'mesmo' : 'REMONTADO'))).observe(document.body, { childList: true, subtree: true }); })()`);
  // Clique no campo (programático, depois da hidratação confirmada acima).
  await cdp.eval(`document.querySelector(${JSON.stringify(CB)}).click()`);
  await Bun.sleep(600);
  const marcado = await cdp.eval(`document.querySelector(${JSON.stringify(CB)}).checked`);
  const after = await startBtn();
  check("Q3", "aceitar o consentimento habilita o avanço", !!after && !after.disabled, JSON.stringify({ after, marcado }));
  if (!after || after.disabled) {
    const erros = (cdp.events as Array<{ method: string; params: any }>)
      .filter((e) => e.method === "Runtime.exceptionThrown" || (e.method === "Runtime.consoleAPICalled" && e.params.type === "error"))
      .map((e) => JSON.stringify(e.params).slice(0, 220));
    console.log("DIAG erros de console:", erros.length ? erros.slice(0, 5).join(" || ") : "nenhum");
    console.log("DIAG ponto do clique:", JSON.stringify(pt), await cdp.eval(`(() => { const e = document.elementFromPoint(${pt.x}, ${pt.y}); return e ? e.tagName + ' ' + (e.getAttribute('aria-label') || e.className || '').toString().slice(0, 80) + ' | ' + (e.textContent || '').trim().slice(0, 60) : null; })()`));
    console.log("DIAG traço:", await cdp.eval("JSON.stringify(window.__trace)"));
    console.log("DIAG hidratado:", await cdp.eval("Object.keys(document.querySelector('input[type=checkbox]') || {}).some(k => k.startsWith('__react'))"));
  }
  await cdp.eval(
    `[...document.querySelectorAll('button')].find(x => /Começar|Continuar|Iniciar|Prosseguir/i.test(x.textContent)).click()`,
  );
  await waitFor(cdp, "document.querySelectorAll('[role=radiogroup]').length > 0", "itens do questionário", 30000);
  const total = (await cdp.eval("document.querySelectorAll('[role=radiogroup]').length")) as number;
  check("Q4", "questionário FIB-T exibe os 32 itens", total === 32, String(total));
  const submitDisabled = () =>
    cdp.eval(
      `(() => { const b = [...document.querySelectorAll('button')].find(x => /Enviar respostas|Responda todas/.test(x.textContent)); return b ? b.disabled : null; })()`,
    ) as Promise<boolean | null>;
  check("Q5", "Enviar fica desabilitado com itens sem resposta", (await submitDisabled()) === true);
  await cdp.eval(
    `document.querySelectorAll('[role=radiogroup]').forEach(g => { const r = g.querySelectorAll('[role=radio]'); r[Math.min(3, r.length - 1)].click(); })`,
  );
  await Bun.sleep(400);
  check("Q6", "com todos os itens respondidos, Enviar habilita", (await submitDisabled()) === false);
  await cdp.eval(
    `[...document.querySelectorAll('button')].find(x => /Enviar respostas/.test(x.textContent)).click()`,
  );
  await waitFor(
    cdp,
    "!document.querySelector('[role=radiogroup]') && /obrigad|recebid|registrad/i.test(document.body.innerText)",
    "confirmação do envio",
    60000,
  );
  const thanks = await body();
  check("Q7", "envio confirmado ao colaborador, sem o questionário na tela", /obrigad|recebid|registrad/i.test(thanks));
  const leaks = [
    /respons[aá]vel/i, /evid[eê]ncia/i, /\bn\s*=\s*\d/i, /k\s*[≥>=]+\s*5/, /ranking/i, /integ\.test/i,
  ].filter((re) => re.test(thanks));
  check("Q8", "a confirmação não traz responsáveis, evidências internas, contagens nem e-mails", leaks.length === 0, leaks.map(String).join(" "));
  check(
    "Q9",
    "a resposta fica no servidor sem o navegador guardar o conteúdo",
    !((await cdp.eval(
      "JSON.stringify({...localStorage, ...sessionStorage})",
    )) as string).includes(token!),
  );

  // Estados: link inválido (sem dado do Alfa/Beta, texto claro, sem questionário).
  await navigate(cdp, `${origin}/respond/s/${randomBytes(16).toString("hex")}`);
  await waitFor(cdp, "!!document.querySelector('h1')", "tela de link inválido", 30000);
  await Bun.sleep(600);
  const bad = await body();
  check(
    "Q10",
    "link inválido mostra aviso claro, sem questionário nem nome de organização",
    !(await cdp.eval("!!document.querySelector('[role=radiogroup]')")) && !/Alfa|Beta/.test(bad) && /inv[aá]lid|expirad|dispon[ií]vel|n[aã]o/i.test(bad),
    bad.replace(/\s+/g, " ").slice(0, 140),
  );

  // Estados do link: revogado e expirado (alterados no banco descartável, como o RH faria pela tela de revogação).
  const stateOf = async (t: string, want: RegExp, id: string, label: string) => {
    await navigate(cdp, `${origin}/respond/s/${t}`);
    await waitFor(cdp, "!!document.querySelector('h1') && !/Verificando/.test(document.body.innerText)", "tela do link", 30000);
    await Bun.sleep(500);
    const text = await body();
    check(id, label, want.test(text) && !(await cdp.eval("!!document.querySelector('[role=radiogroup]')")), text.replace(/\s+/g," ").slice(0, 110));
  };
  await admin.from("sector_links").update({ status: "revoked", revoked_at: new Date().toISOString() }).eq("wave_id", waveId).eq("status", "active");
  await stateOf(token!, /foi desativado/i, "Q11", "link revogado mostra \"Este link foi desativado\" e nenhum questionário");
  const again = await call("sector-operations", "adminIssueWaveSectorLink", { accessToken: at, waveId, cohortKey: "equipe", expiresInDays: 1 });
  if (again?.token) {
    await admin.from("sector_links").update({ expires_at: new Date(Date.now() - 3600_000).toISOString() }).eq("wave_id", waveId).eq("status", "active");
    await stateOf(again.token, /expirou/i, "Q12", "link expirado mostra \"Este link expirou\" e nenhum questionário");
  } else check("Q12", "novo link emitido para o teste de expiração", false, JSON.stringify(again).slice(0, 120));
} catch (e) {
  failures++;
  console.log(`FAIL erro · ${(e as Error).message}`);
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
    /* perfil em uso */
  }
}
console.log(failures ? `\nRespondente: ${failures} falha(s).` : "\nRespondente: todas as verificações passaram.");
process.exit(failures ? 1 : 0);

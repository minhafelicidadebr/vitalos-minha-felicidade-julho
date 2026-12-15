// Q3 · PERMA+V e Q4 · VIA-T — jornada completa na pilha descartável vitalos-q1q2-integ (loopback, dados sintéticos).
// RH cria a onda → o app emite os links → colaboradores respondem → o banco grava → RH encerra → estado correto.
// Também: repetição e concorrência na criação, expiração, segunda tentativa, onda fechada, isolamento entre
// organizações e supressão abaixo do limiar. Uma resposta Q3 e os estados de erro passam pelo NAVEGADOR.
// Pré-requisitos: pilha no ar, cadeia aplicada e o app em 8094 iniciado por `app.ts` (que liga o ensaio
// sintético Q3/Q4 só com runtime e banco locais em loopback). Não depende de outras jornadas.
// Imprime só PASS/FAIL e contagens; nenhum token, chave ou resposta individual.
// Uso: bun --no-env-file scripts/integ-local/q3q4-journey.ts
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomBytes, randomUUID } from "node:crypto";

const here = import.meta.dir;
const repo = join(here, "..", "..");
const g = Bun.spawnSync(["sh", join(here, "guard.sh")]);
if (g.exitCode !== 0) throw new Error(g.stdout.toString());
const keys = Object.fromEntries(
  readFileSync(join(here, ".env.integ"), "utf8").trim().split(/\r?\n/).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);
const API = "http://127.0.0.1:57921";
Object.assign(process.env, {
  SUPABASE_URL: API, VITE_SUPABASE_URL: API, SUPABASE_PUBLISHABLE_KEY: keys.ANON_KEY, VITE_SUPABASE_PUBLISHABLE_KEY: keys.ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: keys.SERVICE_ROLE_KEY, VITALOS_RUNTIME_ENV: "local", VITALOS_DB_TARGET: "local",
  PLATFORM_ADMIN_EMAILS: "platform@integ.test",
});
process.chdir(repo);
const { createClient } = await import(Bun.resolveSync("@supabase/supabase-js", repo));
const { toJSONAsync, fromCrossJSON } = await import(Bun.resolveSync("seroval", repo));
const { getWaveSurvey } = await import(join(repo, "src/mocks/survey-mock.ts"));
const origin = "http://localhost:8094";
const PASSWORD = "Synthetic-local-only-2026!";
let failures = 0;
const step = (id: string, papel: string, acao: string, ok: boolean, obs = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} ${id} · ${papel} · ${acao}${obs ? " · " + obs : ""}`);
  if (!ok) failures++;
};

const mods = new Map<string, string>();
async function call(file: string, name: string, data: unknown): Promise<{ httpOk: boolean; value: any }> {
  if (!mods.has(file)) {
    const r = await fetch(`${origin}/src/lib/api/${file}.functions.ts`);
    if (!r.ok) throw new Error("app indisponível em 8094");
    mods.set(file, await r.text());
  }
  const id = new RegExp(`export const ${name} = [^\\n]+createClientRpc\\("([^"]+)"`).exec(mods.get(file)!)?.[1];
  if (!id) throw new Error("server fn ausente: " + name);
  const r = await fetch(`${origin}/_serverFn/${id}`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json", "x-tsr-serverFn": "true", origin },
    body: JSON.stringify(await toJSONAsync({ data })),
  });
  let value: any = null;
  try {
    const json = await r.json();
    value = r.headers.has("x-tss-serialized") ? fromCrossJSON(json, {}) : json;
    value = value?.result ?? value;
  } catch { /* corpo vazio */ }
  return { httpOk: r.ok && !(value instanceof Error), value };
}
const brief = (v: any) =>
  v == null ? "null" : JSON.stringify(Object.fromEntries(Object.entries(v).filter(([k]) =>
    ["ok", "accepted", "reason", "error", "replayed", "closed", "capsulePublished", "participantCount"].includes(k)))).slice(0, 180);

const admin = createClient(API, keys.SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
async function login(email: string) {
  const c = createClient(API, keys.ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await c.auth.signInWithPassword({ email, password: PASSWORD });
  if (error || !data.session) throw new Error("login sintético falhou: " + email.split("@")[0]);
  return { accessToken: data.session.access_token as string, client: c };
}

// ── P · Preparação: duas empresas sintéticas Enterprise (Growth), cada uma com seu RH ──────────────
for (const p of ["platform", "rh.gama", "rh.delta"]) {
  const { error } = await admin.auth.admin.createUser({ email: `${p}@integ.test`, password: PASSWORD, email_confirm: true });
  if (error && !/already|registered/i.test(error.message)) step("P1", "plataforma", `identidade ${p}`, false, error.message);
}
const platform = await login("platform@integ.test");
const { issueFirstAdmin, acceptFirstAdmin } = await import(join(repo, "src/lib/identity/first-admin.server.ts"));
const orgs = { gama: "", delta: "" };
for (const t of ["gama", "delta"] as const) {
  const slug = `q3q4-${t}`;
  const found = await admin.from("organizations").select("id").eq("slug", slug).maybeSingle();
  orgs[t] = found.data?.id ?? (await admin.from("organizations")
    .insert({ name: `Empresa Sintética ${t === "gama" ? "Gama" : "Delta"}`, slug, pack_id: "enterprise", plan: "growth" })
    .select("id").single()).data!.id;
  const rh = await login(`rh.${t}@integ.test`);
  const { count } = await admin.from("profiles").select("id", { count: "exact", head: true }).eq("org_id", orgs[t]).eq("role", "RH_ADMIN");
  if (!count) {
    const inv = { accessToken: platform.accessToken, organizationId: orgs[t], email: `rh.${t}@integ.test`, requestId: randomUUID(), token: randomBytes(32).toString("hex") };
    const ok = (await issueFirstAdmin(inv)).ok && (await acceptFirstAdmin({ accessToken: rh.accessToken, token: inv.token }, true)).ok;
    step("P2", "plataforma", `ativação ${t} (Enterprise, Growth) e primeiro RH`, ok);
  } else step("P2", "plataforma", `ativação ${t} e primeiro RH`, true, "existente");
}
const rhG = await login("rh.gama@integ.test");
const rhD = await login("rh.delta@integ.test");

// ── A · Abertura: onda e convites numa só transação; repetição e concorrência ─────────────────────
const reqQ3 = randomUUID();
const q3 = await call("wave-admin", "adminCreateWave", { accessToken: rhG.accessToken, requestId: reqQ3, instrument: "PERMA", inviteCount: 6, label: "Q3-ensaio" });
const q3Links: string[] = q3.value?.inviteLinks ?? [];
step("A1", "RH Gama", "cria onda PERMA+V e o app emite 6 links", q3.value?.ok === true && q3Links.length === 6 && q3.value.replayed === false, brief(q3.value));
const q3Again = await call("wave-admin", "adminCreateWave", { accessToken: rhG.accessToken, requestId: reqQ3, instrument: "PERMA", inviteCount: 6, label: "Q3-ensaio" });
step("A2", "RH Gama", "repetir o pedido (resposta perdida) devolve a mesma onda e os mesmos links",
  q3Again.value?.replayed === true && q3Again.value.waveId === q3.value?.waveId &&
  JSON.stringify(q3Again.value.inviteLinks) === JSON.stringify(q3Links), brief(q3Again.value));
const reqQ4 = randomUUID();
const both = await Promise.all([0, 1].map(() =>
  call("wave-admin", "adminCreateWave", { accessToken: rhG.accessToken, requestId: reqQ4, instrument: "VIA_T", inviteCount: 5, label: "Q4-ensaio" })));
const q4 = both[0]!;
const q4Links: string[] = q4.value?.inviteLinks ?? [];
step("A3", "RH Gama (2 pedidos simultâneos)", "o mesmo pedido em paralelo resulta numa só onda VIA-T com 5 links",
  both.every((b) => b.value?.ok && b.value.waveId === q4.value?.waveId) &&
  both.filter((b) => b.value?.replayed).length === 1 && q4Links.length === 5, both.map((b) => brief(b.value)).join(" | "));
const { count: wavesByReq } = await admin.from("waves").select("id", { count: "exact", head: true }).in("create_request_id", [reqQ3, reqQ4]);
const { count: invitesQ3 } = await admin.from("wave_invites").select("token", { count: "exact", head: true }).eq("wave_id", q3.value?.waveId);
const { count: invitesQ4 } = await admin.from("wave_invites").select("token", { count: "exact", head: true }).eq("wave_id", q4.value?.waveId);
step("A4", "banco", "duas ondas no total, sem convites duplicados", wavesByReq === 2 && invitesQ3 === 6 && invitesQ4 === 5, `ondas ${wavesByReq}, convites ${invitesQ3}/${invitesQ4}`);
const dlt = await call("wave-admin", "adminCreateWave", { accessToken: rhD.accessToken, requestId: randomUUID(), instrument: "VIA_T", inviteCount: 5, label: "Q4-delta" });
const dLinks: string[] = dlt.value?.inviteLinks ?? [];
step("A5", "RH Delta", "outra organização abre a própria onda VIA-T", dlt.value?.ok === true && dLinks.length === 5, brief(dlt.value));

const tokenOf = (link: string) => link.slice(link.lastIndexOf("/convite/") + "/convite/".length);
const answersFor = (instrumentKey: string, seed: number) => {
  const s = getWaveSurvey("enterprise", instrumentKey)!;
  const values = s.scale.options.map((o: { value: number }) => o.value);
  return { surveyId: s.id as string, answers: s.items.map((it: { id: string }, i: number) => ({ itemId: it.id, value: values[(i + seed) % values.length]! })) };
};
const submit = (waveId: string, token: string, key: string, seed: number) => {
  const { surveyId, answers } = answersFor(key, seed);
  return call("survey", "submitSurveyResponses", { submissionId: randomUUID(), packId: "enterprise", waveId, surveyId, inviteToken: token, answers });
};
const Q3KEY = "PERMA+V / IVO";
const Q4KEY = "VIA-T";

// ── B · Resposta pelo navegador (1 resposta Q3) e estados do convite ─────────────────────────────
// Expira um convite VIA-T no banco descartável (como o prazo terminaria); usado no navegador e na API.
await admin.from("wave_invites").update({ expires_at: new Date(Date.now() - 3600_000).toISOString() }).eq("token", tokenOf(q4Links[4]!));
const { connectPage, navigate, spawnEdge, viewport, waitFor } = await import(join(repo, "scripts", "ivo-cdp.ts"));
const PORT = 9336;
const profile = mkdtempSync(join(tmpdir(), "vitalos-q3q4-"));
const edge = spawnEdge(PORT, profile);
let cdp: any;
const text = async () => ((await cdp.eval("document.body ? document.body.innerText : ''")) as string).replace(/\s+/g, " ");
const openInvite = async (token: string) => {
  await navigate(cdp, `${origin}/convite/${token}`);
  await waitFor(cdp, "!!document.body && !/Verificando/i.test(document.body.innerText) && (document.querySelectorAll('fieldset').length > 0 || /Link indisponível/.test(document.body.innerText))", "tela do convite", 90000);
  await Bun.sleep(500);
};
try {
  cdp = await connectPage(PORT);
  await viewport(cdp, 390, 800, true);
  await openInvite(tokenOf(q3Links[0]!));
  await waitFor(cdp, "document.querySelectorAll('fieldset').length > 0", "itens Q3", 90000);
  const items = (await cdp.eval("document.querySelectorAll('fieldset').length")) as number;
  step("B1", "colaborador (navegador, 390px)", "o link do app abre o PERMA+V com 15 itens e sem rolagem horizontal",
    items === 15 && !(await cdp.eval("document.documentElement.scrollWidth > window.innerWidth + 1")), `${items} itens`);
  await waitFor(cdp, "Object.keys(document.querySelector('fieldset input[type=radio]') || {}).some(k => k.startsWith('__react'))", "hidratação", 90000);
  await cdp.eval("document.querySelectorAll('fieldset').forEach(f => { const r = f.querySelectorAll('input[type=radio]'); r[Math.min(3, r.length - 1)].click(); })");
  await Bun.sleep(400);
  await cdp.eval("[...document.querySelectorAll('button')].find(b => /Enviar respostas/.test(b.textContent)).click()");
  await waitFor(cdp, "document.querySelectorAll('fieldset').length === 0", "confirmação do envio", 60000);
  const thanks = await text();
  step("B2", "colaborador (navegador)", "envio confirmado sem expor contagens, nomes ou e-mails",
    !/integ\.test|Gama|Delta|\bn\s*=\s*\d/i.test(thanks), thanks.slice(0, 90));
  await openInvite(tokenOf(q3Links[0]!));
  step("B3", "colaborador (navegador)", "reabrir o link usado mostra o aviso e nenhum questionário",
    /já foi utilizado/i.test(await text()) && (await cdp.eval("document.querySelectorAll('fieldset').length")) === 0);
  await openInvite(tokenOf(q4Links[4]!));
  step("B4", "colaborador (navegador)", "convite VIA-T expirado mostra o prazo encerrado e nenhum questionário",
    /prazo deste convite terminou/i.test(await text()) && (await cdp.eval("document.querySelectorAll('fieldset').length")) === 0);
} catch (e) {
  step("B", "navegador", "jornada do colaborador", false, (e as Error).message.slice(0, 160));
} finally {
  try { cdp?.close(); } catch { /* ignora */ }
  edge.kill();
  await Bun.sleep(500);
  try { rmSync(profile, { recursive: true, force: true }); } catch { /* perfil em uso */ }
}

// ── C · Captura pela API (mesma server function da tela) ─────────────────────────────────────────
const q3Wave = q3.value?.waveId as string;
const q4Wave = q4.value?.waveId as string;
const q3Rest = await Promise.all(q3Links.slice(1, 5).map((l, i) => submit(q3Wave, tokenOf(l), Q3KEY, i + 1)));
step("C1", "4 colaboradores", "mais 4 respostas PERMA+V gravadas (5 no total)", q3Rest.every((r) => r.value?.accepted === true), q3Rest.map((r) => brief(r.value)).join(" | "));
const reuse = await submit(q3Wave, tokenOf(q3Links[1]!), Q3KEY, 2);
step("C2", "colaborador", "segunda tentativa com o mesmo convite é recusada", reuse.value?.accepted === false && reuse.value.reason === "already_used", brief(reuse.value));
const q4Two = await Promise.all(q4Links.slice(0, 2).map((l, i) => submit(q4Wave, tokenOf(l), Q4KEY, i)));
step("C3", "2 colaboradores", "duas respostas VIA-T gravadas", q4Two.every((r) => r.value?.accepted === true), q4Two.map((r) => brief(r.value)).join(" | "));
const expired = await submit(q4Wave, tokenOf(q4Links[4]!), Q4KEY, 0);
step("C4", "colaborador", "envio com convite expirado é recusado", expired.value?.accepted === false && expired.value.reason === "expired_token", brief(expired.value));
const cross = await submit(q4Wave, tokenOf(dLinks[0]!), Q4KEY, 0);
step("C5", "colaborador Delta", "convite de outra organização não grava na onda da Gama", cross.value?.accepted !== true, brief(cross.value));
const wrongInstrument = await submit(q3Wave, tokenOf(q3Links[5]!), Q4KEY, 0);
step("C6", "colaborador", "questionário de outro instrumento não grava na onda PERMA+V", wrongInstrument.value?.accepted !== true, brief(wrongInstrument.value));
const counts = async (w: string) => (await admin.rpc("count_wave_responses", { p_wave_id: w })).data as number;
step("C7", "banco", "gravação exata por onda (uma resposta por convite aceito)", (await counts(q3Wave)) === 5 && (await counts(q4Wave)) === 2,
  `Q3 ${await counts(q3Wave)}, Q4 ${await counts(q4Wave)}`);
const direct = await rhG.client.from("wave_responses").select("*").eq("wave_id", q3Wave);
step("C8", "RH Gama (sessão)", "a gestão não lê respostas individuais diretamente", !direct.data?.length, direct.error ? "recusado" : `${direct.data?.length ?? 0} linhas`);

// ── D · Encerramento, publicação e supressão ────────────────────────────────────────────────────
const crossClose = await call("wave-admin", "adminCloseWave", { accessToken: rhD.accessToken, waveId: q3Wave });
step("D1", "RH Delta", "não encerra onda de outra organização", crossClose.value?.closed !== true, brief(crossClose.value));
const closeQ3 = await call("wave-admin", "adminCloseWave", { accessToken: rhG.accessToken, waveId: q3Wave });
step("D2", "RH Gama", "encerra PERMA+V com 5 respostas e publica a leitura agregada", closeQ3.value?.closed === true && closeQ3.value.capsulePublished === true, brief(closeQ3.value));
const closeQ4 = await call("wave-admin", "adminCloseWave", { accessToken: rhG.accessToken, waveId: q4Wave });
step("D3", "RH Gama", "encerra VIA-T com 2 respostas sem publicar (abaixo do limiar)",
  closeQ4.value?.closed === true && closeQ4.value.capsulePublished === false, brief(closeQ4.value));
const late = await submit(q4Wave, tokenOf(q4Links[2]!), Q4KEY, 1);
step("D4", "colaborador", "onda encerrada não aceita resposta", late.value?.accepted === false && late.value.reason === "wave_not_open", brief(late.value));
const caps = async (w: string) => (await admin.from("wave_capsules").select("id", { count: "exact", head: true }).eq("wave_id", w)).count ?? 0;
step("D5", "banco", "cápsula só para a onda acima do limiar", (await caps(q3Wave)) >= 1 && (await caps(q4Wave)) === 0, `Q3 ${await caps(q3Wave)}, Q4 ${await caps(q4Wave)}`);
const listD = await rhD.client.from("wave_capsules").select("id").in("wave_id", [q3Wave, q4Wave]);
step("D6", "RH Delta (sessão)", "não vê cápsulas da Gama", !listD.data?.length, `${listD.data?.length ?? 0} linhas`);

console.log(failures ? `\nQ3/Q4: ${failures} falha(s).` : "\nQ3/Q4: todas as verificações passaram.");
process.exit(failures ? 1 : 0);

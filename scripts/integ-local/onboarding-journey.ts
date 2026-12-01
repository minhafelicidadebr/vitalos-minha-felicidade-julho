// 0.1 · roteiro único: organização limpa → primeiro admin → aceite → módulo Q1 → /rh (leitura institucional)
// → preparação Q1 salva → retomada em novo login → segunda organização sem leitura cruzada.
// SÓ pilha descartável vitalos-q1q2-integ (loopback, dados sintéticos); recusa qualquer outro alvo.
// Pré-requisitos: pilha no ar, cadeia aplicada, `app.ts` em 8094. Não precisa de outras jornadas antes.
// Imprime PASS/FAIL por linha e os requestId usados nas gravações (para anexar à evidência).
// Uso: bun --no-env-file scripts/integ-local/onboarding-journey.ts
import { readFileSync } from "node:fs";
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
  PLATFORM_ADMIN_EMAILS: "platform@integ.test", VITE_FIBT_PILOT_ENABLED: "true", VITALOS_LOCAL_FIXTURE_CAPABILITIES: "ACTION_PLAN",
});
process.chdir(repo);
const { createClient } = await import(Bun.resolveSync("@supabase/supabase-js", repo));
const { toJSONAsync, fromCrossJSON } = await import(Bun.resolveSync("seroval", repo));
const origin = "http://localhost:8094";
const PASSWORD = "Synthetic-local-only-2026!";
const RUN = Date.now().toString(36);
const CYCLE = "2027-T1";
let failures = 0;
const step = (id: string, papel: string, acao: string, ok: boolean, obs = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} ${id} · ${papel} · ${acao}${obs ? " · " + obs : ""}`);
  if (!ok) failures++;
};

const mods = new Map<string, string>();
async function call(file: string, name: string, data: unknown): Promise<any> {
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
  return value;
}
const admin = createClient(API, keys.SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
async function person(email: string) {
  const { error } = await admin.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true });
  if (error && !/already|registered/i.test(error.message)) throw new Error("criação sintética falhou");
}
async function login(email: string) {
  const c = createClient(API, keys.ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await c.auth.signInWithPassword({ email, password: PASSWORD });
  if (error || !data.session) throw new Error("login sintético falhou: " + email.split("@")[0]);
  return { accessToken: data.session.access_token, userId: data.user!.id as string };
}

await person("platform@integ.test");
const platform = await login("platform@integ.test");
const { issueFirstAdmin, acceptFirstAdmin } = await import(join(repo, "src/lib/identity/first-admin.server.ts"));

// Duas organizações limpas: Zeta (a que percorre o roteiro) e Eta (prova de isolamento).
const orgs: Record<string, { id: string; rh: string }> = {};
for (const name of ["zeta", "eta"]) {
  const slug = `onb-${name}-${RUN}`;
  const created = await admin.from("organizations").insert({ name: `Empresa Fictícia ${name}`, slug, pack_id: "enterprise", plan: "pilot" }).select("id").single();
  const rhEmail = `rh.${name}.${RUN}@integ.test`;
  await person(rhEmail);
  orgs[name] = { id: created.data.id as string, rh: rhEmail };
}
step("O1", "plataforma", "duas organizações limpas criadas (sem perfis, sem módulos)", !!orgs.zeta.id && !!orgs.eta.id && orgs.zeta.id !== orgs.eta.id);
const before = await admin.from("profiles").select("id", { count: "exact", head: true }).in("org_id", [orgs.zeta.id, orgs.eta.id]);
step("O2", "plataforma", "nenhuma pessoa vinculada antes do convite", (before.count ?? 0) === 0);

// Primeiro admin: emissão pela plataforma e aceite pelo próprio convidado.
const sessions: Record<string, { accessToken: string; userId: string }> = {};
for (const name of ["zeta", "eta"]) {
  const rh = await login(orgs[name].rh);
  sessions[name] = rh;
  const inv = { accessToken: platform.accessToken, organizationId: orgs[name].id, email: orgs[name].rh, requestId: randomUUID(), token: randomBytes(32).toString("hex") };
  const issued = await issueFirstAdmin(inv);
  const accepted = issued.ok ? await acceptFirstAdmin({ accessToken: rh.accessToken, token: inv.token }, true) : { ok: false };
  const prof = (await admin.from("profiles").select("org_id,role").eq("id", rh.userId).maybeSingle()).data;
  step("A1", name === "zeta" ? "RH Zeta" : "RH Eta", "primeiro admin: emissão pela plataforma e aceite", issued.ok && accepted.ok && prof?.org_id === orgs[name].id && prof?.role === "RH_ADMIN", `requestId emissão ${inv.requestId}`);
  const again = await acceptFirstAdmin({ accessToken: rh.accessToken, token: inv.token }, true);
  step("A2", name === "zeta" ? "RH Zeta" : "RH Eta", "aceitar o mesmo convite de novo não duplica", !again.ok || (await admin.from("profiles").select("id", { count: "exact", head: true }).eq("org_id", orgs[name].id)).count === 1);
}

// Módulo Q1: habilitado só para Zeta, pela plataforma.
const mod = await call("module-access", "changeModuleFn", { accessToken: platform.accessToken, organizationId: orgs.zeta.id, module: "Q1", enabled: true, expectedRevision: 0, requestId: randomUUID() });
step("M1", "plataforma", "Q1 habilitado só na Zeta", mod?.ok !== false && !mod?.error, JSON.stringify({ ok: mod?.ok, reason: mod?.reason }));
const zetaMods = await call("module-access", "institutionalModulesFn", { accessToken: sessions.zeta.accessToken });
const etaMods = await call("module-access", "institutionalModulesFn", { accessToken: sessions.eta.accessToken });
const q1 = (m: any) => JSON.stringify(m ?? {}).includes('"Q1"') && JSON.stringify(m).includes("true");
step("M2", "RH Zeta × RH Eta", "RH vê o módulo da própria organização; a outra não herda", q1(zetaMods) && !JSON.stringify(etaMods ?? {}).match(/"enabled":true/), `zeta=${q1(zetaMods)}`);

// Preparação Q1 na Zeta, com retomada em novo login.
const read = (who: { accessToken: string }, c = CYCLE) => call("q1-preparation", "readQ1Preparation", { accessToken: who.accessToken, cycle: c });
let v = await read(sessions.zeta);
step("P1", "RH Zeta", "abre a preparação do ciclo (estado vazio)", v?.ok === true && v.view.revision === 0 && v.view.state.controls.length === 0, `ciclo ${CYCLE}`);
const rid1 = randomUUID();
const n = await call("q1-preparation", "saveQ1Preparation", { accessToken: sessions.zeta.accessToken, cycle: CYCLE, expectedScope: v.view.scope, base: 0, requestId: rid1, command: { kind: "notice", template: "Q1-PRE-1", contact: "Plantão do RH", returnChannel: "Mural da intranet" } });
step("P2", "RH Zeta", "salva o comunicado revisado", n?.ok === true, `requestId ${rid1}`);
v = await read(sessions.zeta);
const rid2 = randomUUID();
const d = await call("q1-preparation", "saveQ1Preparation", { accessToken: sessions.zeta.accessToken, cycle: CYCLE, expectedScope: v.view.scope, base: v.view.revision, requestId: rid2, command: { kind: "declare", choice: { kind: "catalog", key: "meetings" }, scope: "Equipe de Experiência do Usuário" } });
step("P3", "RH Zeta", "declara um controle", d?.ok === true, `requestId ${rid2}`);
const replay = await call("q1-preparation", "saveQ1Preparation", { accessToken: sessions.zeta.accessToken, cycle: CYCLE, expectedScope: v.view.scope, base: v.view.revision, requestId: rid2, command: { kind: "declare", choice: { kind: "catalog", key: "meetings" }, scope: "Equipe de Experiência do Usuário" } });
const afterReplay = await read(sessions.zeta);
step("P4", "RH Zeta", "repetir o mesmo requestId não duplica o controle", afterReplay.view.state.controls.length === 1, `controles ${afterReplay.view.state.controls.length} (replay ok=${replay?.ok})`);

const resumed = await login(orgs.zeta.rh);
const back = await read(resumed);
step("P5", "RH Zeta (novo login)", "retomada: comunicado e controle persistem na mesma revisão", back?.ok === true && !!back.view.state.notice && back.view.state.controls.length === 1 && back.view.revision === afterReplay.view.revision, `revisão ${back?.view?.revision}`);

// Isolamento: a Eta não lê nem grava na Zeta.
const etaBlocked = await read(sessions.eta);
step("X0", "RH Eta", "sem o módulo Q1 habilitado, a preparação é recusada", etaBlocked?.ok !== true, etaBlocked?.reason ?? "recusada");
const modEta = await call("module-access", "changeModuleFn", { accessToken: platform.accessToken, organizationId: orgs.eta.id, module: "Q1", enabled: true, expectedRevision: 0, requestId: randomUUID() });
const etaView = await read(sessions.eta);
step("X1", "RH Eta (Q1 habilitado)", "enxerga só a própria preparação (vazia), sem dado da Zeta", modEta?.ok !== false && etaView?.ok === true && etaView.view.scope === orgs.eta.id && etaView.view.state.controls.length === 0 && !etaView.view.state.notice, `escopo próprio ${etaView?.view?.scope === orgs.eta.id}`);
const cross = await call("q1-preparation", "saveQ1Preparation", { accessToken: sessions.eta.accessToken, cycle: CYCLE, expectedScope: orgs.zeta.id, base: 0, requestId: randomUUID(), command: { kind: "declare", choice: { kind: "catalog", key: "meetings" }, scope: "Tentativa cruzada" } });
const zetaAfter = await read(sessions.zeta);
step("X2", "RH Eta", "gravar informando o escopo da Zeta é recusado e a Zeta não muda", cross?.ok !== true && zetaAfter.view.revision === back.view.revision, `${cross?.reason ?? "recusado"}`);
const sem = await call("q1-preparation", "readQ1Preparation", { accessToken: "token-invalido-0000", cycle: CYCLE });
step("X3", "sem sessão válida", "leitura recusada", sem?.ok !== true);
const independent = await admin.from("profiles").select("org_id", { count: "exact", head: true }).eq("org_id", orgs.eta.id);
step("X4", "leitura independente (service_role)", "cada organização tem só o próprio RH", independent.count === 1, `eta ${independent.count} perfil`);

console.log(failures ? `\nRoteiro 0.1: ${failures} falha(s).` : "\nRoteiro 0.1: todas as verificações passaram.");
process.exit(failures ? 1 : 0);

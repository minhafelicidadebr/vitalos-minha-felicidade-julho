// 0.2 · revogar e reenviar convite de integrante, ponta a ponta pelo caminho das telas
// (server functions + migration 20261128120000) na pilha descartável vitalos-q1q2-integ.
// Pré-requisitos: pilha no ar, cadeia aplicada, `app.ts` em 8094 e `mo2-journey.ts` já executada.
// Só dados sintéticos em loopback. Imprime PASS/FAIL por linha.
// Uso: bun --no-env-file scripts/integ-local/invite-revoke-journey.ts
import { readFileSync } from "node:fs";
import { join } from "node:path";

const here = import.meta.dir;
const repo = join(here, "..", "..");
const g = Bun.spawnSync(["sh", join(here, "guard.sh")]);
if (g.exitCode !== 0) throw new Error(g.stdout.toString());
const keys = Object.fromEntries(
  readFileSync(join(here, ".env.integ"), "utf8").trim().split(/\r?\n/).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);
const API = "http://127.0.0.1:57921";
process.chdir(repo);
const { createClient } = await import(Bun.resolveSync("@supabase/supabase-js", repo));
const { toJSONAsync, fromCrossJSON } = await import(Bun.resolveSync("seroval", repo));
const origin = "http://localhost:8094";
const PASSWORD = "Synthetic-local-only-2026!";
const RUN = Date.now().toString(36);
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
async function login(email: string) {
  const c = createClient(API, keys.ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await c.auth.signInWithPassword({ email, password: PASSWORD });
  if (error || !data.session) throw new Error("login sintético falhou: " + email.split("@")[0]);
  return { accessToken: data.session.access_token, userId: data.user!.id as string };
}
async function person(email: string) {
  const { error } = await admin.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true });
  if (error && !/already|registered/i.test(error.message)) throw new Error("criação sintética falhou");
  return login(email);
}
const row = async (token: string) =>
  (await admin.from("member_invites").select("token,org_id,email,role,used_at,revoked_at,revoked_by").eq("token", token).maybeSingle()).data;
const pendingAdminInvites = async (orgId: string) =>
  (await admin.from("member_invites").select("token", { count: "exact", head: true }).eq("org_id", orgId).eq("role", "RH_ADMIN").is("used_at", null).is("revoked_at", null)).count ?? 0;

const rhA = await login("rh.alfa@integ.test");
const rhB = await login("rh.beta@integ.test");
const colabA = await login("colab.alfa@integ.test");
const orgA = (await admin.from("organizations").select("id").eq("slug", "mo2-alfa").single()).data.id as string;
const newcomerEmail = `novo.${RUN}@integ.test`;
const newcomer = await person(newcomerEmail);

// 1 · criar → revogar → aceite recusado
const inv = await call("member-invite", "createMemberInviteLink", { accessToken: rhA.accessToken, email: newcomerEmail, role: "COLABORADOR" });
step("V1", "RH Alfa", "cria convite de colaborador", inv?.ok === true && !!inv.token);
const rev = await call("member-invite", "revokeMemberInviteLink", { accessToken: rhA.accessToken, token: inv.token });
const afterRev = await row(inv.token);
step("V2", "RH Alfa", "cancela o convite", rev?.ok === true && !!afterRev?.revoked_at && afterRev?.revoked_by === rhA.userId, `revoked_by é o RH: ${afterRev?.revoked_by === rhA.userId}`);
const accRevoked = await call("member-invite", "submitMemberInviteAcceptance", { accessToken: newcomer.accessToken, token: inv.token });
const prof0 = (await admin.from("profiles").select("id").eq("id", newcomer.userId)).data ?? [];
step("V3", "convidado", "convite cancelado não aceita e nenhum perfil nasce", accRevoked?.ok === false && /cancelado/i.test(accRevoked.error ?? "") && prof0.length === 0, accRevoked?.error);

// 2 · reenviar: anterior inválido, novo aceita
const re = await call("member-invite", "reissueMemberInviteLink", { accessToken: rhA.accessToken, token: inv.token });
step("V4", "RH Alfa", "reenvia (novo link, mesmo e-mail e papel)", re?.ok === true && re.token !== inv.token && re.email === newcomerEmail && re.role === "COLABORADOR");
const accOld = await call("member-invite", "submitMemberInviteAcceptance", { accessToken: newcomer.accessToken, token: inv.token });
step("V5", "convidado", "link anterior continua inválido", accOld?.ok === false, accOld?.error);
const accNew = await call("member-invite", "submitMemberInviteAcceptance", { accessToken: newcomer.accessToken, token: re.token });
const prof1 = (await admin.from("profiles").select("org_id,role").eq("id", newcomer.userId).single()).data;
step("V6", "convidado", "novo link aceita e vincula à organização correta", accNew?.ok === true && prof1?.org_id === orgA && prof1?.role === "COLABORADOR");
const revUsed = await call("member-invite", "revokeMemberInviteLink", { accessToken: rhA.accessToken, token: re.token });
step("V7", "RH Alfa", "convite já aceito não pode ser cancelado", revUsed?.ok === false, revUsed?.error);

// 3 · isolamento entre organizações e papéis
const other = await call("member-invite", "createMemberInviteLink", { accessToken: rhA.accessToken, email: `outro.${RUN}@integ.test`, role: "COLABORADOR" });
const revCross = await call("member-invite", "revokeMemberInviteLink", { accessToken: rhB.accessToken, token: other.token });
const reCross = await call("member-invite", "reissueMemberInviteLink", { accessToken: rhB.accessToken, token: other.token });
const stillActive = await row(other.token);
step("X1", "RH Beta", "não cancela nem reenvia convite da Alfa", revCross?.ok === false && reCross?.ok === false && stillActive?.revoked_at === null, `${revCross?.error} | ${reCross?.error}`);
const revColab = await call("member-invite", "revokeMemberInviteLink", { accessToken: colabA.accessToken, token: other.token });
const reColab = await call("member-invite", "reissueMemberInviteLink", { accessToken: colabA.accessToken, token: other.token });
step("X2", "colaborador Alfa", "não cancela nem reenvia convite (só administrador)", revColab?.ok === false && reColab?.ok === false && (await row(other.token))?.revoked_at === null);
const revNone = await call("member-invite", "revokeMemberInviteLink", { accessToken: "token-invalido-0000", token: other.token });
step("X3", "sem sessão válida", "recusado", revNone?.ok === false);

// 4 · assento administrativo: reenviar mantém um assento; cancelar libera
const originalPlan = (await admin.from("organizations").select("plan").eq("id", orgA).single()).data.plan as string;
await admin.from("organizations").update({ plan: "enterprise" }).eq("id", orgA);
const before = await pendingAdminInvites(orgA);
const adm = await call("member-invite", "createMemberInviteLink", { accessToken: rhA.accessToken, email: `adm.${RUN}@integ.test`, role: "RH_ADMIN" });
if (adm?.ok !== true) step("S0", "RH Alfa", "convite administrativo criado para o teste de assento", false, adm?.error);
else {
  const afterCreate = await pendingAdminInvites(orgA);
  const reAdm = await call("member-invite", "reissueMemberInviteLink", { accessToken: rhA.accessToken, token: adm.token });
  const afterReissue = await pendingAdminInvites(orgA);
  step("S1", "RH Alfa", "reenviar convite administrativo mantém um único assento reservado", reAdm?.ok === true && afterCreate === before + 1 && afterReissue === afterCreate, `${before} → ${afterCreate} → ${afterReissue}`);
  const revAdm = await call("member-invite", "revokeMemberInviteLink", { accessToken: rhA.accessToken, token: reAdm.token });
  step("S2", "RH Alfa", "cancelar libera o assento", revAdm?.ok === true && (await pendingAdminInvites(orgA)) === before);
}
// Restaura o plano: a jornada não deixa a organização em estado diferente do encontrado.
await admin.from("organizations").update({ plan: originalPlan }).eq("id", orgA);

console.log(failures ? `\nConvites: ${failures} falha(s).` : "\nConvites: todas as verificações passaram.");
process.exit(failures ? 1 : 0);

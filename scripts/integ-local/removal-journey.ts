// Remoção de uma organização de teste · prova LOCAL de que a exclusão não deixa resíduos (pilha descartável, loopback).
// Pergunta que responde: ao excluir uma organização de teste (e suas contas), sobra algum registro dela em qualquer tabela?
// Método: descobre no catálogo todas as tabelas que referenciam a organização (coluna org_id) ou suas ondas (wave_id),
// conta antes, exclui pelo caminho que o runbook propõe (organização + contas) e conta depois. Alfa deve ficar intacta.
// Só altera a pilha descartável; nada aqui toca ambiente remoto. Pré-requisito: `mo2-journey` já executada.
// Uso: bun --no-env-file scripts/integ-local/removal-journey.ts
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { randomBytes, randomUUID } from "node:crypto";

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
process.chdir(repo);
const { createClient } = await import(Bun.resolveSync("@supabase/supabase-js", repo));
const admin = createClient(API, keys.SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

let failures = 0;
const check = (id: string, label: string, ok: boolean, detail = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"} ${id} · ${label}${detail ? ` · ${detail}` : ""}`);
};

function sql(text: string): { ok: boolean; out: string } {
  const r = Bun.spawnSync(
    ["docker", "exec", "-i", "vitalos-q1q2-integ-db", "psql", "-U", "postgres", "-d", "postgres", "-X", "-tA", "-F", "|", "-v", "ON_ERROR_STOP=1"],
    { stdin: new TextEncoder().encode(text) },
  );
  return { ok: r.exitCode === 0, out: (r.stdout.toString() + r.stderr.toString()).trim() };
}
const q = (text: string) => {
  const r = sql(text);
  if (!r.ok) throw new Error("SQL falhou: " + r.out.slice(0, 200));
  return r.out.split(/\r?\n/).filter(Boolean);
};

const UUID = /^[0-9a-f-]{36}$/;
const beta = (q("select id from organizations where slug = 'mo2-beta';")[0] ?? "").trim();
const alfa = (q("select id from organizations where slug = 'mo2-alfa';")[0] ?? "").trim();
if (!UUID.test(beta) || !UUID.test(alfa)) throw new Error("organizações Alfa e Beta ausentes: execute mo2-journey antes");

// Descoberta no catálogo: tabelas públicas com org_id e com wave_id.
const orgTables = q("select table_name from information_schema.columns where table_schema='public' and column_name='org_id' order by 1;");
const waveTables = q("select table_name from information_schema.columns where table_schema='public' and column_name='wave_id' order by 1;");
check("R0", "catálogo: tabelas que carregam org_id e wave_id foram descobertas", orgTables.length > 0 && waveTables.length > 0, `${orgTables.length} com org_id, ${waveTables.length} com wave_id`);

const waveIdsOf = (org: string) => q(`select id from waves where org_id = '${org}';`);
function counts(org: string, waves: string[]) {
  const out: Record<string, number> = {};
  for (const t of orgTables) out[`${t}.org_id`] = Number(q(`select count(*) from public."${t}" where org_id = '${org}';`)[0]);
  if (waves.length) {
    const list = waves.map((w) => `'${w}'`).join(",");
    for (const t of waveTables) out[`${t}.wave_id`] = Number(q(`select count(*) from public."${t}" where wave_id in (${list});`)[0]);
  }
  return out;
}
const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);

const betaWaves = waveIdsOf(beta);
const alfaWaves = waveIdsOf(alfa);
const betaBefore = counts(beta, betaWaves);
const alfaBefore = counts(alfa, alfaWaves);
const betaUsers = q(`select id from profiles where org_id = '${beta}';`);
const betaEmails: string[] = [];
for (const id of betaUsers) {
  const u = await admin.auth.admin.getUserById(id);
  if (u.data?.user?.email) betaEmails.push(u.data.user.email);
}
const nonEmpty = Object.entries(betaBefore).filter(([, n]) => n > 0).map(([k, n]) => `${k}=${n}`);
check("R1", "Beta tinha dados de teste em várias tabelas antes da remoção", sum(betaBefore) > 0 && nonEmpty.length >= 3, nonEmpty.join(", ").slice(0, 220));

// Regras de exclusão das chaves estrangeiras que apontam para a organização (informativo e verificável).
const rules = q(`select conrelid::regclass::text || ':' || confdeltype::text from pg_constraint where contype = 'f' and confrelid = 'public.organizations'::regclass order by 1;`);
const blocking = rules.filter((r) => /:(a|r)$/.test(r));
console.log(`INFO R2 · chaves para organizations: ${rules.length}; sem cascata (no action/restrict): ${blocking.length}${blocking.length ? " → " + blocking.join(", ") : ""}`);

// 1) A exclusão direta da organização é recusada pelo banco: nada é apagado pela metade.
const direct = sql(`delete from organizations where id = '${beta}';`);
const stillAfterDirect = q(`select count(*) from organizations where id = '${beta}';`)[0] === "1";
check("R3", "a exclusão direta da organização é recusada por chaves sem cascata e não apaga nada", !direct.ok && /foreign key/i.test(direct.out) && stillAfterDirect, direct.out.replace(/\s+/g," ").slice(0, 150));

// 2) Ordem de remoção derivada do catálogo: cada tabela só é apagada depois das que dependem dela.
const fkChildren = (table: string) =>
  q(`select c.conrelid::regclass::text, a.attname, pa.attname, array_length(c.conkey, 1) from pg_constraint c join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1] join pg_attribute pa on pa.attrelid = c.confrelid and pa.attnum = c.confkey[1] where c.contype = 'f' and c.confrelid = '${table}'::regclass and c.confdeltype in ('a', 'r');`).map((l) => {
    const [child, col, parentCol, n] = l.split("|");
    return { child, col, parentCol, n: Number(n) };
  });
const plan: string[] = [];
const order: string[] = [];
let multiColumn = 0;
const seen = new Set<string>();
function purge(table: string, where: string, depth = 0) {
  const key = `${table}|${where}`;
  if (seen.has(key) || depth > 8) return;
  seen.add(key);
  for (const f of fkChildren(table)) {
    if (f.n !== 1) { multiColumn++; continue; }
    purge(f.child, `${f.col} in (select ${f.parentCol} from ${table} where ${where})`, depth + 1);
  }
  plan.push(`delete from ${table} where ${where};`);
  if (!order.includes(table)) order.push(table);
}
purge("organizations", `id = '${beta}'`);
console.log(`INFO R3b · ordem de remoção derivada do catálogo (${order.length} tabelas): ${order.join(" → ")}`);
console.log(`INFO R3c · chaves de várias colunas ignoradas na derivação: ${multiColumn} (cobertas pelos caminhos de coluna única; a aceitação da transação em R3f prova que nenhuma chave ficou violada)`);
// Tabelas com org_id/wave_id SEM chave estrangeira para a organização (ex.: registro operacional): entram numa varredura explícita.
const sweepTables = [...new Set([...orgTables, ...waveTables])].filter((t) => !order.includes(t));
const waveList = betaWaves.map((w) => `'${w}'`).join(",");
for (const t of sweepTables) {
  const conds: string[] = [];
  if (orgTables.includes(t)) conds.push(`org_id = '${beta}'`);
  if (waveTables.includes(t) && betaWaves.length) conds.push(`wave_id in (${waveList})`);
  if (conds.length) plan.push(`delete from public."${t}" where ${conds.join(" or ")};`);
}
console.log(`INFO R3h · tabelas sem chave estrangeira varridas explicitamente: ${sweepTables.join(", ") || "nenhuma"}`);

// 2a) Sem privilégio: o trigger de imutabilidade do convite do primeiro administrador (auditoria) recusa e a transação desfaz tudo.
const plain = sql(`begin; ${plan.join(" ")} commit;`);
const orgStill = q(`select count(*) from organizations where id = '${beta}';`)[0] === "1";
const afterPlain = counts(beta, betaWaves);
check("R3d", "a remoção na ordem derivada, sem privilégio, é recusada pela guarda de imutabilidade e nada fica pela metade", !plain.ok && /first_admin_immutable/.test(plain.out) && orgStill && JSON.stringify(afterPlain) === JSON.stringify(betaBefore), plain.out.replace(/\s+/g," ").slice(0, 120));
// 2b) Procedimento privilegiado (somente com autorização): suspender os gatilhos de usuário só nas tabelas da ordem, dentro da mesma
// transação, e reativá-los antes do commit. As chaves estrangeiras (gatilhos internos) continuam valendo.
const quote = (t: string) => t;
const priv = sql(`begin; ${order.map((t) => `alter table ${quote(t)} disable trigger user;`).join(" ")} ${plan.join(" ")} ${order.map((t) => `alter table ${quote(t)} enable trigger user;`).join(" ")} commit;`);
check("R3f", "com o procedimento privilegiado, em uma transação, o banco aceita a remoção completa", priv.ok, priv.ok ? "" : priv.out.replace(/\s+/g," ").slice(0, 330));
const trgLeft = q(`select count(*) from pg_trigger t join pg_class c on c.oid = t.tgrelid where not t.tgisinternal and t.tgenabled = 'D' and c.relname = any ('{${order.map((o) => o.split(".").pop()).join(",")}}'::text[]);`)[0];
check("R3g", "nenhum gatilho de usuário ficou desativado depois do procedimento", trgLeft === "0", `desativados: ${trgLeft}`);

// 3) Contas de login: só depois de os perfis saírem.
const userErrors: string[] = [];
for (const id of betaUsers) {
  const r = await admin.auth.admin.deleteUser(id);
  if (r.error) userErrors.push(r.error.message.slice(0, 80));
}
console.log(`INFO R3e · contas de login removidas pelo serviço de autenticação: ${betaUsers.length - userErrors.length}/${betaUsers.length}${userErrors.length ? " · erros: " + userErrors.join(" | ") : ""}`);

const betaAfter = counts(beta, betaWaves);
const residual = Object.entries(betaAfter).filter(([, n]) => n > 0).map(([k, n]) => `${k}=${n}`);
check("R4", "nenhuma tabela mantém linha da Beta (por org_id ou pelas ondas dela)", residual.length === 0, residual.join(", "));
const stillThere = q(`select count(*) from organizations where id = '${beta}';`)[0] === "1";
check("R5", "a organização Beta deixou de existir", !stillThere);
const profilesLeft = Number(q(`select count(*) from profiles where org_id = '${beta}';`)[0]);
check("R6", "nenhum perfil da Beta restou", profilesLeft === 0);
let authLeft = 0;
for (const id of betaUsers) if ((await admin.auth.admin.getUserById(id)).data?.user) authLeft++;
check("R7", "nenhuma conta de login da Beta restou no serviço de autenticação", authLeft === 0, `contas removidas: ${betaUsers.length}; e-mails: ${betaEmails.length}`);

const alfaAfter = counts(alfa, alfaWaves);
check("R8", "a Alfa permaneceu intacta (mesmas contagens antes e depois)", JSON.stringify(alfaBefore) === JSON.stringify(alfaAfter), `${sum(alfaAfter)} registros`);

// ── Aposentadoria: a organização de teste (Gama, que aceitou um primeiro convite) fica; tudo o que é removível sai ──
const gama = (q("select id from organizations where slug like 'gama-%' order by created_at desc limit 1;")[0] ?? "").trim();
if (!UUID.test(gama)) throw new Error("organização Gama ausente: execute first-rh antes");
const gamaWaves = waveIdsOf(gama);
const gamaUsers = q(`select id from profiles where org_id = '${gama}';`);
const gamaBefore = counts(gama, gamaWaves);
const alfaBefore2 = counts(alfa, alfaWaves);
console.log(`INFO A0 · Gama antes: ${Object.entries(gamaBefore).filter(([, n]) => n > 0).map(([k, n]) => k + "=" + n).join(", ")}`);
const KEEP = new Set(["first_admin_invites"]);
const retirePlan: string[] = [];
const retireTables: string[] = [];
const retireSeen = new Set<string>();
function walkKeep(table: string, where: string, depth = 0) {
  if (KEEP.has(table)) return;
  const key = `${table}|${where}`;
  if (retireSeen.has(key) || depth > 8) return;
  retireSeen.add(key);
  for (const f of fkChildren(table)) if (f.n === 1) walkKeep(f.child, `${f.col} in (select ${f.parentCol} from ${table} where ${where})`, depth + 1);
  retirePlan.push(`delete from ${table} where ${where};`);
  if (!retireTables.includes(table)) retireTables.push(table);
}
for (const f of fkChildren("organizations")) if (f.n === 1) walkKeep(f.child, `${f.col} in (select ${f.parentCol} from organizations where id = '${gama}')`, 1);
const gamaWaveList = gamaWaves.map((w) => `'${w}'`).join(",");
for (const t of [...new Set([...orgTables, ...waveTables])].filter((t) => !retireTables.includes(t) && !KEEP.has(t))) {
  const conds: string[] = [];
  if (orgTables.includes(t)) conds.push(`org_id = '${gama}'`);
  if (waveTables.includes(t) && gamaWaves.length) conds.push(`wave_id in (${gamaWaveList})`);
  if (conds.length) retirePlan.push(`delete from public."${t}" where ${conds.join(" or ")};`);
}
const retire = sql(`begin; ${retirePlan.join(" ")} commit;`);
check("A1", "aposentadoria: a remoção de tudo, menos a organização e os convites imutáveis, é aceita sem privilégio, numa transação", retire.ok, retire.ok ? "" : retire.out.replace(/\s+/g," ").slice(0, 300));
const gamaErrs: string[] = [];
for (const id of gamaUsers) {
  const r = await admin.auth.admin.deleteUser(id);
  if (r.error) gamaErrs.push(r.error.message.slice(0, 80));
}
const authRefs = q("select count(*) from pg_constraint where contype = 'f' and confrelid = 'auth.users'::regclass and confdeltype in ('a', 'r');")[0];
// O primeiro administrador é a conta que o convite imutável referencia; integrantes convidados depois (first-rh F10–F12) saem.
const firstAdmin = (q(`select accepted_by from first_admin_invites where org_id = '${gama}' and accepted_by is not null;`)[0] ?? "").trim();
const gamaLeft = (await Promise.all(gamaUsers.map(async (id) => ((await admin.auth.admin.getUserById(id)).data?.user ? id : null)))).filter(Boolean);
const gamaAuthLeft = gamaLeft.length;
console.log(`INFO A2b · chaves sem cascata que apontam para auth.users: ${authRefs} (inclui issued_by e accepted_by do convite imutável)`);
check("A2", "aposentadoria: a conta de login do primeiro administrador NÃO sai (o convite imutável a referencia): resíduo esperado e identificável", UUID.test(firstAdmin) && gamaErrs.length === 1 && gamaAuthLeft === 1 && gamaLeft[0] === firstAdmin, `contas que permaneceram: ${gamaAuthLeft}/${gamaUsers.length} (só o primeiro administrador: ${gamaLeft[0] === firstAdmin}); erro: ${gamaErrs[0] ?? "nenhum"}`);
const gamaAfter = counts(gama, gamaWaves);
const kept = Object.entries(gamaAfter).filter(([, n]) => n > 0).map(([k, n]) => `${k}=${n}`);
check("A3", "aposentadoria: o que resta da organização é só o convite imutável (e a própria organização)", kept.length === 1 && kept[0].startsWith("first_admin_invites.org_id="), kept.join(", "));
check("A4", "aposentadoria: a organização continua existindo, sem perfis", q(`select count(*) from organizations where id = '${gama}';`)[0] === "1" && Number(q(`select count(*) from profiles where org_id = '${gama}';`)[0]) === 0);
const gamaReuse = q(`select count(*) from first_admin_invites where org_id = '${gama}' and accepted_at is not null;`)[0];
console.log(`INFO A5 · convite aceito preservado: ${gamaReuse}; a organização aposentada mantém o nome e o identificador (sem sinal de estado no schema)`);
check("A6", "aposentadoria: a Alfa permaneceu intacta", JSON.stringify(alfaBefore2) === JSON.stringify(counts(alfa, alfaWaves)));

// ── Marcação e reutilização da organização aposentada ──
// A7: não há coluna de estado; a marcação é o nome. O banco aceita renomear (não há gatilho em organizations) e o convite imutável segue ligado.
const retiredName = `TESTE-HML-APOSENTADA-${new Date().toISOString().slice(0, 10)}-01`;
const rn = await admin.from("organizations").update({ name: retiredName }).eq("id", gama);
const nameNow = q(`select name from organizations where id = '${gama}';`)[0];
check("A7", "aposentadoria: a organização é marcada pelo nome (TESTE-HML-APOSENTADA-…) e o convite imutável continua ligado a ela", !rn.error && nameNow === retiredName && q(`select count(*) from first_admin_invites where org_id = '${gama}';`)[0] === "1", rn.error?.message ?? nameNow);

// A8: reutilização: novo primeiro administrador na mesma organização aposentada, pelas funções reais do app.
const origin = "http://localhost:8094";
const { toJSONAsync, fromCrossJSON } = await import(Bun.resolveSync("seroval", repo));
const mods = new Map<string, string>();
async function call(file: string, name: string, data: unknown): Promise<any> {
  if (!mods.has(file)) {
    const r = await fetch(`${origin}/src/lib/api/${file}.functions.ts`);
    if (!r.ok) throw new Error("app indisponível em 8094");
    mods.set(file, await r.text());
  }
  const id = new RegExp(`export const ${name} = [^\\n]+createClientRpc\\("([^"]+)"`).exec(mods.get(file)!)?.[1];
  if (!id) throw new Error("server fn ausente: " + name);
  const r = await fetch(`${origin}/_serverFn/${id}`, { method: "POST", headers: { "content-type": "application/json", accept: "application/json", "x-tsr-serverFn": "true", origin }, body: JSON.stringify(await toJSONAsync({ data })) });
  const json = await r.json();
  const value = r.headers.has("x-tss-serialized") ? fromCrossJSON(json, {}) : json;
  return value?.result ?? value;
}
const PASSWORD = "Synthetic-local-only-2026!";
const newRh = `rh.reuso.${randomBytes(2).toString("hex")}@integ.test`;
await admin.auth.admin.createUser({ email: newRh, password: PASSWORD, email_confirm: true });
const anon = createClient(API, keys.ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const op = await anon.auth.signInWithPassword({ email: "platform@integ.test", password: PASSWORD });
const nrh = await anon.auth.signInWithPassword({ email: newRh, password: PASSWORD });
const tok = randomBytes(32).toString("hex");
const issued = await call("first-admin", "issueFirstAdminFn", { accessToken: op.data.session?.access_token ?? "", organizationId: gama, email: newRh, requestId: randomUUID(), token: tok });
check("A8", "reuso: o operador emite um novo convite de primeiro administrador na organização aposentada", issued?.ok === true, issued?.ok ? "" : JSON.stringify(issued).slice(0, 200));
const accepted = issued?.ok ? await call("first-admin", "acceptFirstAdminFn", { accessToken: nrh.data.session?.access_token ?? "", token: tok }) : null;
const profile = q(`select count(*) from profiles where org_id = '${gama}' and role = 'RH_ADMIN';`)[0];
check("A9", "reuso: o novo administrador aceita e passa a RH_ADMIN somente nessa organização aposentada", accepted?.ok === true && profile === "1", accepted?.ok ? "" : JSON.stringify(accepted).slice(0, 200));
const invitesNow = q(`select count(*) from first_admin_invites where org_id = '${gama}';`)[0];
console.log(`INFO A10 · convites do primeiro administrador agora ligados à organização reutilizada: ${invitesNow} (o antigo permanece imutável; o histórico acumula, um por rodada)`);

console.log(failures ? `\nRemoção: ${failures} falha(s).` : "\nRemoção: todas as verificações passaram.");
process.exit(failures ? 1 : 0);

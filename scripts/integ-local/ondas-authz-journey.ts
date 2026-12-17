// /ondas · autorização no servidor, ponta a ponta pelo caminho das telas (server functions reais, sessões
// reais, duas organizações) na pilha descartável vitalos-q1q2-integ. Só dados sintéticos em loopback.
// Pré-requisitos: pilha no ar, cadeia aplicada, `app.ts` em 8094 e `mo2-journey.ts` já executada.
// Foco adversarial: papel/organização/pack adulterados no payload, sem sessão, sessão forjada, papel só-leitura.
// Uso: bun --no-env-file scripts/integ-local/ondas-authz-journey.ts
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
  const isGet = mods.get(file)!.includes(`export const ${name} = createServerFn({ method: "GET" })`);
  const payload = JSON.stringify(await toJSONAsync({ data }));
  const headers = { "content-type": "application/json", accept: "application/json", "x-tsr-serverFn": "true", origin };
  const r = isGet
    ? await fetch(`${origin}/_serverFn/${id}?payload=${encodeURIComponent(payload)}`, { method: "GET", headers })
    : await fetch(`${origin}/_serverFn/${id}`, { method: "POST", headers, body: payload });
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

const rhA = await login("rh.alfa@integ.test");
const rhB = await login("rh.beta@integ.test");
const colabA = await login("colab.alfa@integ.test");
const orgs = (await admin.from("organizations").select("id,slug,pack_id").in("slug", ["mo2-alfa", "mo2-beta"])).data as Array<{ id: string; slug: string; pack_id: string }>;
const orgB = orgs.find((o) => o.slug === "mo2-beta")!;
const packOfB = orgB.pack_id;
const waveRef = "onda-2026-t4-viat"; // agendada no seed: ação possível "open"

// ── Sem sessão ───────────────────────────────────────────────────────────────
const demo = await call("wave-lifecycle", "listPackWaveLifecycles", { packId: "enterprise" });
step("O1", "visitante", "lê só a demonstração, somente leitura", demo?.ok === true && demo.mode === "demo" && demo.canOperate === false && demo.source === "demo_seed" && demo.waves.length > 0);
const anon = await call("wave-lifecycle", "transitionWave", { waveId: waveRef, action: "open", actorRole: "RH_ADMIN" });
step("O2", "visitante", "transição recusada, mesmo declarando papel de RH", anon?.ok === false, String(anon?.reason ?? "").slice(0, 70));
const forged = await call("wave-lifecycle", "listPackWaveLifecycles", { packId: "enterprise", accessToken: "token-forjado-0000" });
step("O3", "sessão forjada", "não cai em demonstração", forged?.ok === false && /Sess/.test(String(forged.reason)), String(forged?.reason ?? "").slice(0, 60));

// ── Papéis dentro da organização Alfa ───────────────────────────────────────
const colabList = await call("wave-lifecycle", "listPackWaveLifecycles", { packId: "enterprise", accessToken: colabA.accessToken });
step("O4", "Colaborador Alfa", "não vê o painel de gestão", colabList?.ok === false, String(colabList?.reason ?? "").slice(0, 60));
const colabMove = await call("wave-lifecycle", "transitionWave", { waveId: waveRef, action: "open", accessToken: colabA.accessToken, actorRole: "RH_ADMIN" });
step("O5", "Colaborador Alfa", "não opera, nem com RH_ADMIN no payload", colabMove?.ok === false && /administrador/.test(String(colabMove.reason)), String(colabMove?.reason ?? "").slice(0, 70));

// ── RH Alfa: papel do vínculo, não do payload ───────────────────────────────
const rhList = await call("wave-lifecycle", "listPackWaveLifecycles", { packId: "school", accessToken: rhA.accessToken, orgId: orgB.id });
step("O6", "RH Alfa", "pede pack 'school' e orgId da Beta: recebe o pack da própria organização", rhList?.ok === true && rhList.mode === "session" && rhList.canOperate === true && rhList.waves.some((w: any) => w.waveId === waveRef), `ondas ${rhList?.waves?.length}`);
const rhMove = await call("wave-lifecycle", "transitionWave", { waveId: waveRef, action: "open", accessToken: rhA.accessToken, actorRole: "ROOT_FALSO", orgId: orgB.id });
const lastEvent = rhMove?.summary?.events?.[rhMove.summary.events.length - 1];
step("O7", "RH Alfa", "opera; a trilha registra o papel do vínculo (RH_ADMIN), não ROOT_FALSO", rhMove?.ok === true && lastEvent?.actorRole === "RH_ADMIN", `ator ${lastEvent?.actorRole}`);
step("O8", "RH Alfa", "nenhum evento carrega o papel falso", !JSON.stringify(rhMove).includes("ROOT_FALSO"));

// ── Segunda organização ──────────────────────────────────────────────────────
// A Beta é do mesmo setor (enterprise) do seed; para provar o isolamento de pack, ela é reclassificada para
// "school" SOMENTE nesta base descartável e restaurada ao final.
const swap = await admin.from("organizations").update({ pack_id: "school" }).eq("id", orgB.id);
if (swap.error) {
  step("O9", "RH Beta", "reclassificar o pack da Beta na base descartável", false, swap.error.message.slice(0, 80));
} else {
  const bList = await call("wave-lifecycle", "listPackWaveLifecycles", { packId: "enterprise", accessToken: rhB.accessToken });
  step("O9", "RH Beta (school)", "pedindo 'enterprise', não recebe ondas do pack enterprise", bList?.ok === true && bList.waves.length === 0, `ondas ${bList?.waves?.length}`);
  const bMove = await call("wave-lifecycle", "transitionWave", { waveId: waveRef, action: "cancel", accessToken: rhB.accessToken });
  const ghost = await call("wave-lifecycle", "transitionWave", { waveId: "onda-que-nao-existe", action: "cancel", accessToken: rhB.accessToken });
  step("O10", "RH Beta (school)", "não opera onda de outro pack; resposta igual à de onda inexistente", bMove?.ok === false && bMove.reason === "Onda não encontrada." && bMove.reason === ghost?.reason, String(bMove?.reason));
  const bGet = await call("wave-lifecycle", "getWaveLifecycle", { waveId: waveRef, accessToken: rhB.accessToken });
  step("O11", "RH Beta (school)", "getWaveLifecycle de onda alheia = vazio", bGet?.ok === true && bGet.summary === null);
  await admin.from("organizations").update({ pack_id: packOfB }).eq("id", orgB.id);
}
const restored = (await admin.from("organizations").select("pack_id").eq("id", orgB.id).single()).data?.pack_id;
step("O12", "base descartável", "pack da Beta restaurado", restored === packOfB, `pack ${restored}`);

// ── RH Beta de volta ao enterprise: mesmo seed, opera (ondas do seed não são por organização) ──
const bBack = await call("wave-lifecycle", "listPackWaveLifecycles", { packId: "xx", accessToken: rhB.accessToken });
step("O13", "RH Beta (enterprise)", "lê o pack da própria organização", bBack?.ok === true && bBack.mode === "session" && bBack.waves.length > 0, "observação: o seed não é isolado por organização");

console.log(failures === 0 ? "\n/ondas · autorização: todas as verificações passaram." : `\n/ondas · autorização: ${failures} FALHA(S).`);
process.exit(failures === 0 ? 0 : 1);

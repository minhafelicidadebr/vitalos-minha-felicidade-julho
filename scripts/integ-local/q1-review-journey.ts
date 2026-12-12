// 1.1 · preparação Q1 (RH) + revisão técnica (SST) na pilha descartável vitalos-q1q2-integ.
// Pré-requisitos: pilha no ar, cadeia aplicada, `app.ts` em 8094 e `mo2-journey.ts` já executada
// (cria Alfa/Beta e as contas sintéticas). Mesmo caminho das telas: HTTP às server functions.
// Imprime só PASS/FAIL por linha. Uso: bun --no-env-file scripts/integ-local/q1-review-journey.ts
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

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
const browserProof = process.env.VITALOS_CENTRAL_BROWSER === "1";
const { cycleOfInstant, formatCycleKey } = await import(join(repo, "src/domain/ivo/cycle-key.ts"));
const CYCLE = process.argv[2] ?? (browserProof ? formatCycleKey(cycleOfInstant(new Date().toISOString())) : "2026-T4");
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
async function login(email: string) {
  const c = createClient(API, keys.ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await c.auth.signInWithPassword({ email, password: PASSWORD });
  if (error || !data.session) throw new Error("login sintético falhou: " + email.split("@")[0]);
  return { accessToken: data.session.access_token, userId: data.user!.id as string };
}

const rh = await login("rh.alfa@integ.test");
const sst = await login("sst.alfa@integ.test");
const colab = await login("colab.alfa@integ.test");
const lider = await login("lider.alfa@integ.test");
const platform = await login("platform@integ.test");
const read = (who: { accessToken: string }) => call("q1-preparation", "readQ1Preparation", { accessToken: who.accessToken, cycle: CYCLE });
const save = (view: any, command: unknown) =>
  call("q1-preparation", "saveQ1Preparation", { accessToken: rh.accessToken, cycle: CYCLE, expectedScope: view.scope, base: view.revision, requestId: randomUUID(), command });
const review = (who: { accessToken: string }, scope: string | undefined, command: unknown) =>
  call("q1-technical-review", "operateQ1TechnicalReview", { accessToken: who.accessToken, cycle: CYCLE, command, ...(scope ? { expectedScope: scope } : {}) });

// R1 · RH lê a preparação (comunicado já registrado pela interface em ensaio anterior, se houver)
let v = await read(rh);
step("R1", "RH Alfa", "lê a preparação do ciclo", v?.ok === true, `revisão ${v?.view?.revision}`);
const scope: string = v.view.scope;
if (!v.view.state.notice) {
  const r = await save(v.view, { kind: "notice", template: "Q1-PRE-1", contact: "Plantão do RH", returnChannel: "Mural da intranet" });
  step("R2", "RH Alfa", "registra o comunicado revisado", r?.ok === true);
  v = await read(rh);
} else step("R2", "RH Alfa", "comunicado já registrado (persistiu)", true, "pela interface");

// R3 · declarar, conferir e planejar (RH)
if (v.view.state.controls.length === 0) {
  const d = await save(v.view, { kind: "declare", choice: { kind: "catalog", key: "meetings" }, scope: "Equipe de Experiência do Usuário" });
  step("R3", "RH Alfa", "declara o controle 'Reuniões de equipe'", d?.ok === true, JSON.stringify({ ok: d?.ok, reason: d?.reason }));
  v = await read(rh);
}
const control = v.view.state.controls[0];
step("R3", "RH Alfa", "controle visível no estado", !!control, control?.label);
const ver = await save(v.view, { kind: "verify", controlId: control.id, source: "dialogue", evidence: "Conversa coletiva com a equipe sobre a pauta das reuniões", finding: { coverage: "partial", gap: "Nem todas as reuniões têm pauta registrada" } });
step("R4", "RH Alfa", "confere a cobertura (parcial, com lacuna)", ver?.ok === true, JSON.stringify({ ok: ver?.ok, reason: ver?.reason }));
v = await read(rh);
const pl = await save(v.view, { kind: "plan", controlId: control.id, action: "Registrar pauta em todas as reuniões de equipe", owner: "Gestão da equipe", due: "2027-02-15", indicator: "Reuniões com pauta registrada no mês" });
step("R5", "RH Alfa", "planeja a medida", pl?.ok === true, JSON.stringify({ ok: pl?.ok, reason: pl?.reason }));
v = await read(rh);
const rev: number = v.view.revision;

// R6 · plataforma designa o revisor técnico (SST); RH encaminha; SST devolve
const asg = await review(platform, undefined, { kind: "assign", org: scope, reviewerId: sst.userId, base: 0 });
step("R6", "plataforma", "designa o SST como revisor do ciclo", asg?.status === "ready", asg?.status);
const sub = await review(rh, scope, { kind: "submit", preparationRevision: rev, reviewerId: sst.userId });
step("R7", "RH Alfa", "encaminha a preparação à revisão técnica", sub?.status === "ready", sub?.status);
const sstRead = await review(sst, scope, { kind: "read" });
step("R8", "SST Alfa", "lê o que foi encaminhado (estado reconstruído da preparação)", sstRead?.status === "ready" && sstRead?.memory?.controls?.length === 1 && !!sstRead.memory.notice, `status ${sstRead?.status}, controles ${sstRead?.memory?.controls?.length}`);
if (browserProof) {
  const ui = await import("./central-browser");
  const admin = createClient(API, keys.SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const page = await ui.open(admin, "sst.alfa");
  const path = "/ivo-integral/preparar-q1";
  await ui.check(page, "/sst", "review", path, "Ler memória encaminhada");
  const assign = (reviewerId: string | null, base: number) =>
    review(platform, undefined, { kind: "assign", org: scope, reviewerId, base });
  const removed = await assign(null, sstRead.sequence);
  const denied = await review(sst, scope, { kind: "read" });
  const stale = await review(sst, scope, { kind: "respond", preparationRevision: rev, decision: "review_recorded", rationale: "Resposta após retirada da designação" });
  step("R8a", "SST Alfa", "sem leitura nem resposta após revogação", removed?.status === "ready" && denied?.status === "forbidden" && !denied.memory && stale?.status === "forbidden");
  const assertRevoked = async () => {
    await page.getByText("Sua sessão não tem acesso à revisão deste ciclo.", { exact: true }).waitFor();
    if (await page.getByText(/Ler memória encaminhada|Registrar devolução/).count()) throw new Error("Revisão ainda visível");
  };
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await assertRevoked();
  await ui.check(page, "/sst", "idle", null);
  await page.goto(origin + path);
  await assertRevoked();
  console.log("PASS Central SST sem memória ao recuperar foco e ao reabrir a rota");
  await ui.close();
  const restored = await assign(sst.userId, sstRead.sequence + 1);
  const before = await review(sst, scope, { kind: "read" });
  const forwarded = await review(rh, scope, { kind: "submit", preparationRevision: rev, reviewerId: sst.userId });
  step("R8b", "RH Alfa", "redesignação exige novo encaminhamento", restored?.status === "ready" && before?.status === "ready" && !before.memory && forwarded?.status === "ready");
}
const own = await review(rh, scope, { kind: "respond", preparationRevision: rev, decision: "review_recorded", rationale: "Tentativa indevida do RH de responder" });
step("X1", "RH Alfa", "não pode responder como revisor", own?.status === "forbidden", own?.status);
const resp = await review(sst, scope, { kind: "respond", preparationRevision: rev, decision: "changes_requested", rationale: "Detalhar o indicador e a periodicidade da medida antes da coleta." });
step("R9", "SST Alfa", "devolve com ajustes e justificativa", resp?.status === "ready", resp?.status);
const back = await review(rh, scope, { kind: "read" });
step("R10", "RH Alfa", "vê a devolutiva do SST e o próximo passo", back?.status === "ready" && back?.feedback?.decision === "changes_requested", back?.feedback?.decision);

// X · limites
const c = await review(colab, scope, { kind: "read" });
const l = await review(lider, scope, { kind: "read" });
step("X2", "colaborador/liderança", "sem acesso à revisão técnica", ![c?.status, l?.status].includes("ready") || (c?.snapshot == null && l?.snapshot == null), `${c?.status}/${l?.status}`);
const cr = await read(colab);
step("X3", "colaborador", "não lê a preparação", cr?.ok !== true, cr?.reason);
const sstWrite = await call("q1-preparation", "saveQ1Preparation", { accessToken: sst.accessToken, cycle: CYCLE, expectedScope: scope, base: rev, requestId: randomUUID(), command: { kind: "declare", choice: { kind: "catalog", key: "meetings" }, scope: "Tentativa indevida do SST" } });
const afterSst = await read(rh);
step("X4", "SST Alfa", "não grava na preparação da empresa", sstWrite?.ok !== true && afterSst?.view?.revision === rev, `ok=${sstWrite?.ok} ${sstWrite?.reason ?? ""}`);
const again = await read(rh);
step("X5", "RH Alfa (releitura)", "estado persiste", again?.ok === true && again.view.revision === rev && again.view.state.controls.length === 1, `revisão ${again?.view?.revision}`);

console.log(failures ? `\nQ1/SST: ${failures} falha(s).` : "\nQ1/SST: todas as verificações passaram.");
process.exit(failures ? 1 : 0);

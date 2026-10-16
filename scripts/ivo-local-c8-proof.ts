#!/usr/bin/env bun
// ═══════════════════════════════════════════════════════════════════════════
// PROVA DE INTEGRAÇÃO LOCAL — C8 persistente, R7 (aprendizagem) e R8 (governança)
// ═══════════════════════════════════════════════════════════════════════════
//
// Complementa scripts/ivo-local-journey-proof.ts (que cria as três ações de
// Operações e deixa o plano ativo). Roda o código de SERVIDOR real contra o
// Supabase LOCAL descartável, com sessões reais do GoTrue local, e ataca o
// PostgREST com o JWT de cada papel para provar RLS e ACL das tabelas efficacy_*.
//
// Critérios dos três desfechos são FICTÍCIOS e explícitos (ver CRITERIOS): não
// têm valor científico e o parecer conclusivo só é aceito porque a governança D9
// de TESTE SINTÉTICO está ligada — o banco grava `teste_sintetico` em cada parecer.
//
// Duas fases em PROCESSOS SEPARADOS (write/read): a segunda relê tudo do banco.
// Nunca toca host remoto: o ambiente é lido de .ivo-demo.local/demo.env e
// verificado como loopback antes de qualquer importação de servidor.
//
// Uso: bun run demo:ivo:proof   (orquestra journey + C8)

import { createHash, randomUUID } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { formatCycleKey, parseCycleKey } from "../src/domain/ivo/cycle-key";
import { isLocalUrl } from "../src/lib/env/environment-contract";
import { ensureHistoricWaves, shiftCycle } from "./ivo-local-historic-waves";

const ROOT = process.cwd();
const WORKDIR = join(ROOT, ".ivo-demo.local");
const ENV_FILE = join(WORKDIR, "demo.env");
const USERS_FILE = join(WORKDIR, "demo-users.json");
const MANIFEST_FILE = join(WORKDIR, "demo-manifest.json");
const JOURNEY_STATE = join(WORKDIR, "proof-state.json");
const C8_STATE = join(WORKDIR, "proof-c8-state.json");
const DB_CONTAINER = "supabase_db_vitalos-ivo-local";
const REGISTRY_FILE = join(ROOT, "src", "domain", "ivo", "methodology-governance.json");

for (const f of [ENV_FILE, USERS_FILE, MANIFEST_FILE, JOURNEY_STATE]) {
  if (!existsSync(f)) {
    console.error(`❌ ${f} ausente. Rode: bun run demo:ivo:setup e depois bun run demo:ivo:proof`);
    process.exit(1);
  }
}
const env = Object.fromEntries(
  readFileSync(ENV_FILE, "utf8")
    .split(/\r?\n/)
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);
if (!isLocalUrl(env.SUPABASE_URL ?? "") || !isLocalUrl(env.VITE_SUPABASE_URL ?? "")) {
  console.error("❌ O ambiente da demonstração não aponta para loopback. Abortado.");
  process.exit(1);
}
for (const [k, v] of Object.entries(env)) process.env[k] = v;
delete process.env.VITE_FIBT_HML_ENABLED;
delete process.env.FIBT_HML_DEPLOYMENT_ENABLED;
delete process.env.VITALOS_IVO_TEST_GOVERNANCE;
delete process.env.VITALOS_IVO_METHOD_AUTHORITY_USER_IDS;

const API = env.SUPABASE_URL!;
const ANON = env.SUPABASE_PUBLISHABLE_KEY!;
const manifest = JSON.parse(readFileSync(MANIFEST_FILE, "utf8")) as { orgs: Record<"alfa" | "beta", { orgId: string }> };
const ORG_ALFA = manifest.orgs.alfa.orgId;
const ORG_BETA = manifest.orgs.beta.orgId;
const users = JSON.parse(readFileSync(USERS_FILE, "utf8")) as Array<{ key: string; org?: string; role?: string; email: string; password: string }>;
const D9_TEST = "D9_APROVADO_SINTETICO";

/** Critérios FICTÍCIOS e explícitos dos três desfechos (sem valor científico). */
const CRITERIOS = {
  favoravel: { baseline: 40, meta: 60, diferencaMinima: 5, observado: 62, nota: "meta 60 (aumentar); 40→62 supera a diferença mínima de 5" },
  desfavoravel: { baseline: 50, meta: 60, diferencaMinima: 5, observado: 48, nota: "meta 60 (aumentar); 50→48 piora" },
  inconclusivo: { nota: "leitura publicada de outro ciclo: a resolução protegida do valor não existe; nenhum número é inventado" },
} as const;

const results: Array<{ id: string; ok: boolean; detail?: string }> = [];
function check(id: string, ok: boolean, detail?: string): void {
  results.push({ id, ok, detail });
  console.log(`  ${ok ? "ok  " : "FAIL"} ${id}${!ok && detail ? ` — ${detail}` : ""}`);
}

async function signIn(key: string): Promise<string> {
  const user = users.find((u) => u.key === key);
  if (!user) throw new Error(`usuário de teste ausente: ${key}`);
  const res = await fetch(`${API}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: ANON, "Content-Type": "application/json" },
    body: JSON.stringify({ email: user.email, password: user.password }),
  });
  if (!res.ok) throw new Error(`login ${key} HTTP ${res.status}`);
  return String(((await res.json()) as { access_token: string }).access_token);
}

async function rest(path: string, token: string | null, init: RequestInit = {}): Promise<{ status: number; body: unknown }> {
  const res = await fetch(`${API}/rest/v1${path}`, {
    ...init,
    headers: { apikey: ANON, ...(token ? { Authorization: `Bearer ${token}` } : {}), "Content-Type": "application/json", ...(init.headers ?? {}) },
  });
  const text = await res.text();
  let body: unknown = text;
  try {
    body = JSON.parse(text);
  } catch {
    /* corpo não-JSON */
  }
  return { status: res.status, body };
}

async function psql(sql: string): Promise<string> {
  const proc = Bun.spawn(["docker", "exec", "-i", DB_CONTAINER, "psql", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-q", "-X", "-tA", "-f", "-"], {
    stdin: "pipe",
    stdout: "pipe",
    stderr: "pipe",
  });
  proc.stdin.write(sql);
  await proc.stdin.end();
  const out = await new Response(proc.stdout).text();
  const err = await new Response(proc.stderr).text();
  if ((await proc.exited) !== 0) throw new Error(err.trim());
  return out.trim();
}

const rowsOf = (r: { body: unknown }): unknown[] => (Array.isArray(r.body) ? r.body : []);
const denied = (status: number) => status === 401 || status === 403 || status === 404;

async function ensureAdmin(key: string, email: string, display: string): Promise<string> {
  const { supabaseAdmin } = await import("../src/integrations/supabase/client.server");
  const password = `demo-local-${key}-2026`;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const admin = supabaseAdmin as any;
  const listed = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
  let id: string | undefined = listed.data?.users?.find((u: { email?: string }) => u.email === email)?.id;
  if (!id) {
    const created = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { fictitious: true } });
    if (created.error || !created.data?.user) throw new Error(`não foi possível criar a revisora fictícia: ${created.error?.message}`);
    id = created.data.user.id as string;
  }
  await psql(`INSERT INTO public.profiles (id, org_id, role, display_name) VALUES ('${id}', '${ORG_ALFA}', 'RH_ADMIN', '${display}') ON CONFLICT (id) DO NOTHING;`);
  if (!users.some((u) => u.key === key)) {
    users.push({ key, org: "Organização Fictícia Alfa", role: "RH_ADMIN", email, password });
    writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
  }
  return id;
}
/** Identidade FICTÍCIA da revisora independente (RH_ADMIN da Alfa, criada só neste stack local). */
const ensureReviewer = () => ensureAdmin("alfa_revisora", "revisora.alfa@alfa.ficticia.test", "Revisora Alfa (fictícia)");
/** Terceira pessoa FICTÍCIA (RH_ADMIN da Alfa): concorrente da revisora nas substituições de parecer. */
const ensureThird = () => ensureAdmin("alfa_terceiro", "terceiro.alfa@alfa.ficticia.test", "Terceiro Alfa (fictício)");

function dayFrom(today: string, offset: number): string {
  const d = new Date(`${today}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}

/** Plano do ciclo histórico (onda BASE) com as duas ações da prova: D (leitura publicada) e E (cadeia de pareceres). Idempotente. */
async function ensureHistoricPlan(
  loop: typeof import("../src/lib/ivo/fibt-action-loop.server"),
  alfa: string,
  hist: Awaited<ReturnType<typeof ensureHistoricWaves>>,
  today: string,
): Promise<{ D: string; E: string }> {
  const findIt = async () => {
    const r = await loop.loadFibtActionLoop({ accessToken: alfa });
    const p = r.ok ? r.plans.find((x) => x.cycleKeyCanonical === hist.base.cycleKey) : undefined;
    return p;
  };
  let p = await findIt();
  if (!p) {
    const created = await loop.createFibtPriorityActions({
      accessToken: alfa,
      waveId: hist.base.waveId,
      priorities: [
        { cohortId: hist.base.cohortId, factorId: "bem_estar", title: "Ação herdada do ciclo histórico A (TESTE PI-14)", description: "Fixture local para a resolução de leitura publicada.", effort: "baixo" },
        { cohortId: hist.base.cohortId, factorId: "satisfacao_empresa", title: "Ação do ciclo histórico A para a cadeia de pareceres (TESTE)", description: "Fixture local para a regra do parecer vigente.", effort: "baixo" },
      ],
    });
    if (!created.ok || !created.accepted) throw new Error(`plano histórico recusado: ${JSON.stringify(created)}`);
    p = await findIt();
  }
  if (!p || p.actions.length < 2) throw new Error("plano histórico sem as duas ações");
  if (p.status === "draft") {
    for (const a of p.actions) {
      const r = await loop.setFibtActionAccountability({ accessToken: alfa, itemId: a.id, ownerRoleLabel: "Coordenação de Operações", dueOn: dayFrom(today, 60), executionMetric: { label: "Entregas realizadas", baseline: 0, target: 2, unit: "entregas" } });
      if (!r.ok || !r.accepted) throw new Error("responsabilidade da ação histórica não gravada");
    }
    const act = await loop.activateFibtActionPlan({ accessToken: alfa, planId: p.id });
    if (!act.ok || !act.accepted) throw new Error("ativação do plano histórico recusada");
  }
  const byF = Object.fromEntries(p.actions.map((a) => [a.source.factorId, a.id]));
  return { D: byF.bem_estar!, E: byF.satisfacao_empresa! };
}

// ── Fase WRITE ───────────────────────────────────────────────────────────────
async function writePhase(): Promise<void> {
  const eff = await import("../src/lib/ivo/efficacy-protocol.server");
  const loop = await import("../src/lib/ivo/fibt-action-loop.server");
  const gov = await import("../src/lib/ivo/ivo-governance.server");
  const edu = await import("../src/lib/ivo/ivo-education.server");
  const { todayInSaoPaulo } = await import("../src/lib/ivo/local-date");
  const { buildActionTimeline, summarizePlan } = await import("../src/lib/ivo/action-follow-up");
  const { parseContentRef } = await import("../src/lib/ivo/content-ref");
  const { getGovernanceEntry, getGovernanceEntries } = await import("../src/domain/ivo/methodology-governance");

  const state = JSON.parse(readFileSync(JOURNEY_STATE, "utf8")) as { byFactor?: Record<string, string> };
  const A = state.byFactor?.bem_estar;
  const B = state.byFactor?.satisfacao_empresa;
  const C = state.byFactor?.padrao_de_vida;
  if (!A || !B || !C) throw new Error("estado da jornada sem as três ações — rode a fase write da jornada antes");

  const reviewerId = await ensureReviewer();
  const alfa = await signIn("alfa_admin");
  const revisora = await signIn("alfa_revisora");
  const beta = await signIn("beta_admin");
  const membro = await signIn("alfa_membro");
  const thirdId = await ensureThird();
  const terceiro = await signIn("alfa_terceiro");
  const today = todayInSaoPaulo();
  // Leitura principal (a mais recente): ciclo e publicação que servem de referência às ondas históricas.
  const q2 = await import("../src/lib/ivo/ivo-q2-reading.server");
  const mainRead = await q2.loadIvoQ2ReadingForSession({ accessToken: alfa });
  const mainReady = mainRead.ok && mainRead.state === "ready" ? mainRead.view : null;
  if (!mainReady) throw new Error("leitura Q2 principal indisponível");
  const mainCycleKey = mainReady.cycleKey;
  // Parecer com a tentativa (requestId) e o vigente VISTO (expectedVerdictId) — o que a tela faz.
  const vd = async (input: Omit<Parameters<typeof eff.recordEfficacyVerdict>[0], "requestId" | "expectedVerdictId">) => {
    const view = await eff.loadEfficacyForSession({ accessToken: alfa });
    const current = view.ok ? (view.items.find((i) => i.itemId === input.itemId)?.verdict?.id ?? null) : null;
    return eff.recordEfficacyVerdict({ requestId: randomUUID(), expectedVerdictId: current, ...input });
  };
  void thirdId;
  const registryHashBefore = createHash("sha256").update(readFileSync(REGISTRY_FILE)).digest("hex");

  const complete = (o: Record<string, unknown> = {}) => ({
    objective: "Elevar o índice fictício de carga percebida no turno (critério de demonstração)",
    indicatorLabel: "Índice fictício de carga percebida (0–100)",
    indicatorKind: "resultado",
    indicatorOrigin: "medida_da_organizacao",
    unit: "pontos",
    direction: "aumentar",
    baselineObservedOn: dayFrom(today, -45),
    baselinePopulation: "Operações, turno da manhã (fictício)",
    baselineSource: "Pesquisa interna fictícia de demonstração",
    baselineValue: 40,
    targetKind: "numerico",
    targetValue: 60,
    meaningfulDifference: 5,
    windowStart: dayFrom(today, -30),
    windowEnd: dayFrom(today, 60),
    source: "Pesquisa interna fictícia de demonstração (segunda rodada)",
    comparisonRule: { sameCohort: true, sameInstrumentVersion: true, sameCalculationVersion: true },
    responsibleRole: "Coordenação de Operações",
    reviewerRole: "Revisão independente de RH",
    limitations: ["Critérios fictícios de demonstração; sem valor científico."],
    ...o,
  });

  // Execução repetível: limpa SÓ o C8 dos itens fictícios deste stack local (o ledger é
  // recriado pela fase write da jornada; o DELETE em action_items já cascateia).
  await psql(`DELETE FROM public.efficacy_verdicts WHERE org_id IN ('${ORG_ALFA}','${ORG_BETA}');
              DELETE FROM public.efficacy_observations WHERE org_id IN ('${ORG_ALFA}','${ORG_BETA}');
              DELETE FROM public.efficacy_protocols WHERE org_id IN ('${ORG_ALFA}','${ORG_BETA}');`).catch(() => undefined);

  console.log("\n── 7 · Protocolo C8 persistente (rascunho → registrado → observação → parecer) ──");
  const noProtocolYet = await eff.loadEfficacyForSession({ accessToken: alfa });
  check("C8.0 sem protocolo, a eficácia é 'não avaliada'", noProtocolYet.ok && noProtocolYet.items.every((i) => i.registered === null && i.draft === null));

  const draftOnly = await eff.saveEfficacyDraft({ accessToken: alfa, itemId: A, fields: { objective: "Rascunho inicial ainda incompleto" } });
  check("C8.1 protocolo incompleto é aceito como RASCUNHO", draftOnly.ok && draftOnly.accepted === true);
  const draftView = await eff.loadEfficacyForSession({ accessToken: alfa });
  const draftA = draftView.ok ? draftView.items.find((i) => i.itemId === A) : undefined;
  check("C8.2 rascunho persistido lista o que falta e NÃO vale como protocolo", !!draftA && draftA.draft?.status === "draft" && draftA.registered === null && draftA.registrationIssues.length > 0);
  const regIncomplete = await eff.registerEfficacyProtocol({ accessToken: alfa, itemId: A });
  check("C8.3 registrar incompleto é recusado com os motivos; segue rascunho", regIncomplete.ok && !regIncomplete.accepted && regIncomplete.reason === "protocol_incomplete" && regIncomplete.errors.length > 0);
  check("C8.4 banco guarda o rascunho (status draft)", (await psql(`SELECT status FROM public.efficacy_protocols WHERE item_id = '${A}';`)) === "draft");

  const fav = CRITERIOS.favoravel;
  const unf = CRITERIOS.desfavoravel;
  const savedA = await eff.saveEfficacyDraft({ accessToken: alfa, itemId: A, fields: complete({ baselineValue: fav.baseline, targetValue: fav.meta, meaningfulDifference: fav.diferencaMinima }) as never });
  const regA = await eff.registerEfficacyProtocol({ accessToken: alfa, itemId: A });
  check("C8.5 rascunho completado é registrado (favorável · critérios fictícios)", savedA.ok && savedA.accepted === true && regA.ok && regA.accepted === true);
  const editAfter = await eff.saveEfficacyDraft({ accessToken: alfa, itemId: A, fields: { objective: "Alteração indevida depois de registrar" } });
  check("C8.6 protocolo registrado não é editado — exige nova revisão", editAfter.ok && !editAfter.accepted && editAfter.reason === "protocol_registered_use_revision");
  check("C8.7 banco: registrado e imutável mesmo via service_role", await (async () => {
    const { supabaseAdmin } = await import("../src/integrations/supabase/client.server");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const admin = supabaseAdmin as any;
    const upd = await admin.from("efficacy_protocols").update({ objective: "forçado" }).eq("item_id", A).eq("status", "registered");
    const del = await admin.from("efficacy_protocols").delete().eq("item_id", A);
    return !!upd.error && !!del.error;
  })());

  // Protocolos de B (desfavorável) e C (leitura publicada → inconclusivo).
  const savedB = await eff.saveEfficacyDraft({ accessToken: alfa, itemId: B, fields: complete({ baselineValue: unf.baseline, targetValue: unf.meta, meaningfulDifference: unf.diferencaMinima, indicatorLabel: "Índice fictício de clareza de metas (0–100)" }) as never });
  const regB = await eff.registerEfficacyProtocol({ accessToken: alfa, itemId: B });
  check("C8.8 segundo protocolo (desfavorável) registrado", savedB.ok && savedB.accepted === true && regB.ok && regB.accepted === true);
  const savedC = await eff.saveEfficacyDraft({
    accessToken: alfa,
    itemId: C,
    useSourceAsBaseline: true,
    fields: complete({
      indicatorLabel: "Fator Padrão de Vida — leitura publicada (referência)",
      indicatorOrigin: "leitura_publicada",
      unit: "escala 0–4",
      baselineValue: null,
      baselineSource: "Leitura publicada FIB-T que originou a ação",
      targetValue: 2,
      meaningfulDifference: null,
      source: "Próxima leitura publicada FIB-T do mesmo recorte",
    }) as never,
  });
  const regC = await eff.registerEfficacyProtocol({ accessToken: alfa, itemId: C });
  check("C8.9 protocolo sobre leitura publicada guarda só REFERÊNCIA e registra", savedC.ok && savedC.accepted === true && regC.ok && regC.accepted === true, JSON.stringify([savedC, regC]));
  const refRow = await psql(`SELECT (baseline_value IS NULL)::TEXT || '|' || COALESCE(baseline_ref::TEXT,'') FROM public.efficacy_protocols WHERE item_id = '${C}' AND status = 'registered';`);
  check("C8.10 nenhum valor protegido foi copiado para o banco (baseline_value nulo, só referência)", refRow.startsWith("true|") && !/"(value|mean|means|item_means)"/.test(refRow), refRow);

  console.log("\n── 8 · Observação, independência do revisor e governança D9 ──");
  const outside = await eff.recordEfficacyObservation({ accessToken: alfa, itemId: A, observedOn: dayFrom(today, -40), value: 50 });
  const future = await eff.recordEfficacyObservation({ accessToken: alfa, itemId: A, observedOn: dayFrom(today, 1), value: 50 });
  check("C8.11 observação fora da janela ou no futuro é recusada", outside.ok && !outside.accepted && outside.reason === "observation_outside_window" && future.ok && !future.accepted && future.reason === "invalid_date");
  const obsA = await eff.recordEfficacyObservation({ accessToken: alfa, itemId: A, observedOn: today, value: fav.observado, note: "Segunda rodada fictícia" });
  const obsB = await eff.recordEfficacyObservation({ accessToken: alfa, itemId: B, observedOn: today, value: unf.observado, note: "Segunda rodada fictícia" });
  check("C8.12 observações registradas (medidas da organização)", obsA.ok && obsA.accepted === true && obsB.ok && obsB.accepted === true);
  const typedC = await eff.recordEfficacyObservation({ accessToken: alfa, itemId: C, observedOn: today, value: 3 });
  const nextCycle = formatCycleKey(shiftCycle(parseCycleKey(mainCycleKey)!.cycle, -1));
  const obsC = await eff.recordEfficacyObservation({ accessToken: alfa, itemId: C, cycleKey: nextCycle });
  check("C8.13 leitura publicada: valor digitado é recusado; ciclo sem publicação devolve estado e motivo (nada gravado)", typedC.ok && !typedC.accepted && typedC.reason === "cycle_required" && obsC.ok && !obsC.accepted && obsC.reason === "published_reading_unavailable" && JSON.stringify(obsC.errors) === JSON.stringify(["cycle_without_wave"]), JSON.stringify([typedC, obsC]));

  const sameUser = await vd({ accessToken: alfa, itemId: A, verdict: "meta_atingida", evidenceGrade: "descritiva" });
  check("C8.14 quem criou o protocolo não emite o parecer", sameUser.ok && !sameUser.accepted && sameUser.reason === "reviewer_not_independent");
  const pendingGov = await vd({ accessToken: revisora, itemId: A, verdict: "meta_atingida", evidenceGrade: "descritiva" });
  check("C8.15 D9 em proposta: parecer conclusivo recusado (governance_pending), nada gravado", pendingGov.ok && !pendingGov.accepted && pendingGov.reason === "governance_pending" && (await psql(`SELECT COUNT(*) FROM public.efficacy_verdicts WHERE org_id = '${ORG_ALFA}';`)) === "0");

  // A partir daqui: governança D9 de TESTE SINTÉTICO (ligada só neste processo, runtime local descartável).
  process.env.VITALOS_IVO_TEST_GOVERNANCE = D9_TEST;
  check("C8.16 a leitura do gate reconhece o override de teste SOMENTE em runtime local descartável", (await import("../src/lib/ivo/ivo-governance-gate.server")).resolveEfficacyGovernanceGate().source === "teste_sintetico");

  // Estado da ação ≠ avaliação: concluir B não cria parecer nem altera a eficácia.
  const beforeDone = await eff.loadEfficacyForSession({ accessToken: alfa });
  const stateBeforeDone = beforeDone.ok ? beforeDone.items.find((i) => i.itemId === B)?.state : null;
  await loop.recordFibtActionStatus({ accessToken: alfa, itemId: B, toStatus: "em_execucao" });
  const done = await loop.recordFibtActionStatus({ accessToken: alfa, itemId: B, toStatus: "concluida" });
  const afterDone = await eff.loadEfficacyForSession({ accessToken: alfa });
  const itemBAfter = afterDone.ok ? afterDone.items.find((i) => i.itemId === B) : undefined;
  check("C8.17 concluir a ação NÃO altera a avaliação nem cria parecer", done.ok && done.accepted === true && itemBAfter?.state === stateBeforeDone && itemBAfter?.verdict === null);

  const verdictA = await vd({ accessToken: revisora, itemId: A, verdict: "meta_atingida", evidenceGrade: "pre_pos", reason: `Critérios fictícios: ${fav.nota}.` });
  check("C8.18 FAVORÁVEL: revisora independente emite 'meta atingida' (D9 de teste)", verdictA.ok && verdictA.accepted === true, JSON.stringify(verdictA));
  const verdictB = await vd({ accessToken: revisora, itemId: B, verdict: "meta_nao_atingida", evidenceGrade: "pre_pos", reason: `Critérios fictícios: ${unf.nota}.` });
  check("C8.19 DESFAVORÁVEL: 'meta não atingida' mesmo com a ação concluída", verdictB.ok && verdictB.accepted === true, JSON.stringify(verdictB));
  const conclusiveC = await vd({ accessToken: revisora, itemId: C, verdict: "meta_atingida", evidenceGrade: "descritiva" });
  check("C8.20 sem leitura publicada posterior não há parecer conclusivo (verdict_invalid: sem observação) — sem número inventado", conclusiveC.ok && !conclusiveC.accepted && conclusiveC.reason === "verdict_invalid");
  const verdictC = await vd({ accessToken: revisora, itemId: C, verdict: "inconclusiva", evidenceGrade: "descritiva", reason: `Critérios fictícios: ${CRITERIOS.inconclusivo.nota}.` });
  check("C8.21 INCONCLUSIVO: aceito com motivo explícito", verdictC.ok && verdictC.accepted === true, JSON.stringify(verdictC));
  const dbVerdicts = await psql(`SELECT string_agg(verdict || ':' || governance_source || ':' || governance_state, ',' ORDER BY verdict) FROM public.efficacy_verdicts WHERE org_id = '${ORG_ALFA}';`);
  check("C8.22 banco: cada parecer traz a governança usada (teste_sintetico) e o estado D9", /inconclusiva:teste_sintetico:aprovado_para_piloto/.test(dbVerdicts) && /meta_atingida:teste_sintetico:aprovado_para_piloto/.test(dbVerdicts) && /meta_nao_atingida:teste_sintetico:aprovado_para_piloto/.test(dbVerdicts), dbVerdicts);
  const after = await eff.loadEfficacyForSession({ accessToken: alfa });
  const byItem = after.ok ? Object.fromEntries(after.items.map((i) => [i.itemId, i])) : {};
  check("C8.23 estados: A meta atingida · B meta não atingida · C inconclusiva", byItem[A]?.state === "meta_atingida" && byItem[B]?.state === "meta_nao_atingida" && byItem[C]?.state === "inconclusiva");
  check("C8.24 atribuição causal continua 'não avaliada' nos três pareceres", [A, B, C].every((id) => byItem[id]?.verdict?.attribution.status === "nao_avaliada"));
  check("C8.25 item sobre leitura publicada sem publicação posterior: baseline resolvido na leitura, nenhum ciclo candidato, sem cálculo e sem valor gravado", byItem[C]?.assessment === null && byItem[C]?.observations.length === 0 && byItem[C]?.registered?.baselineValue === null && byItem[C]?.published?.baseline.state === "resolved" && byItem[C]?.published?.observationCycles.length === 0);
  // Pareceres são append-only: um novo parecer vira novo registro; o mais recente vale e o anterior permanece.
  const again = await vd({ accessToken: revisora, itemId: C, verdict: "inconclusiva", evidenceGrade: "descritiva", reason: "Segunda análise fictícia: continua sem resolução protegida do valor." });
  const afterAgain = await eff.loadEfficacyForSession({ accessToken: alfa });
  const latestC = afterAgain.ok ? afterAgain.items.find((i) => i.itemId === C)?.verdict : null;
  check("C8.26 pareceres são append-only: o novo prevalece, o anterior continua no banco", again.ok && again.accepted === true && (await psql(`SELECT COUNT(*) FROM public.efficacy_verdicts v JOIN public.efficacy_protocols p ON p.id = v.protocol_id WHERE p.item_id = '${C}';`)) === "2" && latestC?.sequence === 2 && !!latestC?.supersedesId && !!latestC?.reason.startsWith("Segunda análise") && byItem[A]?.state === "meta_atingida");

  console.log("\n── 9 · Aprendizagem ligada à ação (R7) ──");
  const catalog = await edu.loadEducationForSession({ accessToken: alfa });
  check("R7.1 catálogo: curadoria pendente (D10), 0 aprovados, conteúdo de TESTE identificado", catalog.ok && catalog.catalog.approvedCount === 0 && catalog.catalog.curationDecision === "D10" && catalog.catalog.testVisible === true && catalog.byFactor.bem_estar?.[0]?.status === "TESTE");
  const linked = await loop.recordFibtActionEvidence({ accessToken: alfa, itemId: A, scope: "aprendizagem", content: "Pauta curta ajudou o turno", occurredOn: today, contentId: "TESTE-bem_estar-001" });
  const wrongFactor = await loop.recordFibtActionEvidence({ accessToken: alfa, itemId: A, scope: "aprendizagem", content: "Conteúdo de outro fator", occurredOn: today, contentId: "TESTE-satisfacao_empresa-001" });
  const execWithContent = await loop.recordFibtActionEvidence({ accessToken: alfa, itemId: A, scope: "execucao", content: "Execução com vínculo indevido", occurredOn: today, contentId: "TESTE-bem_estar-001" });
  check("R7.2 aprendizagem vincula conteúdo do MESMO fator; outro fator e execução são recusados", linked.ok && linked.accepted === true && wrongFactor.ok && !wrongFactor.accepted && wrongFactor.reason === "content_not_available" && execWithContent.ok && !execWithContent.accepted && execWithContent.reason === "content_link_only_for_learning");
  const stored = await psql(`SELECT content_ref FROM public.evidence_records WHERE item_id = '${A}' AND evidence_kind = 'aprendizagem' ORDER BY created_at DESC LIMIT 1;`);
  check("R7.3 vínculo guardado no ledger existente (sem armazenamento novo)", stored.startsWith("[conteudo:TESTE-bem_estar-001@0.0.1-teste] "), stored);
  const loopNow = await loop.loadFibtActionLoop({ accessToken: alfa });
  const plan = loopNow.ok ? loopNow.plans.find((p) => p.actions.some((a) => a.id === A)) : undefined;
  const actionA = plan?.actions.find((a) => a.id === A);
  check("R7.4 execução e aprendizagem permanecem separadas na visão da ação", !!actionA && actionA.evidence.execution.length === 1 && actionA.evidence.learning.length === 2);
  check("R7.5 vincular conteúdo não altera dimensão nem eficácia", !!actionA && actionA.dimension.status === "mapping_pending" && byItem[A]?.state === "meta_atingida");

  console.log("\n── 10 · Linha do tempo e resumo de acompanhamento (R7) ──");
  if (plan && actionA && after.ok) {
    const timeline = buildActionTimeline(actionA, plan, byItem[A] ?? null, parseContentRef);
    const kinds = new Set(timeline.map((e) => e.kind));
    const sorted = timeline.every((e, i) => i === 0 || Date.parse(timeline[i - 1]!.at) <= Date.parse(e.at));
    check("R7.6 linha do tempo: origem, ativação, estado, execução, aprendizagem e avaliação", ["priority_origin", "plan_activated", "status_change"].every((k) => kinds.has(k as never)) && timeline.length >= 7, [...kinds].join(","));
    check("R7.7 linha do tempo em ordem cronológica e com o conteúdo de TESTE identificado", sorted && timeline.some((e) => e.content?.contentId === "TESTE-bem_estar-001" && e.test === true));
    const summary = summarizePlan(plan, after.items.filter((i) => plan.actions.some((a) => a.id === i.itemId)));
    check("R7.8 resumo: 3 ações, 3 protocolos registrados, avaliações 1/1/1, nenhuma pendente", summary.actions === 3 && summary.protocols.registered === 3 && summary.evaluations.meta_atingida === 1 && summary.evaluations.meta_nao_atingida === 1 && summary.evaluations.inconclusiva === 1 && summary.evaluationsPending === 0, JSON.stringify(summary));
    check("R7.9 encerramento operacional NÃO é inferido enquanto houver ação em andamento", summary.operationallyFinished === false && summary.byStatus.concluida === 1);
  } else {
    check("R7.6 plano e ação carregados", false);
  }

  console.log("\n── 11 · Governança aplicada (R8) ──");
  const g = await gov.loadGovernanceForSession({ accessToken: alfa });
  check("R8.1 registro: 16 entradas, todas em proposta; ninguém aprovado", g.ok && g.entries.length === 16 && g.counts.proposta === 16 && g.counts.aprovado_para_piloto === 0 && g.counts.validado_para_uso_definido === 0);
  check("R8.2 RH_ADMIN sem autoridade configurada: aprovação indisponível com motivo", g.ok && g.authority.canApprove === false && g.authority.configured === false && !!g.authority.reason);
  const prepNo = await gov.prepareGovernanceDecisionForSession({ accessToken: alfa, entryId: "D9", toState: "em_revisao", owner: "Responsável fictício", reviewer: "Revisor fictício" });
  check("R8.3 preparar decisão sem autoridade é recusado (authority_unavailable)", prepNo.ok && !prepNo.accepted && prepNo.reason === "authority_unavailable");
  process.env.VITALOS_IVO_METHOD_AUTHORITY_USER_IDS = reviewerId;
  const prepAdminStill = await gov.prepareGovernanceDecisionForSession({ accessToken: alfa, entryId: "D9", toState: "em_revisao", owner: "Responsável fictício", reviewer: "Revisor fictício" });
  const prepOk = await gov.prepareGovernanceDecisionForSession({ accessToken: revisora, entryId: "D9", toState: "em_revisao", owner: "Responsável fictício", reviewer: "Revisor fictício" });
  check("R8.4 com autoridade configurada, RH_ADMIN comum continua sem poder; a autoridade prepara", prepAdminStill.ok && !prepAdminStill.accepted && prepOk.ok && prepOk.accepted === true && prepOk.entry.state === "em_revisao" && prepOk.audit.test === true);
  const prepPilot = await gov.prepareGovernanceDecisionForSession({ accessToken: revisora, entryId: "D9", toState: "aprovado_para_piloto", owner: "Responsável fictício", reviewer: "Revisor fictício" });
  check("R8.5 aprovar sem transição válida, evidência e critérios é recusado", prepPilot.ok && !prepPilot.accepted && prepPilot.reason === "decision_invalid");
  delete process.env.VITALOS_IVO_METHOD_AUTHORITY_USER_IDS;
  const registryHashAfter = createHash("sha256").update(readFileSync(REGISTRY_FILE)).digest("hex");
  check("R8.6 preparar NÃO grava: o registro canônico permanece idêntico e D9 continua em proposta", registryHashBefore === registryHashAfter && getGovernanceEntry("D9")?.state === "proposta" && getGovernanceEntries().every((e) => e.state === "proposta"));

  console.log("\n── 11b · PI-14 — leitura publicada de OUTRO ciclo, resolvida no servidor (D9 de teste onde há parecer conclusivo) ──");
  const alfaAdminUser = users.find((u) => u.key === "alfa_admin")!;
  const hist = await ensureHistoricWaves({
    orgId: ORG_ALFA,
    adminEmail: alfaAdminUser.email,
    adminPassword: alfaAdminUser.password,
    apiUrl: API,
    publishableKey: ANON,
    mainCycleKey,
    psql,
  });
  const readOf = async (waveId?: string) => {
    const r = await q2.loadIvoQ2ReadingForSession({ accessToken: alfa, waveId });
    return r.ok && r.state === "ready" ? r.view : null;
  };
  const meanOf = (v: Awaited<ReturnType<typeof readOf>>, factor: string) => v?.sectors.find((s) => s.key.toLowerCase() === "operacoes")?.factors?.find((f) => f.id === factor)?.mean ?? null;
  const baseView = await readOf(hist.base.waveId);
  const pendView = await readOf(hist.pendente.waveId);
  const protView = await readOf(hist.protegida.waveId);
  const latestView = await readOf();
  const baseMean = meanOf(baseView, "bem_estar");
  const mainMean = meanOf(mainReady, "bem_estar");
  check(
    "PI14.1 ondas históricas pelo mecanismo do produto: ciclos distintos e anteriores; a onda principal continua a mais recente",
    baseView?.cycleKey === hist.base.cycleKey && pendView?.cycleKey === hist.pendente.cycleKey && protView?.cycleKey === hist.protegida.cycleKey && latestView?.wave.id === mainReady.wave.id && new Set([hist.base.cycleKey, hist.pendente.cycleKey, hist.protegida.cycleKey, mainCycleKey]).size === 4,
    JSON.stringify([hist.base.cycleKey, hist.pendente.cycleKey, hist.protegida.cycleKey, mainCycleKey]),
  );
  const pendSector = pendView?.sectors.find((s) => s.key.toLowerCase() === "operacoes");
  const protSector = protView?.sectors.find((s) => s.key.toLowerCase() === "operacoes");
  check("PI14.2 estados reais: base publicada com valor; lote pendente e setor protegido SEM número", typeof baseMean === "number" && typeof mainMean === "number" && pendSector?.group === "pending_publication" && pendSector.factors === null && protSector?.group === "suppressed" && protSector.factors === null);
  const mainSector = mainReady.sectors.find((s) => s.key.toLowerCase() === "operacoes");
  const mainPublishedOn = todayInSaoPaulo(new Date(mainSector!.publishedAt!));

  // Ação herdada da onda BASE (plano do ciclo histórico), criada pelo mecanismo do produto.
  const { D, E } = await ensureHistoricPlan(loop, alfa, hist, today);
  const dir = (mainMean ?? 0) >= (baseMean ?? 0) ? "aumentar" : "diminuir";
  const allRules = { sameCohort: true, sameInstrumentVersion: true, sameCalculationVersion: true };
  const pubFields = complete({
    objective: "Verificar, na próxima leitura publicada do mesmo setor, a meta fictícia do fator (critério de demonstração)",
    indicatorLabel: "Fator Bem-Estar — leitura publicada (referência)",
    indicatorOrigin: "leitura_publicada",
    unit: "escala 0–4",
    direction: dir,
    baselineValue: null,
    baselineObservedOn: dayFrom(mainPublishedOn, -31),
    baselinePopulation: "Setor Operações (fictício)",
    baselineSource: "Leitura publicada FIB-T que originou a ação",
    targetKind: "numerico",
    // Meta fictícia a 0,013 da leitura posterior (alcançada por construção, só para provar o caminho);
    // nunca igual ao valor publicado, para a prova de 'nenhuma cópia' não ser contaminada pelo próprio protocolo.
    targetValue: Number((dir === "aumentar" ? (mainMean as number) - 0.013 : (mainMean as number) + 0.013).toFixed(3)),
    meaningfulDifference: null,
    windowStart: dayFrom(mainPublishedOn, -30),
    windowEnd: dayFrom(mainPublishedOn, 60),
    source: "Próxima leitura publicada FIB-T do mesmo recorte",
    comparisonRule: allRules,
  });
  const savedD = await eff.saveEfficacyDraft({ accessToken: alfa, itemId: D, fields: pubFields as never, useSourceAsBaseline: true });
  const regD = await eff.registerEfficacyProtocol({ accessToken: alfa, itemId: D });
  check("PI14.3 protocolo sobre leitura publicada: referência derivada da ação (onda-fonte, ciclo histórico), sem valor", savedD.ok && savedD.accepted === true && regD.ok && regD.accepted === true, JSON.stringify([savedD, regD]));
  const refD = await psql(`SELECT (baseline_value IS NULL)::TEXT || '|' || (baseline_ref ->> 'cycleKey') || '|' || (baseline_ref ->> 'cohortKey') FROM public.efficacy_protocols WHERE item_id = '${D}' AND status = 'registered';`);
  check("PI14.4 o banco guarda só a referência do ciclo-fonte (baseline_value nulo)", refD.startsWith(`true|${hist.base.cycleKey}|`), refD);

  const viewD0 = await eff.loadEfficacyForSession({ accessToken: alfa });
  const itemD0 = viewD0.ok ? viewD0.items.find((i) => i.itemId === D) : undefined;
  check("PI14.5 a leitura resolve a linha de base pela publicação e lista os ciclos posteriores candidatos (pendente, protegido, principal)", itemD0?.published?.baseline.state === "resolved" && Math.abs((itemD0.published.baseline as { value: number }).value - (baseMean as number)) < 1e-9 && JSON.stringify(itemD0.published.observationCycles.map((c) => c.cycleKey)) === JSON.stringify([hist.pendente.cycleKey, hist.protegida.cycleKey, mainCycleKey]), JSON.stringify(itemD0?.published));

  const tryCycle = (cycleKey: string) => eff.recordEfficacyObservation({ accessToken: alfa, itemId: D, cycleKey });
  const unavailable = async (cycleKey: string, reason: string) => {
    const r = await tryCycle(cycleKey);
    return r.ok && !r.accepted && r.reason === "published_reading_unavailable" && JSON.stringify(r.errors) === JSON.stringify([reason]) && !/\d\.\d/.test(r.message);
  };
  const beyond = formatCycleKey(shiftCycle(parseCycleKey(mainCycleKey)!.cycle, -2));
  check("PI14.6 lote pendente ⇒ 'not_published'; setor protegido ⇒ 'suppressed'; ciclo sem onda ⇒ 'cycle_without_wave' — nada gravado, sem número", (await unavailable(hist.pendente.cycleKey, "not_published")) && (await unavailable(hist.protegida.cycleKey, "suppressed")) && (await unavailable(beyond, "cycle_without_wave")) && (await psql(`SELECT COUNT(*) FROM public.efficacy_observations WHERE org_id = '${ORG_ALFA}' AND ref IS NOT NULL;`)) === "0");
  const same = await tryCycle(hist.base.cycleKey);
  const older = await tryCycle(formatCycleKey(shiftCycle(parseCycleKey(hist.base.cycleKey)!.cycle, 1)));
  const typed = await eff.recordEfficacyObservation({ accessToken: alfa, itemId: D, observedOn: today, value: 3.9 });
  check("PI14.7 mesmo ciclo da linha de base, ciclo anterior e valor digitado são recusados antes de consultar a publicação", same.ok && !same.accepted && same.reason === "same_cycle_as_baseline" && older.ok && !older.accepted && older.reason === "cycle_not_after_baseline" && typed.ok && !typed.accepted && typed.reason === "cycle_required");
  // Isolamento: outra organização não observa a ação da Alfa nem resolve a onda da Alfa.
  const betaObserve = await eff.recordEfficacyObservation({ accessToken: beta, itemId: D, cycleKey: mainCycleKey });
  const { resolvePublishedReading } = await import("../src/lib/ivo/published-reading.server");
  const betaResolve = await resolvePublishedReading({ orgId: ORG_BETA, cohortKey: "operacoes", cycleKey: hist.base.cycleKey, instrumentVersion: "1.0.0", calculationVersion: "fibt-manifest/1.0.0", factorId: "bem_estar", waveId: hist.base.waveId });
  check("PI14.8 Beta não observa a ação da Alfa e o resolvedor, com a organização da Beta, não alcança a onda da Alfa", betaObserve.ok && !betaObserve.accepted && betaObserve.reason === "item_not_found" && betaResolve.state === "unavailable" && betaResolve.reason === "wave_not_found");

  // Caminho feliz: observa a leitura PUBLICADA do ciclo principal.
  const obsD = await tryCycle(mainCycleKey);
  check("PI14.9 leitura publicada elegível do ciclo principal é observada (referência + data da publicação)", obsD.ok && obsD.accepted === true, JSON.stringify(obsD));
  const rowD = await psql(`SELECT COALESCE(value::TEXT, 'NULL') || '|' || observed_on::TEXT || '|' || (ref ->> 'cycleKey') || '|' || (SELECT count(*) FROM jsonb_object_keys(ref)) FROM public.efficacy_observations WHERE org_id = '${ORG_ALFA}' AND ref IS NOT NULL;`);
  check("PI14.10 banco: value nulo, data do fato = data da publicação, exatamente 5 chaves de referência", rowD === `NULL|${mainPublishedOn}|${mainCycleKey}|5`, rowD);
  const [r1, r2] = await Promise.all([tryCycle(mainCycleKey), tryCycle(mainCycleKey)]);
  check("PI14.11 reenvio/corrida da mesma leitura: continua UMA observação e ambos os envios são reconhecidos", r1.ok && r1.accepted && r2.ok && r2.accepted && (await psql(`SELECT COUNT(*) FROM public.efficacy_observations WHERE org_id = '${ORG_ALFA}' AND ref IS NOT NULL;`)) === "1");
  // D9 continua mandando: resolver não aprova eficácia.
  delete process.env.VITALOS_IVO_TEST_GOVERNANCE;
  const d9Off = await vd({ accessToken: revisora, itemId: D, verdict: "meta_atingida", evidenceGrade: "pre_pos" });
  process.env.VITALOS_IVO_TEST_GOVERNANCE = D9_TEST;
  check("PI14.12 com D9 em proposta o parecer conclusivo sobre a leitura resolvida é recusado (governance_pending)", d9Off.ok && !d9Off.accepted && d9Off.reason === "governance_pending");
  const viewD1 = await eff.loadEfficacyForSession({ accessToken: alfa });
  const itemD1 = viewD1.ok ? viewD1.items.find((i) => i.itemId === D) : undefined;
  const obsIdD = itemD1?.observations[0]?.id ?? "";
  const resolvedObs = itemD1?.published?.observations[obsIdD];
  const delta = (mainMean as number) - (baseMean as number);
  const signed = dir === "aumentar" ? delta : -delta;
  const expectedChange = signed > 0 ? "melhorou" : signed < 0 ? "piorou" : "sem_mudanca";
  check("PI14.13 a visão resolve os DOIS valores na leitura e calcula a mudança; nada disso foi gravado", resolvedObs?.state === "resolved" && Math.abs((resolvedObs as { value: number }).value - (mainMean as number)) < 1e-9 && itemD1?.assessment?.observedChange === expectedChange && itemD1?.assessment?.targetReached === true && itemD1?.assessment?.comparable === true, JSON.stringify(itemD1?.assessment));
  const verdictD = await vd({ accessToken: revisora, itemId: D, verdict: "meta_atingida", evidenceGrade: "pre_pos", reason: "Critérios fictícios: meta = leitura publicada posterior (alcançada por construção)." });
  check("PI14.14 FLUXO COMPLETO: parecer conclusivo (D9 de teste) sobre leitura publicada resolvida pelo servidor", verdictD.ok && verdictD.accepted === true, JSON.stringify(verdictD));
  const dbD = await psql(`SELECT v.verdict || '|' || v.observed_change || '|' || v.target_reached::TEXT || '|' || v.governance_source FROM public.efficacy_verdicts v JOIN public.efficacy_protocols p ON p.id = v.protocol_id WHERE p.item_id = '${D}';`);
  check("PI14.15 o parecer grava só o derivado (mudança/meta) e a governança usada — nenhum valor", dbD === `meta_atingida|${expectedChange}|true|teste_sintetico`, dbD);
  const rawC8 = await psql(`SELECT COALESCE(json_agg(t), '[]')::TEXT FROM (SELECT to_jsonb(p) AS r FROM public.efficacy_protocols p WHERE item_id = '${D}' UNION ALL SELECT to_jsonb(o) FROM public.efficacy_observations o JOIN public.efficacy_protocols p ON p.id = o.protocol_id WHERE p.item_id = '${D}' UNION ALL SELECT to_jsonb(v) FROM public.efficacy_verdicts v JOIN public.efficacy_protocols p ON p.id = v.protocol_id WHERE p.item_id = '${D}') t;`);
  const tokenOf = (n: number) => new RegExp(`(?<![\\d.])${String(n).replace(".", "\\.")}(?!\\d)`);
  check("PI14.16 nenhuma cópia dos valores publicados (linha de base e observada) nas tabelas C8", !tokenOf(baseMean as number).test(rawC8) && !tokenOf(mainMean as number).test(rawC8));

  console.log("\n── 11c · Regra do parecer vigente: cadeia imutável, substituição, concorrência e reenvio (banco real) ──");
  const measuredE = complete({ indicatorLabel: "Índice fictício de clareza de metas (0–100)", baselineValue: 50, targetValue: 60, meaningfulDifference: 5 });
  await eff.saveEfficacyDraft({ accessToken: alfa, itemId: E, fields: measuredE as never });
  const regE = await eff.registerEfficacyProtocol({ accessToken: alfa, itemId: E });
  const obsE = await eff.recordEfficacyObservation({ accessToken: alfa, itemId: E, observedOn: today, value: 62 });
  check("CH.1 protocolo e observação da ação de cadeia registrados (critérios fictícios: base 50, meta 60, observado 62)", regE.ok && regE.accepted === true && obsE.ok && obsE.accepted === true);
  const v1 = await vd({ accessToken: revisora, itemId: E, verdict: "meta_atingida", evidenceGrade: "pre_pos" });
  check("CH.2 primeiro parecer: sequência 1, sem substituído", v1.ok && v1.accepted === true && (await psql(`SELECT v.sequence || '|' || COALESCE(v.supersedes_id::TEXT, 'NULL') FROM public.efficacy_verdicts v JOIN public.efficacy_protocols p ON p.id = v.protocol_id WHERE p.item_id = '${E}';`)) === "1|NULL");
  const currentE = async () => {
    const r = await eff.loadEfficacyForSession({ accessToken: alfa });
    return r.ok ? r.items.find((i) => i.itemId === E) : undefined;
  };
  const e1 = await currentE();
  const stale = await eff.recordEfficacyVerdict({ accessToken: terceiro, itemId: E, verdict: "inconclusiva", evidenceGrade: "descritiva", reason: "Baseado no estado que eu via antes da emissão", requestId: randomUUID(), expectedVerdictId: null });
  const noReason = await eff.recordEfficacyVerdict({ accessToken: terceiro, itemId: E, verdict: "inconclusiva", evidenceGrade: "descritiva", requestId: randomUUID(), expectedVerdictId: e1!.verdict!.id });
  const author = await eff.recordEfficacyVerdict({ accessToken: alfa, itemId: E, verdict: "inconclusiva", evidenceGrade: "descritiva", reason: "A autora do protocolo tenta substituir", requestId: randomUUID(), expectedVerdictId: e1!.verdict!.id });
  check("CH.3 substituir sem ter lido o vigente, sem motivo, ou sendo a autora do protocolo: recusado e nada gravado", stale.ok && !stale.accepted && stale.reason === "verdict_conflict" && noReason.ok && !noReason.accepted && noReason.reason === "replacement_needs_reason" && author.ok && !author.accepted && author.reason === "reviewer_not_independent" && (await psql(`SELECT COUNT(*) FROM public.efficacy_verdicts v JOIN public.efficacy_protocols p ON p.id = v.protocol_id WHERE p.item_id = '${E}';`)) === "1");
  // CORRIDA REAL: duas pessoas distintas, ambas viram o parecer 1 e enviam ao mesmo tempo.
  const race = await Promise.all(
    [revisora, terceiro].map((token, i) =>
      eff.recordEfficacyVerdict({ accessToken: token, itemId: E, verdict: "inconclusiva", evidenceGrade: "descritiva", reason: `Substituição concorrente ${i + 1}: dado de origem reaberto`, requestId: randomUUID(), expectedVerdictId: e1!.verdict!.id }),
    ),
  );
  const won = race.filter((r) => r.ok && r.accepted);
  const lost = race.filter((r) => r.ok && !r.accepted && r.reason === "verdict_conflict");
  const chain2 = await psql(`SELECT string_agg(sequence::TEXT, ',' ORDER BY sequence) FROM public.efficacy_verdicts v JOIN public.efficacy_protocols p ON p.id = v.protocol_id WHERE p.item_id = '${E}';`);
  check("CH.4 CORRIDA REAL: dois revisores substituem o mesmo vigente ao mesmo tempo — um grava, o outro recebe conflito; cadeia 1,2", won.length === 1 && lost.length === 1 && chain2 === "1,2", JSON.stringify(race));
  const e2 = await currentE();
  check("CH.5 o vigente é o da sequência 2, aponta o anterior e o parecer 1 segue no histórico como substituído", e2?.verdict?.sequence === 2 && e2.verdict.supersedesId === e1!.verdict!.id && e2.verdictHistory.map((v) => [v.sequence, v.current].join(":")).join(",") === "1:false,2:true");
  // REENVIO concorrente do MESMO pedido (duplo clique / rede): um só parecer; o outro envio é reconhecido.
  const sameRequest = { accessToken: terceiro, itemId: E, verdict: "inconclusiva" as const, evidenceGrade: "descritiva" as const, reason: "Revisão reabriu a fonte da medida: parecer suspenso até nova rodada", requestId: randomUUID(), expectedVerdictId: e2!.verdict!.id };
  const twin = await Promise.all([eff.recordEfficacyVerdict(sameRequest), eff.recordEfficacyVerdict(sameRequest)]);
  const refused = twin.filter((r) => r.ok && !r.accepted);
  const chain3 = await psql(`SELECT string_agg(sequence::TEXT, ',' ORDER BY sequence) FROM public.efficacy_verdicts v JOIN public.efficacy_protocols p ON p.id = v.protocol_id WHERE p.item_id = '${E}';`);
  check("CH.6 REENVIO CONCORRENTE do mesmo pedido: uma única linha (cadeia 1,2,3); nenhum envio é recusado", twin.every((r) => r.ok && r.accepted) && refused.length === 0 && chain3 === "1,2,3", JSON.stringify(twin));
  const replayLater = await eff.recordEfficacyVerdict(sameRequest);
  const reused = await eff.recordEfficacyVerdict({ ...sameRequest, accessToken: revisora });
  check("CH.7 reenvio posterior devolve o mesmo parecer (replayed); a mesma chave por outra pessoa é recusada", replayLater.ok && replayLater.accepted === true && replayLater.replayed === true && reused.ok && !reused.accepted && reused.reason === "request_id_reused");
  const e3 = await currentE();
  check("CH.8 vigente = sequência 3 (inconclusiva), histórico completo e imutável; o estado da avaliação acompanha o vigente", e3?.verdict?.sequence === 3 && e3.verdict.verdict === "inconclusiva" && e3.verdictHistory.length === 3 && e3.state === "inconclusiva");
  const immutable = await (async () => {
    const { supabaseAdmin } = await import("../src/integrations/supabase/client.server");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const admin = supabaseAdmin as any;
    const upd = await admin.from("efficacy_verdicts").update({ reason: "forçado" }).eq("id", e3!.verdict!.id);
    const del = await admin.from("efficacy_verdicts").delete().eq("id", e1!.verdict!.id);
    return !!upd.error && !!del.error;
  })();
  check("CH.9 nenhum papel de aplicação edita ou apaga parecer (nem service_role)", immutable);

  console.log("\n── 12 · Isolamento Alfa × Beta e permissões ──");
  const betaView = await eff.loadEfficacyForSession({ accessToken: beta });
  check("ISO.1 Beta carrega C8 vazio (nada da Alfa)", betaView.ok && betaView.items.length === 0);
  const betaWrites = await Promise.all([
    eff.saveEfficacyDraft({ accessToken: beta, itemId: A, fields: { objective: "invasão" } }),
    eff.registerEfficacyProtocol({ accessToken: beta, itemId: A }),
    eff.recordEfficacyObservation({ accessToken: beta, itemId: A, observedOn: today, value: 1 }),
    vd({ accessToken: beta, itemId: B, verdict: "inconclusiva", evidenceGrade: "descritiva", reason: "invasão de teste" }),
    eff.startEfficacyRevision({ accessToken: beta, itemId: A }),
  ]);
  check("ISO.2 Beta não escreve C8 em item da Alfa (item_not_found)", betaWrites.every((r) => r.ok && !r.accepted && r.reason === "item_not_found"));
  const memberView = await eff.loadEfficacyForSession({ accessToken: membro });
  const noSession = await eff.loadEfficacyForSession({});
  check("ISO.3 membro sem papel administrativo e sessão ausente são recusados", !memberView.ok && memberView.category === "forbidden" && !noSession.ok && noSession.category === "unauthenticated");
  const tables = ["efficacy_protocols", "efficacy_observations", "efficacy_verdicts"];
  const betaRest = await Promise.all(tables.map((t) => rest(`/${t}?org_id=eq.${ORG_ALFA}&select=id`, beta)));
  const alfaRest = await Promise.all(tables.map((t) => rest(`/${t}?select=id`, alfa)));
  const dbCounts = await Promise.all(tables.map(async (t) => Number(await psql(`SELECT COUNT(*) FROM public.${t} WHERE org_id = '${ORG_ALFA}';`))));
  check("ISO.4 RLS via PostgREST: JWT da Beta lê 0 linhas da Alfa; JWT da Alfa lê exatamente as suas (contagem do banco)", betaRest.every((r) => rowsOf(r).length === 0) && alfaRest.every((r, i) => rowsOf(r).length === dbCounts[i] && dbCounts[i]! > 0), JSON.stringify([alfaRest.map((r) => rowsOf(r).length), dbCounts]));
  const direct = await Promise.all([
    rest("/efficacy_protocols", alfa, { method: "POST", body: JSON.stringify({ org_id: ORG_ALFA, item_id: A, revision: 9, status: "draft", created_by: reviewerId }) }),
    rest(`/efficacy_protocols?item_id=eq.${A}`, alfa, { method: "PATCH", body: JSON.stringify({ objective: "direto" }) }),
    rest(`/efficacy_protocols?item_id=eq.${A}`, alfa, { method: "DELETE" }),
    rest("/efficacy_verdicts", alfa, { method: "POST", body: JSON.stringify({ org_id: ORG_ALFA, verdict: "meta_atingida" }) }),
    rest("/efficacy_observations", alfa, { method: "POST", body: JSON.stringify({ org_id: ORG_ALFA, value: 1 }) }),
  ]);
  check("ISO.5 escrita direta pelo cliente (POST/PATCH/DELETE) é negada, até para a org dona", direct.every((r) => denied(r.status)), JSON.stringify(direct.map((r) => r.status)));
  const anonRest = await rest("/efficacy_protocols?select=id", null);
  check("ISO.6 anon não lê o C8", denied(anonRest.status) || rowsOf(anonRest).length === 0);
  const allJson = await psql(`SELECT COALESCE(json_agg(t), '[]')::TEXT FROM (SELECT to_jsonb(p) AS r FROM public.efficacy_protocols p UNION ALL SELECT to_jsonb(o) FROM public.efficacy_observations o UNION ALL SELECT to_jsonb(v) FROM public.efficacy_verdicts v) t;`);
  check("ISO.7 tabelas C8 não carregam tokens de sessão nem respostas individuais", !allJson.includes(alfa) && !allJson.includes(revisora) && !allJson.includes("answers") && !allJson.includes("item_means"));

  writeFileSync(C8_STATE, JSON.stringify({ A, B, C, D, E, reviewerId, baseMean, mainMean, baseCycle: hist.base.cycleKey, mainCycle: mainCycleKey }));
}

// ── Fase READ (processo novo) ───────────────────────────────────────────────
async function readPhase(): Promise<void> {
  const eff = await import("../src/lib/ivo/efficacy-protocol.server");
  const loop = await import("../src/lib/ivo/fibt-action-loop.server");
  const edu = await import("../src/lib/ivo/ivo-education.server");
  const { buildActionTimeline, summarizePlan } = await import("../src/lib/ivo/action-follow-up");
  const { parseContentRef } = await import("../src/lib/ivo/content-ref");
  const { supabaseAdmin } = await import("../src/integrations/supabase/client.server");
  const saved = JSON.parse(readFileSync(C8_STATE, "utf8")) as { A: string; B: string; C: string; D?: string; E?: string; baseMean?: number; mainMean?: number };
  const { A, B, C } = saved;
  const alfa = await signIn("alfa_admin");
  const beta = await signIn("beta_admin");

  console.log("\n── 13 · Persistência após recarregar (processo novo, sem override de teste) ──");
  const view = await eff.loadEfficacyForSession({ accessToken: alfa });
  const items = view.ok ? Object.fromEntries(view.items.map((i) => [i.itemId, i])) : {};
  check("C8.P1 protocolos e pareceres reaparecem com os mesmos estados", items[A]?.state === "meta_atingida" && items[B]?.state === "meta_nao_atingida" && items[C]?.state === "inconclusiva");
  check("C8.P2 observações persistidas; sobre leitura publicada não há valor", items[A]?.observations[0]?.value === CRITERIOS.favoravel.observado && items[B]?.observations[0]?.value === CRITERIOS.desfavoravel.observado && items[C]?.observations.length === 0);
  check("C8.P3 pareceres continuam identificados como TESTE SINTÉTICO (fonte gravada no banco)", [A, B, C].every((id) => items[id]?.verdict?.governance.source === "teste_sintetico"));
  check("C8.P4 sem override, o gate volta a D9 'proposta' e nenhum parecer novo conclusivo seria aceito", view.ok && view.governance.conclusiveAllowed === false && view.governance.source === "registro_canonico" && view.governance.state === "proposta");
  check("C8.P5 nenhum rascunho aberto; revisão vigente = 1 nos três", [A, B, C].every((id) => items[id]?.draft === null && items[id]?.registered?.revision === 1));
  const loopNow = await loop.loadFibtActionLoop({ accessToken: alfa });
  const plan = loopNow.ok ? loopNow.plans.find((p) => p.actions.some((a) => a.id === A)) : undefined;
  const actionA = plan?.actions.find((a) => a.id === A);
  const actionB = plan?.actions.find((a) => a.id === B);
  check("C8.P6 estado operacional da ação é independente da avaliação (A em execução · B concluída)", actionA?.status === "em_execucao" && actionB?.status === "concluida");
  check("R7.P1 aprendizagem vinculada reaparece com o conteúdo de TESTE; execução separada", !!actionA && actionA.evidence.execution.length === 1 && actionA.evidence.learning.some((e) => parseContentRef(e.content)?.contentId === "TESTE-bem_estar-001"));
  if (plan && actionA && view.ok) {
    const timeline = buildActionTimeline(actionA, plan, items[A] ?? null, parseContentRef);
    const summary = summarizePlan(plan, view.items.filter((i) => plan.actions.some((a) => a.id === i.itemId)));
    check("R7.P2 linha do tempo e resumo reconstruídos do banco", timeline.length >= 7 && summary.actions === 3 && summary.protocols.registered === 3 && summary.evaluationsPending === 0);
  }
  const catalog = await edu.loadEducationForSession({ accessToken: alfa });
  check("R7.P3 catálogo segue com curadoria pendente (0 aprovados)", catalog.ok && catalog.catalog.approvedCount === 0);

  // Integridade pelo caminho do servidor (service_role): registrado é imutável, sem DELETE.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const admin = supabaseAdmin as any;
  const upd = await admin.from("efficacy_protocols").update({ objective: "forçado" }).eq("id", items[A]?.registered?.id ?? "");
  const del = await admin.from("efficacy_verdicts").delete().eq("protocol_id", items[A]?.registered?.id ?? "");
  const updV = await admin.from("efficacy_verdicts").update({ reason: "forçado" }).eq("protocol_id", items[A]?.registered?.id ?? "");
  check("C8.P7 registrado/parecer: UPDATE e DELETE recusados pelo banco mesmo com service_role", !!upd.error && !!del.error && !!updV.error);

  const betaView = await eff.loadEfficacyForSession({ accessToken: beta });
  check("ISO.P1 Beta continua sem ver nada do C8 da Alfa", betaView.ok && betaView.items.length === 0);

  if (saved.D && saved.E && typeof saved.baseMean === "number" && typeof saved.mainMean === "number") {
    console.log("\n── 14 · PI-14 e cadeia de pareceres após recarregar (processo novo) ──");
    const d = items[saved.D];
    const obsId = d?.observations[0]?.id ?? "";
    const baseRes = d?.published?.baseline;
    const obsRes = d?.published?.observations[obsId];
    check(
      "PI14.P1 a referência é resolvida DE NOVO pela publicação (processo novo, sem D9 de teste): mesmos valores de antes, agora só na leitura",
      baseRes?.state === "resolved" && Math.abs(baseRes.value - saved.baseMean) < 1e-9 && obsRes?.state === "resolved" && Math.abs(obsRes.value - saved.mainMean) < 1e-9 && d?.state === "meta_atingida",
      JSON.stringify(d?.published),
    );
    check("PI14.P2 o parecer continua identificado como TESTE SINTÉTICO e ligado à observação de referência", d?.verdict?.governance.source === "teste_sintetico" && d.verdict.observationId === obsId && d.observations.length === 1 && d.observations[0]!.value === null);
    const raw = await psql(`SELECT COALESCE(json_agg(t), '[]')::TEXT FROM (SELECT to_jsonb(p) AS r FROM public.efficacy_protocols p WHERE item_id = '${saved.D}' UNION ALL SELECT to_jsonb(o) FROM public.efficacy_observations o JOIN public.efficacy_protocols p ON p.id = o.protocol_id WHERE p.item_id = '${saved.D}') t;`);
    const token = (n: number) => new RegExp(`(?<![\\d.])${String(n).replace(".", "\\.")}(?!\\d)`);
    check("PI14.P3 o banco continua sem nenhuma cópia dos valores publicados", !token(saved.baseMean).test(raw) && !token(saved.mainMean).test(raw));
    const e = items[saved.E];
    check(
      "CH.P1 cadeia de pareceres persistida: vigente = sequência 3 (inconclusiva); histórico 1,2,3; cada um aponta o anterior",
      e?.verdict?.sequence === 3 && e.verdict.verdict === "inconclusiva" && e.verdictHistory.map((v) => v.sequence).join(",") === "1,2,3" && e.verdictHistory.every((v, i) => (i === 0 ? v.supersedesId === null : v.supersedesId === e.verdictHistory[i - 1]!.id)) && e.state === "inconclusiva",
    );
    const betaD = betaView.ok ? betaView.items.find((i) => i.itemId === saved.D || i.itemId === saved.E) : undefined;
    check("ISO.P2 Beta não vê a ação histórica nem sua cadeia", !betaD);
  }
}

const phase = process.argv[2];
try {
  if (phase === "write") await writePhase();
  else if (phase === "read") await readPhase();
  else {
    console.error("Use: bun run scripts/ivo-local-c8-proof.ts write|read (ou bun run demo:ivo:proof)");
    process.exit(2);
  }
} catch (error) {
  check(`exceção na fase ${phase}`, false, (error as Error).message);
}

const failed = results.filter((r) => !r.ok);
console.log(`\nfase=c8:${phase} · verificações=${results.length} · falhas=${failed.length}`);
process.exit(failed.length > 0 ? 1 : 0);

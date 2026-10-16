// Ondas FIB-T HISTÓRICAS FICTÍCIAS da Organização Alfa, só para a prova local de PI-14
// (resolução de leitura publicada de OUTRO ciclo). Usa os mesmos mecanismos do produto do
// provisionamento (createWaveAsAdmin → setor → link → captura → publicação canônica com o JWT
// do admin) e só depois ajusta `waves.created_at` NO BANCO LOCAL DESCARTÁVEL para que cada onda
// caia num trimestre anterior ao da onda principal. Assim a onda principal continua sendo a
// "mais recente" (a jornada R5/R6 não muda) e o ciclo de cada onda é o da leitura do produto.
//
//   base       ciclo −3 · Operações 9 respostas, PUBLICADA        → linha de base da ação de PI-14
//   pendente   ciclo −2 · Operações 6 respostas, lote PENDENTE    → "ainda não publicada"
//   protegida  ciclo −1 · Operações 3 respostas (< k=5)           → "protegida/suprimida"
//   principal  ciclo  0 · a onda da demonstração (9 publicadas)   → a observação elegível
//
// Dados 100% sintéticos; nenhum host remoto: quem chama já verificou o alvo loopback.
import { parseCycleKey, formatCycleKey, type CycleRef } from "../src/domain/ivo/cycle-key";

export interface HistoricWave {
  waveId: string;
  cohortId: string;
  cycleKey: string;
  label: string;
}
export interface HistoricWaves {
  base: HistoricWave;
  pendente: HistoricWave;
  protegida: HistoricWave;
}

export interface HistoricWavesOptions {
  orgId: string;
  adminEmail: string;
  adminPassword: string;
  apiUrl: string;
  publishableKey: string;
  /** Ciclo da onda principal (AAAA-Tn). */
  mainCycleKey: string;
  psql: (sql: string) => Promise<string>;
}

const COHORT = { key: "operacoes", label: "Operações" } as const;

/** Desloca o ciclo `back` trimestres para trás (negativo = para frente). */
export function shiftCycle(cycle: CycleRef, back: number): CycleRef {
  const index = cycle.year * 4 + (cycle.quarter - 1) - back;
  return { year: Math.floor(index / 4), quarter: ((index % 4) + 1) as CycleRef["quarter"] };
}

/** Meio do trimestre, em UTC ao meio-dia (longe de fronteira de fuso). */
function midQuarterIso(cycle: CycleRef): string {
  const month = (cycle.quarter - 1) * 3 + 2;
  return `${cycle.year}-${String(month).padStart(2, "0")}-15T12:00:00.000Z`;
}

export async function ensureHistoricWaves(opts: HistoricWavesOptions): Promise<HistoricWaves> {
  const main = parseCycleKey(opts.mainCycleKey)?.cycle;
  if (!main) throw new Error(`ciclo principal ilegível: ${opts.mainCycleKey}`);
  const { supabaseAdmin } = await import("../src/integrations/supabase/client.server");
  const { createWaveAsAdmin } = await import("../src/lib/api/wave-admin.server");
  const { createWaveSectorAsAdmin, issueWaveSectorLinkAsAdmin, revokeWaveSectorLinkAsAdmin } = await import("../src/lib/survey/sector-operations-admin.server");
  const { captureSectorLinkResponse } = await import("../src/lib/survey/sector-link.server");
  const { getWaveSurvey } = await import("../src/mocks/survey-mock");
  const { SECTOR_RESPONSE_CONSENT_VERSION } = await import("../src/domain/survey/sector-response-consent");
  const { normalizeSectorKey } = await import("../src/lib/survey/sector-operations");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const admin = supabaseAdmin as any;

  const survey = getWaveSurvey("enterprise", "FIB-T");
  if (!survey || survey.items.length !== 32) throw new Error("catálogo FIB-T não tem 32 itens — abortado");
  const itemIds = survey.items.map((i: { id: string }) => i.id);
  const answers = (seed: number) => {
    let x = (seed * 2654435761) >>> 0;
    return itemIds.map((itemId: string) => {
      x = (x * 1103515245 + 12345) >>> 0;
      return { itemId, value: (x >>> 16) % 5 };
    });
  };

  const login = await fetch(`${opts.apiUrl}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: opts.publishableKey, "Content-Type": "application/json" },
    body: JSON.stringify({ email: opts.adminEmail, password: opts.adminPassword }),
  });
  if (!login.ok) throw new Error(`login do admin fictício falhou (HTTP ${login.status})`);
  const adminToken = String(((await login.json()) as { access_token: string }).access_token);

  const specs = [
    { slot: "base" as const, back: 3, responses: 9, publish: true, seed: 3000, label: "FIB-T Alfa · ciclo histórico A (TESTE)" },
    { slot: "pendente" as const, back: 2, responses: 6, publish: false, seed: 2000, label: "FIB-T Alfa · ciclo histórico B (TESTE)" },
    { slot: "protegida" as const, back: 1, responses: 3, publish: false, seed: 1000, label: "FIB-T Alfa · ciclo histórico C (TESTE)" },
  ];
  const out = {} as HistoricWaves;
  for (const spec of specs) {
    const cycle = shiftCycle(main, spec.back);
    const { data: existing } = await admin.from("waves").select("id").eq("org_id", opts.orgId).eq("label", spec.label).eq("instrument", "FIB_T").maybeSingle();
    let waveId: string;
    if (existing) {
      waveId = String(existing.id);
    } else {
      const created = await createWaveAsAdmin({ orgId: opts.orgId, instrument: "FIB_T", label: spec.label, inviteCount: spec.responses, distributionMode: "sector" });
      if ("error" in created) throw new Error(`onda histórica (${spec.slot}): ${created.error}`);
      waveId = created.waveId;
    }
    const sector = await createWaveSectorAsAdmin(opts.orgId, waveId, { key: COHORT.key, label: COHORT.label });
    if (!sector.created && !/Ja existe um setor/.test(sector.error)) throw new Error(`setor da onda ${spec.slot}: ${sector.error}`);
    const { data: row } = await admin.from("wave_cohorts").select("id").eq("wave_id", waveId).eq("key", normalizeSectorKey(COHORT.key)).maybeSingle();
    if (!row) throw new Error(`setor da onda ${spec.slot} não encontrado`);
    const cohortId = String(row.id);
    const { count } = await admin.from("wave_responses").select("id", { count: "exact", head: true }).eq("wave_id", waveId).eq("cohort_id", cohortId);
    if ((count ?? 0) === 0) {
      const { data: active } = await admin.from("sector_links").select("id").eq("wave_id", waveId).eq("sector_label", normalizeSectorKey(COHORT.key)).eq("status", "active");
      for (const link of (active ?? []) as Array<{ id: string }>) await revokeWaveSectorLinkAsAdmin(opts.orgId, waveId, link.id);
      const issued = await issueWaveSectorLinkAsAdmin(opts.orgId, waveId, { cohortKey: normalizeSectorKey(COHORT.key), expiresInDays: 30 });
      if (!issued.created) throw new Error(`link da onda ${spec.slot}: ${issued.error}`);
      for (let i = 0; i < spec.responses; i++) {
        const r = await captureSectorLinkResponse({ token: issued.token, answers: answers(spec.seed + i), consentVersion: SECTOR_RESPONSE_CONSENT_VERSION });
        if (!r.accepted) throw new Error(`resposta sintética recusada na onda ${spec.slot} (${r.reason})`);
      }
    } else if ((count ?? 0) !== spec.responses) {
      throw new Error(`onda ${spec.slot} com contagem inesperada (${count}) — estado parcial, abortado`);
    }
    if (spec.publish) {
      // Publicação canônica com o JWT do ADMIN (service_role não publica). Idempotente.
      const res = await fetch(`${opts.apiUrl}/rest/v1/rpc/aggregate_cohort_responses`, {
        method: "POST",
        headers: { apikey: opts.publishableKey, Authorization: `Bearer ${adminToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({ p_wave_id: waveId, p_cohort_id: cohortId }),
      });
      const rows = (await res.json()) as Array<{ visible: boolean }>;
      if (!Array.isArray(rows) || !rows[0]?.visible) throw new Error(`publicação canônica da onda ${spec.slot} não liberou o setor (HTTP ${res.status})`);
    }
    // Só o ciclo é ajustado (banco local descartável): a leitura do produto deriva o ciclo de waves.created_at.
    await opts.psql(`UPDATE public.waves SET created_at = '${midQuarterIso(cycle)}' WHERE id = '${waveId}' AND org_id = '${opts.orgId}';`);
    out[spec.slot] = { waveId, cohortId, cycleKey: formatCycleKey(cycle), label: spec.label };
  }
  return out;
}

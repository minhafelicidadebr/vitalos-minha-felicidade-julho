// Camada empírica REAL (W5). Autorização = a do Painel do Ciclo GRO (organização resolvida no
// servidor). Portas: só a onda COPSOQ ENCERRADA (status `sealed`) mais recente da organização da
// sessão; n ≥ 50 respondentes; a organização inteira (nenhum recorte, logo nada abaixo de k = 5).
// As respostas individuais são lidas com a chave de serviço, viram escores, entram no motor e morrem
// aqui: sai só o contrato `ImportanciaQ1`, com agregados por driver. Onda encerrada não muda, então
// não há diferença entre leituras sucessivas a explorar. Não importa fixture nem base sintética.
// Seguro apenas em .server.ts.
import { cycleOfInstant, formatCycleKey } from "@/domain/ivo/cycle-key";
import { inventarioComRt } from "@/engine/nr1/painel-gro-p3-engine";
import { PGR_MEASURES } from "@/mocks/pgr-nr1-mock";
import { readGroPanel, type GroRpcClient } from "./gro-records.server";
import { importanciaDeRespostas, lacunasDeAcoes, leituraReferencia, respondentScores, type ImportanciaQ1Outcome, type ScoringItem } from "./importancia-q1";
import { recordsFromRpc } from "./painel-gro.server";
import { authorizePainelGroAccess, type Q1AccessDeps } from "./q1-access.server";

type SurveyDef = { items: ScoringItem[]; scale: { min: number; max: number } };

export interface OndaEncerrada {
  id: string;
  sealedAt: string;
  packId: string;
}

export interface ImportanciaQ1Deps extends Q1AccessDeps {
  client?: GroRpcClient;
  now?: () => Date;
  /** Onda COPSOQ encerrada mais recente da organização (null se nenhuma). */
  latestSealedWave?: (orgId: string) => Promise<OndaEncerrada | null>;
  /** Respostas da onda (só `answers`) — lidas com a chave de serviço. */
  loadAnswers?: (waveId: string) => Promise<ReadonlyArray<{ answers: Readonly<Record<string, unknown>> }>>;
  /** Itens e escala do COPSOQ do pack da organização. */
  survey?: (packId: string) => SurveyDef | null | Promise<SurveyDef | null>;
}

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as any;
}

async function latestSealedWaveReal(orgId: string): Promise<OndaEncerrada | null> {
  const db = await admin();
  const { data, error } = await db
    .from("waves")
    .select("id, sealed_at, organizations(pack_id)")
    .eq("org_id", orgId)
    .eq("instrument", "COPSOQ")
    .eq("status", "sealed")
    .order("sealed_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error("waves");
  if (!data) return null;
  return { id: data.id as string, sealedAt: String(data.sealed_at ?? "").slice(0, 10), packId: (data.organizations as { pack_id?: string } | null)?.pack_id ?? "enterprise" };
}

async function loadAnswersReal(waveId: string) {
  const db = await admin();
  const { data, error } = await db.from("wave_responses").select("answers").eq("wave_id", waveId);
  if (error || !Array.isArray(data)) throw new Error("wave_responses");
  return data as Array<{ answers: Record<string, unknown> }>;
}

async function surveyReal(packId: string) {
  const { getWaveSurvey } = await import("@/mocks/survey-mock");
  const { dbInstrumentToSurveyKey } = await import("@/lib/survey/instrument-mapping");
  const s = getWaveSurvey(packId, dbInstrumentToSurveyKey("COPSOQ"));
  if (!s) return null;
  const values = s.scale.options.map((o) => o.value);
  return { items: s.items.map((i) => ({ itemId: i.id, pillarId: i.pillarId, reverse: i.reverse })), scale: { min: Math.min(...values), max: Math.max(...values) } };
}

export async function loadImportanciaQ1(input: { accessToken?: string }, deps: ImportanciaQ1Deps = {}): Promise<ImportanciaQ1Outcome> {
  const now = (deps.now ?? (() => new Date()))();
  const cycleKey = formatCycleKey(cycleOfInstant(now.toISOString()));
  const a = await authorizePainelGroAccess({ accessToken: input.accessToken, cycleKey }, deps);
  if (!a.ok) return a;
  try {
    // Lacuna de controle: ações já registradas no plano sobre o inventário assinado pelo RT.
    const panel = await readGroPanel({ orgId: a.orgId, userId: a.userId, audience: a.audience }, deps.client);
    const records = panel.ok ? recordsFromRpc(panel.records) : { versions: [], actions: [] };
    const inv = inventarioComRt(records.versions);
    const lacunas = lacunasDeAcoes(inv?.id ? (records.actions ?? []).filter((x) => x.versionId === inv.id) : [], PGR_MEASURES);

    const onda = await (deps.latestSealedWave ?? latestSealedWaveReal)(a.orgId);
    if (!onda) return { ok: true, importancia: { origem: "referencia", motivo: "sem_onda_encerrada", n: null, leitura: leituraReferencia(), lacunas } };
    const def = await (deps.survey ?? surveyReal)(onda.packId);
    if (!def) return { ok: true, importancia: { origem: "referencia", motivo: "sem_desfecho", n: null, leitura: leituraReferencia(), lacunas } };
    const answers = await (deps.loadAnswers ?? loadAnswersReal)(onda.id);
    const rows = respondentScores(answers, def.items, def.scale);
    return { ok: true, importancia: importanciaDeRespostas(rows, { id: onda.id, fechadaEm: onda.sealedAt }, lacunas) };
  } catch {
    return { ok: false, category: "backend", error: "A importância na sua organização não pôde ser calculada agora. Nada foi mostrado." };
  }
}

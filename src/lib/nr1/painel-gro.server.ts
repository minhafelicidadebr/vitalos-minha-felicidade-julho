// Painel do Ciclo GRO · caminho REAL no servidor (P2).
//
// Ordem: autoriza (organização da sessão, módulo Q1, designação do SST no ciclo) → lê os registros
// do GRO da organização (fichas, versões com assinaturas, links) → monta a visão com o motor puro →
// valida com o contrato zod → só então devolve. Nada aqui lê base sintética, mock ou fixture: o
// teste de origem garante que este arquivo não importa nenhum deles. A coleta real do Q1 segue
// bloqueada até o aceite, então a adesão sai como estado, sem número.

import { buildPainelOverview, type PainelRecordVersion, type RiskLevelName } from "@/engine/nr1/painel-gro-engine";
import { levelByCriteria, Q1_CRITERIA_V1 } from "@/engine/nr1/q1-criteria";
import { K_EXPOSTOS } from "@/engine/nr1/inventory-fig39-engine";
import { ARVORE_GRO_Q1_V1 } from "@/domain/nr1/gro-tree/arvore-gro";
import { PAINEL_COPY, PAINEL_JOURNEY } from "@/domain/nr1/painel-copy";
import { cycleOfInstant, formatCycleKey } from "@/domain/ivo/cycle-key";
import { authorizeQ1Access, Q1_CYCLE_PATTERN, type Q1AccessDeps } from "./q1-access.server";
import { readGroRecords, type GroRpcClient } from "./gro-records.server";
import { PainelGroViewSchema, type PainelGroOutcome, type PainelGroView } from "./painel-gro.contract";

export interface PainelGroDeps extends Q1AccessDeps {
  client?: GroRpcClient;
  now?: () => Date;
}

/** Nível pelo contrato de critérios da PRÓPRIA versão; critério desconhecido = null. */
export function levelForCriteria(score: number, criteriaId: string): RiskLevelName | null {
  if (criteriaId !== Q1_CRITERIA_V1.id) return null;
  return levelByCriteria(score, Q1_CRITERIA_V1);
}

export const PAINEL_SAFEGUARDS = { kMin: K_EXPOSTOS, ids: ["k_anonimato", "dominios_separados", "sentinela_sem_numero", "rt_assina_risco"] as const };

const str = (v: unknown) => (typeof v === "string" ? v : "");

/** Normaliza a resposta da RPC de registros (jsonb) para a entrada do motor. */
export function recordsFromRpc(raw: Record<string, unknown>) {
  const forms = (Array.isArray(raw.forms) ? raw.forms : []).flatMap((f) => {
    const payload = (f as { payload?: { organizacao?: unknown } }).payload;
    return payload && typeof payload.organizacao === "string" ? [{ organizacao: payload.organizacao }] : [];
  });
  const versions: PainelRecordVersion[] = (Array.isArray(raw.versions) ? raw.versions : []).map((v) => {
    const r = v as Record<string, unknown>;
    return {
      kind: str(r.kind),
      version: Number(r.version) || 0,
      status: r.status === "assinado" ? "assinado" : "rascunho",
      signatures: Array.isArray(r.signatures) ? (r.signatures as Array<Record<string, unknown>>).map((s) => ({ role: str(s.role) })) : [],
      content: r.content,
    };
  });
  const links = (Array.isArray(raw.links) ? raw.links : []).map((l) => {
    const r = l as Record<string, unknown>;
    return { audience: str(r.audience), expiresAt: str(r.expiresAt), revokedAt: typeof r.revokedAt === "string" ? r.revokedAt : null };
  });
  return { forms, versions, links };
}

/** Barreira final: só sai o que o contrato aceita. */
export function sealPainelView(view: PainelGroView): PainelGroOutcome {
  const parsed = PainelGroViewSchema.safeParse(view);
  if (!parsed.success) return { ok: false, category: "backend", error: "A resposta do painel violou o contrato e foi bloqueada." };
  return { ok: true, view: parsed.data };
}

export async function loadPainelGro(input: { accessToken?: string; cycle?: string }, deps: PainelGroDeps = {}): Promise<PainelGroOutcome> {
  const now = (deps.now ?? (() => new Date()))();
  const referenceDate = now.toISOString().slice(0, 10);
  const cycleKey = input.cycle ?? formatCycleKey(cycleOfInstant(now.toISOString()));
  if (!Q1_CYCLE_PATTERN.test(cycleKey)) return { ok: false, category: "forbidden", error: "Ciclo inválido." };

  const a = await authorizeQ1Access({ accessToken: input.accessToken, cycleKey }, deps);
  if (!a.ok) return a;
  if (a.audience !== "rh" && a.audience !== "sst_designado")
    return { ok: false, category: "forbidden", error: "O Painel do Ciclo GRO é do RH e do SST designado." };

  const r = await readGroRecords({ orgId: a.orgId, userId: a.userId, audience: a.audience }, deps.client);
  if (!r.ok) return { ok: false, category: "backend", error: "Os registros do GRO não puderam ser lidos agora. Nada foi mostrado." };
  const records = recordsFromRpc(r.records);

  const overview = buildPainelOverview({
    cycleKey,
    referenceDate,
    coleta: "bloqueada",
    adesaoTotal: null,
    records,
    levelOf: levelForCriteria,
    leaves: ARVORE_GRO_Q1_V1.folhas,
    journey: PAINEL_JOURNEY,
  });

  return sealPainelView({
    modo: "real",
    audience: a.audience,
    cycleKey,
    referenceDate,
    orgName: records.forms[0]?.organizacao.trim() || null,
    // Os documentos desta fase são montados da base sintética da Onda 1: o aviso acompanha.
    notice: records.versions.length > 0 ? PAINEL_COPY.exampleDocsNotice : null,
    ...overview,
    safeguards: { kMin: PAINEL_SAFEGUARDS.kMin, ids: [...PAINEL_SAFEGUARDS.ids] },
  });
}

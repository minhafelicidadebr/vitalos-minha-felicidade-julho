// Painel do Ciclo GRO · caminho REAL no servidor (P2).
//
// Ordem: autoriza (organização da sessão, módulo Q1, designação do SST no ciclo; CHRO e C-level
// só leem — aprovado em 17/12/2026) → lê a projeção mínima do painel (gro_read_panel: nome da
// organização, versões com papel e data das assinaturas, links sem id, contagem de medidas) → monta a visão com o motor puro →
// valida com o contrato zod → só então devolve. Nada aqui lê base sintética, mock ou fixture: o
// teste de origem garante que este arquivo não importa nenhum deles. A coleta real do Q1 segue
// bloqueada até o aceite, então a adesão sai como estado, sem número.

import { buildPainelOverview, type PainelRecords, type PainelRecordVersion, type RiskLevelName } from "@/engine/nr1/painel-gro-engine";
import { driverPrioritario, frentesPrioritarias, inventarioComRt, maturidadeDoMapa, trilhaDeAuditoria } from "@/engine/nr1/painel-gro-p3-engine";
// Matriz canônica versionada de drivers (registro, não dado de pessoas).
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";
import type { ControlTier } from "@/engine/nr1/pgr-engine";
import { levelByCriteria, Q1_CRITERIA_V1 } from "@/engine/nr1/q1-criteria";
import { K_EXPOSTOS } from "@/engine/nr1/inventory-fig39-engine";
import { ARVORE_GRO_Q1_V1 } from "@/domain/nr1/gro-tree/arvore-gro";
import { PAINEL_COPY, PAINEL_JOURNEY } from "@/domain/nr1/painel-copy";
import { cycleOfInstant, formatCycleKey } from "@/domain/ivo/cycle-key";
import { authorizePainelGroAccess, Q1_CYCLE_PATTERN, type Q1AccessDeps } from "./q1-access.server";
import { readGroPanel, type GroRpcClient } from "./gro-records.server";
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
const CONTROL_TIERS = ["eliminacao", "organizacao", "administrativa", "monitoramento"] as const satisfies readonly ControlTier[];

/** Normaliza a resposta da RPC de registros (jsonb) para a entrada do motor. */
export function recordsFromRpc(raw: Record<string, unknown>) {
  const forms = (Array.isArray(raw.forms) ? raw.forms : []).flatMap((f) => {
    const payload = (f as { payload?: { organizacao?: unknown } }).payload;
    return payload && typeof payload.organizacao === "string" ? [{ organizacao: payload.organizacao }] : [];
  });
  const versions: PainelRecordVersion[] = (Array.isArray(raw.versions) ? raw.versions : []).map((v) => {
    const r = v as Record<string, unknown>;
    return {
      ...(typeof r.id === "string" ? { id: r.id } : {}),
      kind: str(r.kind),
      version: Number(r.version) || 0,
      status: r.status === "assinado" ? "assinado" : "rascunho",
      // Nome de quem assinou não entra no painel: papel e data bastam para a trilha.
      signatures: Array.isArray(r.signatures)
        ? (r.signatures as Array<Record<string, unknown>>).map((s) => ({ role: str(s.role), signedAt: typeof s.signedAt === "string" ? s.signedAt : null }))
        : [],
      content: r.content,
      emittedAt: typeof r.emittedAt === "string" ? r.emittedAt : null,
      contentSha256: typeof r.contentSha256 === "string" ? r.contentSha256 : null,
    };
  });
  const links = (Array.isArray(raw.links) ? raw.links : []).map((l) => {
    const r = l as Record<string, unknown>;
    return { audience: str(r.audience), expiresAt: str(r.expiresAt), revokedAt: typeof r.revokedAt === "string" ? r.revokedAt : null };
  });
  const actions = (Array.isArray(raw.actions) ? raw.actions : []).flatMap((a) => {
    const r = a as Record<string, unknown>;
    if (typeof r.versionId !== "string" || typeof r.dimensionId !== "string") return [];
    const tier = typeof r.tier === "string" && (CONTROL_TIERS as readonly string[]).includes(r.tier) ? (r.tier as ControlTier) : undefined;
    return [
      {
        versionId: r.versionId,
        dimensionId: r.dimensionId,
        ...(typeof r.driverId === "string" ? { driverId: r.driverId } : {}),
        ...(tier ? { tier } : {}),
        count: Math.max(0, Number(r.count) || 0),
      },
    ];
  });
  return { forms, versions, links, actions };
}

/** Barreira final: só sai o que o contrato aceita. */
export function sealPainelView(view: PainelGroView): PainelGroOutcome {
  const parsed = PainelGroViewSchema.safeParse(view);
  if (!parsed.success) return { ok: false, category: "backend", error: "A resposta do painel violou o contrato e foi bloqueada." };
  return { ok: true, view: parsed.data };
}

/** Blocos 6, 7, 9 e 11 — mesma montagem no caminho real e na demonstração. */
export function blocosP3(records: PainelRecords) {
  const frentes = frentesPrioritarias(records.versions, levelForCriteria, NR1_CROSSWALK);
  const inv = inventarioComRt(records.versions);
  const acoesDe = (dimensionId: string) =>
    inv?.id ? (records.actions ?? []).filter((a) => a.versionId === inv.id && a.dimensionId === dimensionId).reduce((n, a) => n + a.count, 0) : 0;
  return {
    maturidade: maturidadeDoMapa(ARVORE_GRO_Q1_V1.folhas, ARVORE_GRO_Q1_V1.ramos.map((r) => r.id)),
    auditoria: trilhaDeAuditoria(records.versions),
    frentes: frentes.estado === "ok" ? { ...frentes, itens: frentes.itens.map((f) => ({ ...f, acoes: acoesDe(f.dimensionId) })) } : frentes,
    driver: driverPrioritario(records.versions, levelForCriteria, NR1_CROSSWALK),
  };
}

export async function loadPainelGro(input: { accessToken?: string; cycle?: string }, deps: PainelGroDeps = {}): Promise<PainelGroOutcome> {
  const now = (deps.now ?? (() => new Date()))();
  const referenceDate = now.toISOString().slice(0, 10);
  const cycleKey = input.cycle ?? formatCycleKey(cycleOfInstant(now.toISOString()));
  if (!Q1_CYCLE_PATTERN.test(cycleKey)) return { ok: false, category: "forbidden", error: "Ciclo inválido." };

  const a = await authorizePainelGroAccess({ accessToken: input.accessToken, cycleKey }, deps);
  if (!a.ok) return a;

  const r = await readGroPanel({ orgId: a.orgId, userId: a.userId, audience: a.audience }, deps.client);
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
    podeGravar: a.audience !== "executivo",
    cycleKey,
    referenceDate,
    orgName: records.forms[0]?.organizacao.trim() || null,
    // Os documentos desta fase são montados da base sintética da Onda 1: o aviso acompanha.
    notice: records.versions.length > 0 ? PAINEL_COPY.exampleDocsNotice : null,
    ...overview,
    ...blocosP3(records),
    safeguards: { kMin: PAINEL_SAFEGUARDS.kMin, ids: [...PAINEL_SAFEGUARDS.ids] },
  });
}

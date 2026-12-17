// Painel do Ciclo GRO · motor PURO da visão geral (P2).
//
// Recebe registros do GRO já lidos no servidor (fichas, versões com assinaturas, links), a cobertura
// JÁ PUBLICADA (regra T aplicada a montante, ou null sem coleta real), o mapa G9 e a definição da
// jornada — tudo por parâmetro. Não conhece vocabulário de tela nem importa de domain/.
//
// Regras de privacidade e de lastro que este motor garante por construção:
// - I1: adesão com total indisponível vira `protegido`, sem valor.
// - I4: adesão só em faixa enquanto a coleta não encerra; fatores contam DIMENSÕES distintas do
//   inventário, nunca pessoas, e nada é somado entre dimensões.
// - I7: fator só conta a partir de inventário com assinatura do responsável técnico (`rt`).
// - Toda contagem nasce dos registros recebidos; não há número fixo aqui.

import type { ControlTier } from "./pgr-engine";

export type RiskLevelName = "baixo" | "moderado" | "alto" | "critico";
export type Situacao = "diferencial" | "ja_fazemos" | "parcial" | "lacuna";
export type Coleta = "bloqueada" | "aberta" | "encerrada";

export interface PainelRecordVersion {
  /** Id da versão no banco (ausente na demonstração). Nunca vai ao cliente. */
  id?: string;
  kind: string;
  version: number;
  status: "assinado" | "rascunho";
  signatures: ReadonlyArray<{ role: string; signedAt?: string | null }>;
  content?: unknown;
  emittedAt?: string | null;
  contentSha256?: string | null;
}

export interface PainelRecords {
  forms: ReadonlyArray<{ organizacao: string }>;
  versions: ReadonlyArray<PainelRecordVersion>;
  links: ReadonlyArray<{ audience: string; expiresAt: string; revokedAt: string | null }>;
  /** Medidas gravadas por versão do inventário e dimensão (só contagem e a data da primeira, AAAA-MM-DD). */
  actions?: ReadonlyArray<{ versionId: string; dimensionId: string; driverId?: string; tier?: ControlTier; count: number; since?: string }>;
}

/** Total de adesão JÁ publicado (sem motivo de supressão). */
export type PublishedTotal = { state: "indisponivel" } | { state: "no_headcount" } | { state: "inconsistent" } | { state: "visible"; ratePct: number };

export interface TreeLeaf {
  id: string;
  ramo: number;
  situacao: Situacao;
  fatias: readonly string[];
}

export interface JourneyStepInput {
  id: string;
  record: "ficha" | "coleta" | "aep" | "inventario" | "plano" | "inventario_assinado" | "link_trabalhadores";
  leaves: readonly string[];
}

export interface PainelGroInput {
  cycleKey: string;
  /** AAAA-MM-DD; também decide se um link ainda vale. */
  referenceDate: string;
  coleta: Coleta;
  /** Total publicado da adesão; `null` quando não há coleta real. */
  adesaoTotal: PublishedTotal | null;
  records: PainelRecords;
  /** Nível pelo contrato de critérios da versão; `null` = critério não reconhecido. */
  levelOf: (score: number, criteriaId: string) => RiskLevelName | null;
  leaves: readonly TreeLeaf[];
  journey: readonly JourneyStepInput[];
}

export type KpiValue =
  | { kind: "ciclo"; cycleKey: string; coleta: Coleta }
  | { kind: "contagem"; value: number; of: number | null }
  | { kind: "faixa"; min: number; max: number }
  | { kind: "percentual"; value: number }
  | { kind: "estado"; estado: "sem_coleta" | "aguardando_rt" | "criterio_desconhecido" | "nao_emitido" }
  | { kind: "protegido" };

export interface PainelKpis {
  ciclo: KpiValue;
  adesao: KpiValue;
  fatores: KpiValue;
  medidas: KpiValue;
  documentos: KpiValue;
}

export type RegistroEtapa = "feito" | "pendente" | "a_fazer";

export interface JourneyStepView {
  id: string;
  registro: RegistroEtapa;
  cobertura: Situacao;
}

export type PainelPriority = { kind: "registro"; stepId: string } | { kind: "folha"; folha: string; fatias: string[] } | { kind: "nenhuma" };

export interface PainelOverview {
  kpis: PainelKpis;
  journey: JourneyStepView[];
  priority: PainelPriority;
}

// ─── Leitura defensiva do conteúdo gravado (jsonb) ─────────────────────────────

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

function latest(versions: ReadonlyArray<PainelRecordVersion>, kind: string, pred: (v: PainelRecordVersion) => boolean = () => true) {
  return versions.filter((v) => v.kind === kind && pred(v)).sort((a, b) => b.version - a.version)[0];
}

const signedBy = (v: PainelRecordVersion, role: string) => v.signatures.some((s) => s.role === role);

// ─── KPIs ──────────────────────────────────────────────────────────────────────

/** Faixa de 20 pontos (I4). 100% cai na faixa 80–100. */
export function faixaDeAdesao(ratePct: number): { min: number; max: number } {
  const clamped = Math.max(0, Math.min(100, ratePct));
  const min = Math.min(80, Math.floor(clamped / 20) * 20);
  return { min, max: min + 20 };
}

export function adesaoKpi(coleta: Coleta, total: PublishedTotal | null): KpiValue {
  if (coleta === "bloqueada" || total === null) return { kind: "estado", estado: "sem_coleta" };
  if (total.state !== "visible") return { kind: "protegido" };
  if (coleta === "encerrada") return { kind: "percentual", value: Math.round(total.ratePct) };
  const f = faixaDeAdesao(total.ratePct);
  return { kind: "faixa", ...f };
}

/**
 * Fatores alto ou crítico: dimensões DISTINTAS com classificação alto/crítico em recortes visíveis
 * do último inventário assinado pelo RT. Recorte protegido não entra nem como chave.
 */
export function fatoresKpi(versions: ReadonlyArray<PainelRecordVersion>, levelOf: PainelGroInput["levelOf"]): KpiValue {
  if (!latest(versions, "inventario")) return { kind: "estado", estado: "nao_emitido" };
  const v = latest(versions, "inventario", (x) => signedBy(x, "rt"));
  if (!v) return { kind: "estado", estado: "aguardando_rt" };
  const inv = isObj(v.content) && isObj(v.content.inventario) ? v.content.inventario : null;
  const criteriaId = inv && typeof inv.criteriaId === "string" ? inv.criteriaId : "";
  if (!inv || levelOf(1, criteriaId) === null) return { kind: "estado", estado: "criterio_desconhecido" };
  const dims = new Set<string>();
  for (const l of arr(inv.linhas)) {
    if (!isObj(l) || typeof l.dimensionId !== "string") continue;
    const nivel = isObj(l.celulas) && isObj(l.celulas.nivel) ? l.celulas.nivel.estado : undefined;
    if (nivel === "protegido") continue;
    const origem = isObj(l.origemClassificacao) ? l.origemClassificacao : null;
    if (!origem || typeof origem.riskScore !== "number") continue;
    const level = levelOf(origem.riskScore, criteriaId);
    if (level === "alto" || level === "critico") dims.add(l.dimensionId);
  }
  return { kind: "contagem", value: dims.size, of: null };
}

export function medidasKpi(versions: ReadonlyArray<PainelRecordVersion>): KpiValue {
  const v = latest(versions, "plano");
  if (!v || !isObj(v.content)) return { kind: "estado", estado: "nao_emitido" };
  let total = 0;
  let comResponsavel = 0;
  for (const p of arr(v.content.planos)) {
    const plan = isObj(p) && isObj(p.plan) ? p.plan : null;
    for (const r of arr(plan?.risks)) {
      for (const m of arr(isObj(r) ? r.measures : undefined)) {
        if (!isObj(m)) continue;
        total++;
        if (typeof m.responsible === "string" && m.responsible.trim().length > 0) comResponsavel++;
      }
    }
  }
  return { kind: "contagem", value: comResponsavel, of: total };
}

export function documentosKpi(versions: ReadonlyArray<PainelRecordVersion>): KpiValue {
  return { kind: "contagem", value: versions.filter((v) => v.status === "assinado").length, of: versions.length };
}

// ─── Jornada e prioridade ──────────────────────────────────────────────────────

const SITUACAO_ORDEM: Record<Situacao, number> = { lacuna: 0, parcial: 1, ja_fazemos: 2, diferencial: 3 };

export function piorSituacao(leafIds: readonly string[], leaves: readonly TreeLeaf[]): Situacao {
  const byId = new Map(leaves.map((l) => [l.id, l]));
  let worst: Situacao = "diferencial";
  for (const id of leafIds) {
    const l = byId.get(id);
    if (!l) throw new Error(`[painel-gro] folha inexistente na jornada: ${id}`);
    if (SITUACAO_ORDEM[l.situacao] < SITUACAO_ORDEM[worst]) worst = l.situacao;
  }
  return worst;
}

export function registroDaEtapa(step: JourneyStepInput, input: Pick<PainelGroInput, "records" | "coleta" | "referenceDate">): RegistroEtapa {
  const { forms, versions, links } = input.records;
  switch (step.record) {
    case "ficha":
      return forms.length > 0 ? "feito" : "pendente";
    case "coleta":
      // Coleta real bloqueada até o aceite: nada que a organização possa registrar ainda.
      return input.coleta === "bloqueada" ? "a_fazer" : "feito";
    case "aep":
      return "a_fazer";
    case "inventario":
      return latest(versions, "inventario") ? "feito" : "pendente";
    case "plano":
      return latest(versions, "plano") ? "feito" : "pendente";
    case "inventario_assinado":
      return versions.some((v) => v.kind === "inventario" && signedBy(v, "organizacao") && signedBy(v, "rt")) ? "feito" : "pendente";
    case "link_trabalhadores":
      return links.some((l) => l.audience === "trabalhadores" && l.revokedAt === null && l.expiresAt.slice(0, 10) >= input.referenceDate) ? "feito" : "pendente";
  }
}

const leafOrder = (id: string) => id.split(".").map(Number);

/** Folha bloqueante de maior peso: lacuna antes de parcial, ramo menor, id menor. */
export function folhaBloqueante(leaves: readonly TreeLeaf[]): TreeLeaf | null {
  const abertas = leaves.filter((l) => l.situacao === "lacuna" || l.situacao === "parcial");
  abertas.sort((a, b) => {
    const s = SITUACAO_ORDEM[a.situacao] - SITUACAO_ORDEM[b.situacao];
    if (s !== 0) return s;
    if (a.ramo !== b.ramo) return a.ramo - b.ramo;
    const [x, y] = [leafOrder(a.id), leafOrder(b.id)];
    for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
    return 0;
  });
  return abertas[0] ?? null;
}

export function buildPainelOverview(input: PainelGroInput): PainelOverview {
  const journey = input.journey.map((step) => ({
    id: step.id,
    registro: registroDaEtapa(step, input),
    cobertura: piorSituacao(step.leaves, input.leaves),
  }));
  const pendente = journey.find((s) => s.registro === "pendente");
  const bloqueante = folhaBloqueante(input.leaves);
  const priority: PainelPriority = pendente
    ? { kind: "registro", stepId: pendente.id }
    : bloqueante
      ? { kind: "folha", folha: bloqueante.id, fatias: [...bloqueante.fatias] }
      : { kind: "nenhuma" };
  return {
    kpis: {
      ciclo: { kind: "ciclo", cycleKey: input.cycleKey, coleta: input.coleta },
      adesao: adesaoKpi(input.coleta, input.adesaoTotal),
      fatores: fatoresKpi(input.records.versions, input.levelOf),
      medidas: medidasKpi(input.records.versions),
      documentos: documentosKpi(input.records.versions),
    },
    journey,
    priority,
  };
}

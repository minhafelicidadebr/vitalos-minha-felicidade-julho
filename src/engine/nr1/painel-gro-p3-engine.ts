// Painel do Ciclo GRO · motor PURO dos blocos 6, 7, 9 e 11 (P3).
//
// - Bloco 6 (pulso de maturidade): % de folhas com evidência por ramo do mapa G9 + escada de 5
//   níveis por regra VERSIONADA (`ESCADA_GRO_RULE`) + "comece por aqui" (folha bloqueante).
// - Bloco 7 (referência e trilha de auditoria): meta de cada ramo = todas as folhas com evidência
//   (o Guia MTE pede a exigência inteira); trilha = versões e assinaturas REAIS recebidas, sem hash
//   inventado (sem hash gravado, sai `null`). Benchmark setorial não existe sem base real (I6).
// - Bloco 9 (frentes): os 3 maiores riscos do inventário ASSINADO pelo RT (I7), uma frente por
//   dimensão, recorte protegido fora; cada frente liga ao driver canônico da classificação.
// - Bloco 11 (driver prioritário): `rankDriversByExposure` sobre as exposições dos planos publicados
//   (maior carga por dimensão entre grupos visíveis — nunca soma, I4); desfechos (burnout,
//   comportamentos ofensivos) são descartados pelo próprio crosswalk e nunca viram célula de driver.
// Engine ≠ domínio: registro do crosswalk, folhas e versões chegam por parâmetro.

import { rankDriversByExposure, type CrosswalkRegistry, type DimensionExposure } from "./crosswalk-engine";
import { folhaBloqueante, type PainelRecordVersion, type RiskLevelName, type TreeLeaf } from "./painel-gro-engine";

export const ESCADA_GRO_RULE = {
  id: "escada-gro.v1",
  /** Limites inferiores (%) de folhas com evidência para os níveis 2..5; abaixo do primeiro = nível 1. */
  cortes: [20, 40, 60, 80] as const,
} as const;

export interface RamoMaturidade {
  ramo: number;
  total: number;
  comEvidencia: number;
  parcial: number;
}

export interface MaturidadeView {
  ruleId: string;
  ramos: RamoMaturidade[];
  /** 1..5 pela regra versionada. */
  nivel: number;
  /** % geral de folhas com evidência (0..100, inteiro). */
  percentual: number;
  comeceFolha: string | null;
}

const COM_EVIDENCIA = new Set(["ja_fazemos", "diferencial"]);

export function maturidadeDoMapa(leaves: readonly TreeLeaf[], ramos: readonly number[]): MaturidadeView {
  const porRamo = ramos.map((ramo) => {
    const doRamo = leaves.filter((l) => l.ramo === ramo);
    return {
      ramo,
      total: doRamo.length,
      comEvidencia: doRamo.filter((l) => COM_EVIDENCIA.has(l.situacao)).length,
      parcial: doRamo.filter((l) => l.situacao === "parcial").length,
    };
  });
  const total = leaves.length;
  const com = leaves.filter((l) => COM_EVIDENCIA.has(l.situacao)).length;
  const percentual = total === 0 ? 0 : Math.round((com / total) * 100);
  const nivel = 1 + ESCADA_GRO_RULE.cortes.filter((c) => percentual >= c).length;
  return { ruleId: ESCADA_GRO_RULE.id, ramos: porRamo, nivel, percentual, comeceFolha: folhaBloqueante(leaves)?.id ?? null };
}

// ─── trilha de auditoria ───────────────────────────────────────────────────────

export const AUDIT_KINDS = ["inventario", "plano", "criterios", "transparencia"] as const;
export type AuditKind = (typeof AUDIT_KINDS)[number];
export const AUDIT_ROLES = ["organizacao", "rt"] as const;
export type AuditRole = (typeof AUDIT_ROLES)[number];
const isAuditKind = (k: string): k is AuditKind => (AUDIT_KINDS as readonly string[]).includes(k);
const isAuditRole = (r: string): r is AuditRole => (AUDIT_ROLES as readonly string[]).includes(r);

export interface AuditEntry {
  kind: AuditKind;
  version: number;
  status: "assinado" | "rascunho";
  emittedAt: string | null;
  /** 12 primeiros hex do sha-256 GRAVADO; null quando o registro não traz hash. */
  sha: string | null;
  signatures: Array<{ role: AuditRole; signedAt: string | null }>;
}

export function trilhaDeAuditoria(versions: ReadonlyArray<PainelRecordVersion>, limit = 12): AuditEntry[] {
  // Só tipos e papéis de assinatura conhecidos entram; o resto fica fora em vez de inventar rótulo.
  return [...versions]
    .filter((v) => isAuditKind(v.kind))
    .sort((a, b) => (b.emittedAt ?? "").localeCompare(a.emittedAt ?? "") || b.version - a.version)
    .slice(0, limit)
    .map((v) => ({
      kind: v.kind as AuditKind,
      version: v.version,
      status: v.status,
      emittedAt: v.emittedAt ?? null,
      sha: typeof v.contentSha256 === "string" && /^[a-f0-9]{64}$/.test(v.contentSha256) ? v.contentSha256.slice(0, 12) : null,
      signatures: v.signatures.flatMap((s) => (isAuditRole(s.role) ? [{ role: s.role, signedAt: s.signedAt ?? null }] : [])),
    }));
}

// ─── frentes e driver ──────────────────────────────────────────────────────────

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const signedBy = (v: PainelRecordVersion, role: string) => v.signatures.some((s) => s.role === role);
const latest = (versions: ReadonlyArray<PainelRecordVersion>, kind: string, pred: (v: PainelRecordVersion) => boolean = () => true) =>
  versions.filter((v) => v.kind === kind && pred(v)).sort((a, b) => b.version - a.version)[0];

export type SemLastro = "nao_emitido" | "aguardando_rt" | "criterio_desconhecido";

/** O inventário que sustenta frentes e ações: a versão mais nova assinada pelo RT (I7). */
export function inventarioComRt(versions: ReadonlyArray<PainelRecordVersion>): PainelRecordVersion | undefined {
  return latest(versions, "inventario", (x) => signedBy(x, "rt"));
}

export interface Frente {
  dimensionId: string;
  driverId: string;
  riskLevel: RiskLevelName;
  grupo: string;
}

export type FrentesView = { estado: "ok"; itens: Frente[] } | { estado: SemLastro };

const LEVEL_RANK: Record<RiskLevelName, number> = { baixo: 0, moderado: 1, alto: 2, critico: 3 };

export function frentesPrioritarias(
  versions: ReadonlyArray<PainelRecordVersion>,
  levelOf: (score: number, criteriaId: string) => RiskLevelName | null,
  registry: Pick<CrosswalkRegistry, "drivers" | "dimensions">,
  max = 3,
): FrentesView {
  if (!latest(versions, "inventario")) return { estado: "nao_emitido" };
  const v = latest(versions, "inventario", (x) => signedBy(x, "rt"));
  if (!v) return { estado: "aguardando_rt" };
  const inv = isObj(v.content) && isObj(v.content.inventario) ? v.content.inventario : null;
  const criteriaId = inv && typeof inv.criteriaId === "string" ? inv.criteriaId : "";
  if (!inv || levelOf(1, criteriaId) === null) return { estado: "criterio_desconhecido" };
  const drivers = new Set(registry.drivers.map((d) => d.id));
  const outcomes = new Set(registry.dimensions.filter((d) => d.isOutcome).map((d) => d.id));
  const candidatos: Array<Frente & { score: number }> = [];
  for (const l of arr(inv.linhas)) {
    if (!isObj(l) || typeof l.dimensionId !== "string" || outcomes.has(l.dimensionId)) continue;
    const nivel = isObj(l.celulas) && isObj(l.celulas.nivel) ? l.celulas.nivel.estado : undefined;
    if (nivel === "protegido") continue;
    const origem = isObj(l.origemClassificacao) ? l.origemClassificacao : null;
    if (!origem || typeof origem.riskScore !== "number" || typeof origem.driverId !== "string" || !drivers.has(origem.driverId)) continue;
    const riskLevel = levelOf(origem.riskScore, criteriaId);
    if (!riskLevel) continue;
    candidatos.push({ dimensionId: l.dimensionId, driverId: origem.driverId, riskLevel, grupo: typeof l.grupo === "string" ? l.grupo : "", score: origem.riskScore });
  }
  candidatos.sort((a, b) => b.score - a.score || LEVEL_RANK[b.riskLevel] - LEVEL_RANK[a.riskLevel] || a.dimensionId.localeCompare(b.dimensionId));
  const vistas = new Set<string>();
  const itens: Frente[] = [];
  for (const c of candidatos) {
    if (vistas.has(c.dimensionId)) continue;
    vistas.add(c.dimensionId);
    itens.push({ dimensionId: c.dimensionId, driverId: c.driverId, riskLevel: c.riskLevel, grupo: c.grupo });
    if (itens.length === max) break;
  }
  return { estado: "ok", itens };
}

export type DriverView =
  | { estado: "ok"; driverId: string; topDimensionId: string | null; prioritario: boolean; matrixVersion: string }
  | { estado: SemLastro | "sem_exposicao" };

/** Exposições publicadas: maior carga por dimensão entre os planos de grupos visíveis (nunca soma). */
export function exposicoesPublicadas(plano: PainelRecordVersion | undefined): DimensionExposure[] {
  const maxPorDim = new Map<string, number>();
  if (!plano || !isObj(plano.content)) return [];
  for (const p of arr(plano.content.planos)) {
    const plan = isObj(p) && isObj(p.plan) ? p.plan : null;
    for (const r of arr(plan?.risks)) {
      const top = isObj(r) && isObj(r.topDimension) ? r.topDimension : null;
      if (!top || typeof top.id !== "string" || typeof top.load !== "number") continue;
      maxPorDim.set(top.id, Math.max(maxPorDim.get(top.id) ?? 0, top.load));
    }
  }
  return [...maxPorDim].map(([dimensionId, load]) => ({ dimensionId, load, visible: true }));
}

export function driverPrioritario(
  versions: ReadonlyArray<PainelRecordVersion>,
  levelOf: (score: number, criteriaId: string) => RiskLevelName | null,
  registry: CrosswalkRegistry,
): DriverView {
  const frentes = frentesPrioritarias(versions, levelOf, registry);
  if (frentes.estado !== "ok") return { estado: frentes.estado };
  const ranking = rankDriversByExposure(registry, exposicoesPublicadas(latest(versions, "plano"))).filter((d) => d.score > 0);
  const top = ranking[0];
  if (!top) return { estado: "sem_exposicao" };
  return { estado: "ok", driverId: top.driverId, topDimensionId: top.topDimension?.id ?? null, prioritario: top.priority, matrixVersion: registry.version };
}

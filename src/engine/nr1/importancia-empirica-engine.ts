// Camada empírica da matriz (W5) · motor puro, determinístico, sem texto de tela.
//
// Pergunta: na própria organização, quais condições de trabalho (dimensões de exposição do Q1) mais
// se associam ao desfecho de bem-estar do instrumento? Método:
//   1. Spearman (Pearson sobre postos, com postos médios em empate) entre dimensões e desfecho.
//   2. Análise de dominância geral = valor de Shapley do R² sobre a matriz de correlação: o R² do
//      modelo completo é repartido entre as dimensões, sem depender da ordem de entrada.
//   3. Bootstrap por reamostragem de respondentes, com semente fixa (mesma entrada → mesma saída),
//      para intervalos percentis de 95%.
//   4. Dimensão → driver pelos pesos do crosswalk; mistura com a camada de referência w = n/(n+100).
//
// Portas (impostas aqui e de novo no servidor): só onda encerrada, n ≥ 50, nada abaixo de k = 5,
// desfecho nunca vira célula de driver, nenhuma saída por pessoa. É associação, não causa.
import type { CrosswalkRegistry, DimensionExposure } from "./crosswalk-engine";
import type { ControlTier } from "./pgr-engine";

export const IMPORTANCIA_N_MIN = 50;
export const IMPORTANCIA_K_MIN = 5;
export const IMPORTANCIA_PRIOR_N = 100;
export const IMPORTANCIA_BOOTSTRAP = 200;
export const IMPORTANCIA_SEED = 20261217;
export const METHOD_VERSION = "dominancia-spearman.v1";

// ─── Utilitários numéricos ──────────────────────────────────────────────────────

/** PRNG determinístico (mulberry32). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Postos 1..n com posto médio nos empates. */
export function rankTransform(xs: readonly number[]): number[] {
  const idx = xs.map((v, i) => [v, i] as const).sort((a, b) => a[0] - b[0]);
  const ranks = new Array<number>(xs.length);
  for (let i = 0; i < idx.length; ) {
    let j = i;
    while (j + 1 < idx.length && idx[j + 1]![0] === idx[i]![0]) j++;
    const r = (i + j) / 2 + 1;
    for (let k = i; k <= j; k++) ranks[idx[k]![1]] = r;
    i = j + 1;
  }
  return ranks;
}

/** Matriz de correlação de Pearson entre colunas (variância zero → correlação 0, diagonal 1). */
export function correlationMatrix(cols: readonly (readonly number[])[]): number[][] {
  const p = cols.length;
  const n = cols[0]?.length ?? 0;
  const z = cols.map((c) => {
    const m = c.reduce((s, v) => s + v, 0) / n;
    const sd = Math.sqrt(c.reduce((s, v) => s + (v - m) ** 2, 0));
    return c.map((v) => (sd > 0 ? (v - m) / sd : 0));
  });
  const R: number[][] = Array.from({ length: p }, () => new Array<number>(p).fill(0));
  for (let i = 0; i < p; i++) {
    R[i]![i] = 1;
    for (let j = i + 1; j < p; j++) {
      let s = 0;
      for (let k = 0; k < n; k++) s += z[i]![k]! * z[j]![k]!;
      R[i]![j] = R[j]![i] = s;
    }
  }
  return R;
}

/** R² do subconjunto `idx` de preditores: r_yS' R_SS⁻¹ r_yS (Cholesky com crista mínima). */
export function r2Subset(Rxx: readonly (readonly number[])[], rxy: readonly number[], idx: readonly number[]): number {
  const m = idx.length;
  if (m === 0) return 0;
  const L: number[][] = Array.from({ length: m }, () => new Array<number>(m).fill(0));
  for (let i = 0; i < m; i++) {
    for (let j = 0; j <= i; j++) {
      let s = Rxx[idx[i]!]![idx[j]!]! + (i === j ? 1e-9 : 0);
      for (let k = 0; k < j; k++) s -= L[i]![k]! * L[j]![k]!;
      if (i === j) {
        if (s <= 1e-12) return Number.NaN;
        L[i]![i] = Math.sqrt(s);
      } else L[i]![j] = s / L[j]![j]!;
    }
  }
  // Resolve L u = r; R² = |u|².
  let r2 = 0;
  const u = new Array<number>(m).fill(0);
  for (let i = 0; i < m; i++) {
    let s = rxy[idx[i]!]!;
    for (let k = 0; k < i; k++) s -= L[i]![k]! * u[k]!;
    u[i] = s / L[i]![i]!;
    r2 += u[i]! * u[i]!;
  }
  return Math.min(1, Math.max(0, r2));
}

/** Dominância geral (Shapley do R²) para p preditores; p ≤ 16 (2^p subconjuntos). */
export function shapleyR2(R: readonly (readonly number[])[], p: number): { phi: number[]; r2: number } {
  const Rxx = R.slice(0, p).map((row) => row.slice(0, p));
  const rxy = R.slice(0, p).map((row) => row[p]!);
  const total = 1 << p;
  const r2 = new Float64Array(total);
  for (let mask = 1; mask < total; mask++) {
    const idx: number[] = [];
    for (let j = 0; j < p; j++) if (mask & (1 << j)) idx.push(j);
    const v = r2Subset(Rxx, rxy, idx);
    // Subconjunto singular: herda o maior R² de um subconjunto com um preditor a menos (não infla).
    r2[mask] = Number.isFinite(v) ? v : Math.max(...idx.map((j) => r2[mask & ~(1 << j)]!));
  }
  const fact = [1];
  for (let i = 1; i <= p; i++) fact.push(fact[i - 1]! * i);
  const phi = new Array<number>(p).fill(0);
  for (let mask = 0; mask < total; mask++) {
    let s = 0;
    for (let j = 0; j < p; j++) if (mask & (1 << j)) s++;
    const w = (fact[s]! * fact[p - s - 1]!) / fact[p]!;
    for (let j = 0; j < p; j++) {
      if (mask & (1 << j)) continue;
      phi[j]! += w * (r2[mask | (1 << j)]! - r2[mask]!);
    }
  }
  return { phi, r2: r2[total - 1]! };
}

// ─── Importância por dimensão ───────────────────────────────────────────────────

export interface RespondentScores {
  /** Escore do respondente por dimensão/desfecho (qualquer escala monotônica). Só no servidor. */
  [dimensionId: string]: number | undefined;
}

export interface DimensionImportance {
  n: number;
  r2: number;
  dimensionIds: string[];
  /** Fatia do R² de cada dimensão (soma 1). */
  share: number[];
  /** Réplicas bootstrap das fatias (B × p). Nunca sai do servidor. */
  replicates: number[][];
}

function sharesFrom(rows: readonly (readonly number[])[], p: number): { share: number[]; r2: number } | null {
  const cols = Array.from({ length: p + 1 }, (_, j) => rankTransform(rows.map((r) => r[j]!)));
  const { phi, r2 } = shapleyR2(correlationMatrix(cols), p);
  if (!(r2 > 1e-6)) return null;
  return { share: phi.map((v) => Math.max(0, v) / r2), r2 };
}

export type DimensionImportanceResult =
  | { ok: true; value: DimensionImportance }
  | { ok: false; reason: "n_insuficiente" | "sem_sinal" | "dimensoes_insuficientes"; n: number };

/** Dominância sobre Spearman com bootstrap de semente fixa. Linhas incompletas são descartadas. */
export function dimensionImportance(input: {
  rows: readonly RespondentScores[];
  dimensionIds: readonly string[];
  outcomeId: string;
  bootstrap?: number;
  seed?: number;
}): DimensionImportanceResult {
  const ids = [...input.dimensionIds];
  const p = ids.length;
  if (p < 2 || p > 16) return { ok: false, reason: "dimensoes_insuficientes", n: 0 };
  const rows = input.rows
    .map((r) => [...ids.map((d) => r[d]), r[input.outcomeId]])
    .filter((r): r is number[] => r.every((v) => typeof v === "number" && Number.isFinite(v)));
  const n = rows.length;
  if (n < IMPORTANCIA_N_MIN) return { ok: false, reason: "n_insuficiente", n };
  const point = sharesFrom(rows, p);
  if (!point) return { ok: false, reason: "sem_sinal", n };
  const rand = mulberry32(input.seed ?? IMPORTANCIA_SEED);
  const B = input.bootstrap ?? IMPORTANCIA_BOOTSTRAP;
  const replicates: number[][] = [];
  for (let b = 0; b < B; b++) {
    const sample = Array.from({ length: n }, () => rows[Math.floor(rand() * n)]!);
    replicates.push(sharesFrom(sample, p)?.share ?? new Array<number>(p).fill(0));
  }
  return { ok: true, value: { n, r2: point.r2, dimensionIds: ids, share: point.share, replicates } };
}

// ─── Driver: mapeamento, referência e mistura ───────────────────────────────────

function copsoqStrengths(registry: CrosswalkRegistry): Map<string, Map<string, number>> {
  const dims = new Map(registry.dimensions.map((d) => [d.id, d]));
  const out = new Map<string, Map<string, number>>();
  for (const c of registry.cells) {
    const d = dims.get(c.dimensionId);
    if (!d || d.instrument !== "copsoq" || d.isOutcome) continue;
    const m = out.get(c.driverId) ?? new Map<string, number>();
    m.set(c.dimensionId, c.strength);
    out.set(c.driverId, m);
  }
  return out;
}

const normalize = (xs: number[]) => {
  const s = xs.reduce((a, b) => a + b, 0);
  return s > 0 ? xs.map((x) => x / s) : xs.map(() => 1 / xs.length);
};

/** Camada 1 (referência): peso de cada driver pelo território que a matriz lhe atribui no Q1. */
export function referenceImportance(registry: CrosswalkRegistry): Record<string, number> {
  const st = copsoqStrengths(registry);
  const raw = registry.drivers.map((d) => [...(st.get(d.id)?.values() ?? [])].reduce((a, b) => a + b, 0));
  const norm = normalize(raw);
  return Object.fromEntries(registry.drivers.map((d, i) => [d.id, norm[i]!]));
}

function driverSharesFromDims(registry: CrosswalkRegistry, dimIds: readonly string[], share: readonly number[]): number[] {
  const st = copsoqStrengths(registry);
  const byDim = new Map(dimIds.map((d, i) => [d, share[i]!]));
  return normalize(
    registry.drivers.map((d) => {
      const m = st.get(d.id);
      if (!m) return 0;
      let num = 0;
      for (const [dim, s] of m) num += s * (byDim.get(dim) ?? 0);
      return num;
    }),
  );
}

export interface DriverImportance {
  driverId: string;
  referencia: number;
  empirica: number | null;
  ic: [number, number] | null;
  /** Importância usada na prioridade (mistura w·empírica + (1−w)·referência). */
  combinada: number;
}

export type ConfidenceStamp = "referencia" | "mista" | "empirica";

export interface DriverImportanceReading {
  n: number;
  w: number;
  r2: number | null;
  selo: ConfidenceStamp;
  methodVersion: string;
  matrixVersion: string;
  drivers: DriverImportance[];
}

export const blendWeight = (n: number) => (n >= IMPORTANCIA_N_MIN ? n / (n + IMPORTANCIA_PRIOR_N) : 0);
export const confidenceStamp = (w: number): ConfidenceStamp => (w <= 0 ? "referencia" : w < 0.75 ? "mista" : "empirica");

const percentile = (sorted: readonly number[], q: number) => {
  if (sorted.length === 0) return 0;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sorted[lo]! + (sorted[hi]! - sorted[lo]!) * (pos - lo);
};

/** Importância por driver: referência sempre; empírica e IC quando a medida dimensional existe. */
export function driverImportance(registry: CrosswalkRegistry, dims: DimensionImportance | null): DriverImportanceReading {
  const ref = referenceImportance(registry);
  const n = dims?.n ?? 0;
  const w = dims ? blendWeight(n) : 0;
  const point = dims ? driverSharesFromDims(registry, dims.dimensionIds, dims.share) : null;
  const reps = dims ? dims.replicates.map((r) => driverSharesFromDims(registry, dims.dimensionIds, r)) : [];
  return {
    n,
    w,
    r2: dims?.r2 ?? null,
    selo: confidenceStamp(w),
    methodVersion: METHOD_VERSION,
    matrixVersion: registry.version,
    drivers: registry.drivers.map((d, i) => {
      const emp = point ? point[i]! : null;
      const col = reps.map((r) => r[i]!).sort((a, b) => a - b);
      return {
        driverId: d.id,
        referencia: ref[d.id]!,
        empirica: emp,
        ic: emp !== null && col.length > 0 ? [percentile(col, 0.025), percentile(col, 0.975)] : null,
        combinada: emp !== null ? w * emp + (1 - w) * ref[d.id]! : ref[d.id]!,
      };
    }),
  };
}

// ─── Lacuna de controle e prioridade ────────────────────────────────────────────

const TIER_WEIGHT: Record<ControlTier, number> = { eliminacao: 4, organizacao: 3, administrativa: 2, monitoramento: 1 };

/** 1 − cobertura dos níveis da hierarquia previstos para o driver por ações registradas no plano. */
export function controlGap(catalogTiers: readonly ControlTier[], registeredTiers: readonly ControlTier[]): number {
  const expected = new Set<ControlTier>(catalogTiers.length > 0 ? catalogTiers : (Object.keys(TIER_WEIGHT) as ControlTier[]));
  const has = new Set(registeredTiers);
  let total = 0;
  let covered = 0;
  for (const t of expected) {
    total += TIER_WEIGHT[t];
    if (has.has(t)) covered += TIER_WEIGHT[t];
  }
  return total > 0 ? Math.round((1 - covered / total) * 100) / 100 : 1;
}

export interface DriverPriority {
  driverId: string;
  /** 0..1 — carga média ponderada das dimensões visíveis do driver. */
  exposicao: number | null;
  /** 0..1 — importância combinada relativa ao driver mais importante. */
  importancia: number;
  /** 0..1 — parte da hierarquia de controle ainda sem ação registrada. */
  lacuna: number;
  /** 0..100 — exposição × importância × lacuna. */
  prioridade: number | null;
}

/** Prioridade = exposição × importância × lacuna (nulo sem exposição publicada). Ordenada. */
export function driverPriorities(
  registry: CrosswalkRegistry,
  exposures: readonly DimensionExposure[],
  importance: DriverImportanceReading,
  gaps: Readonly<Record<string, number>>,
): DriverPriority[] {
  const st = copsoqStrengths(registry);
  const load = new Map(exposures.filter((e) => e.visible !== false).map((e) => [e.dimensionId, e.load]));
  const maxImp = Math.max(...importance.drivers.map((d) => d.combinada), 1e-9);
  const rows = importance.drivers.map((d) => {
    let num = 0;
    let den = 0;
    for (const [dim, s] of st.get(d.driverId) ?? []) {
      const l = load.get(dim);
      if (l === undefined) continue;
      num += s * l;
      den += s;
    }
    const exposicao = den > 0 ? Math.round((num / den / 100) * 100) / 100 : null;
    const imp = Math.round((d.combinada / maxImp) * 100) / 100;
    const lacuna = gaps[d.driverId] ?? 1;
    return {
      driverId: d.driverId,
      exposicao,
      importancia: imp,
      lacuna,
      prioridade: exposicao === null ? null : Math.round(exposicao * imp * lacuna * 100),
    };
  });
  return rows.sort((a, b) => (b.prioridade ?? -1) - (a.prioridade ?? -1) || a.driverId.localeCompare(b.driverId));
}

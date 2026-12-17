// Camada empírica da matriz (W5) · contrato e transformação pura. Isomórfico, mas a parte que toca
// respostas individuais (respondentScores, importanciaDeRespostas) só é chamada no servidor; o que
// sai para o cliente é o contrato `ImportanciaQ1`, só com agregados por driver (sem réplicas, sem
// linha por pessoa, sem recorte). A demonstração vive em `importancia-q1.demo.ts`.
import {
  controlGap,
  dimensionImportance,
  driverImportance,
  IMPORTANCIA_N_MIN,
  type DriverImportanceReading,
} from "@/engine/nr1/importancia-empirica-engine";
import type { ControlTier, PgrMeasureSeed } from "@/engine/nr1/pgr-engine";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";

/** Desfecho de bem-estar do instrumento usado como critério (efeito; nunca célula de driver). */
export const IMPORTANCIA_OUTCOME = "burnout";

export type ImportanciaMotivo = "sem_onda_encerrada" | "n_insuficiente" | "sem_sinal" | "sem_desfecho";

export type ImportanciaQ1 =
  | { origem: "q1_empirico"; onda: string; fechadaEm: string; leitura: DriverImportanceReading; lacunas: Record<string, number> }
  | { origem: "demo_sintetica"; leitura: DriverImportanceReading; lacunas: Record<string, number> }
  | { origem: "referencia"; motivo: ImportanciaMotivo; n: number | null; leitura: DriverImportanceReading; lacunas: Record<string, number> };

export type ImportanciaQ1Outcome = { ok: true; importancia: ImportanciaQ1 } | { ok: false; category: string; error: string };

const EXPOSURE_DIMS = NR1_CROSSWALK.dimensions.filter((d) => d.instrument === "copsoq" && !d.isOutcome).map((d) => d.id);

export interface ScoringItem {
  itemId: string;
  pillarId: string;
  reverse?: boolean;
}

/** Escore por respondente e pilar (média dos itens, com reversão). Só no servidor. */
export function respondentScores(
  submissions: ReadonlyArray<{ answers: Readonly<Record<string, unknown>> }>,
  items: readonly ScoringItem[],
  scale: { min: number; max: number },
): Array<Record<string, number>> {
  const byPillar = new Map<string, ScoringItem[]>();
  for (const it of items) byPillar.set(it.pillarId, [...(byPillar.get(it.pillarId) ?? []), it]);
  return submissions.map((s) => {
    const out: Record<string, number> = {};
    for (const [pillar, its] of byPillar) {
      const vals = its
        .map((it) => {
          const raw = Number(s.answers[it.itemId]);
          if (!Number.isFinite(raw)) return null;
          return it.reverse ? scale.min + scale.max - raw : raw;
        })
        .filter((v): v is number => v !== null);
      if (vals.length > 0) out[pillar] = vals.reduce((a, b) => a + b, 0) / vals.length;
    }
    return out;
  });
}

/** Lacuna de controle por driver: níveis da hierarquia do catálogo ainda sem ação registrada. */
export function lacunasDeAcoes(
  actions: ReadonlyArray<{ driverId?: string; tier?: ControlTier; count: number }>,
  measures: readonly PgrMeasureSeed[],
): Record<string, number> {
  return Object.fromEntries(
    NR1_CROSSWALK.drivers.map((d) => [
      d.id,
      controlGap(
        measures.filter((m) => m.driverId === d.id).map((m) => m.tier),
        actions.filter((a) => a.driverId === d.id && a.tier && a.count > 0).map((a) => a.tier!),
      ),
    ]),
  );
}

/** Leitura só de referência (camada 1), usada abaixo das portas. */
export function leituraReferencia(): DriverImportanceReading {
  return driverImportance(NR1_CROSSWALK, null);
}

/**
 * Respostas de UMA onda encerrada → importância por driver. Abaixo de n = 50 (ou sem sinal), cai
 * para a referência e diz por quê. Nada por pessoa sai daqui: as linhas morrem nesta função.
 */
export function importanciaDeRespostas(
  rows: ReadonlyArray<Record<string, number>>,
  onda: { id: string; fechadaEm: string },
  lacunas: Record<string, number>,
): ImportanciaQ1 {
  if (rows.length < IMPORTANCIA_N_MIN) return { origem: "referencia", motivo: "n_insuficiente", n: rows.length, leitura: leituraReferencia(), lacunas };
  if (!rows.some((r) => Number.isFinite(r[IMPORTANCIA_OUTCOME]))) return { origem: "referencia", motivo: "sem_desfecho", n: rows.length, leitura: leituraReferencia(), lacunas };
  const dims = dimensionImportance({ rows, dimensionIds: EXPOSURE_DIMS, outcomeId: IMPORTANCIA_OUTCOME });
  if (!dims.ok) {
    return { origem: "referencia", motivo: dims.reason === "n_insuficiente" ? "n_insuficiente" : "sem_sinal", n: dims.n, leitura: leituraReferencia(), lacunas };
  }
  return { origem: "q1_empirico", onda: onda.id.slice(0, 8), fechadaEm: onda.fechadaEm, leitura: driverImportance(NR1_CROSSWALK, dims.value), lacunas };
}

/** Leitura pronta para a tela (sempre há uma: no mínimo a referência). */
export function leituraDe(i: ImportanciaQ1 | null | undefined): DriverImportanceReading {
  return i ? i.leitura : leituraReferencia();
}

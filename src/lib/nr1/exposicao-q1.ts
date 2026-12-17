// Ponto único de EXPOSIÇÃO do Q1 (W3). A /matriz, o catálogo de drivers e o Mundo do Driver leem a
// exposição COPSOQ agregada por aqui — nunca direto de mock. Este arquivo é isomórfico e só tem o
// contrato e a transformação pura do dado REAL; a demonstração vive em `exposicao-q1.demo.ts`, para
// que o caminho real não importe persona de setor nem fixture (teste de origem).
//
// Regras: só dimensões visíveis (n ≥ 5) carregam valor; a protegida não leva valor nem nome para o
// cliente, só entra na contagem de protegidas. Desfechos (burnout, comportamentos ofensivos) nunca
// entram: são efeito, não exposição. A versão da matriz acompanha toda leitura (I9).
import type { CicloPublicado } from "@/engine/nr1/reavaliacao-engine";
import type { DimensionExposure } from "@/engine/nr1/crosswalk-engine";
import type { LoadScoreDimension } from "@/engine/nr1/crosswalk-engine";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";

export type ExposicaoQ1 =
  | {
      origem: "q1_publicado";
      /** Identificador da coorte publicada (ciclo selado no Cofre de Ciclos). */
      ciclo: string;
      fechadoEm: string;
      exposures: DimensionExposure[];
      protegidas: number;
      matrixVersion: string;
    }
  | { origem: "demo_setor"; packId: string; exposures: DimensionExposure[]; protegidas: number; matrixVersion: string }
  | { origem: "sem_medicao"; matrixVersion: string }
  | { origem: "protegida"; ciclo: string; fechadoEm: string; matrixVersion: string };

export type ExposicaoQ1Outcome = { ok: true; exposicao: ExposicaoQ1 } | { ok: false; category: string; error: string };

export interface CapsulaPublicada {
  cohortId: string;
  closedOn: string;
  dimensions: readonly LoadScoreDimension[];
}

const OUTCOMES = new Set(NR1_CROSSWALK.dimensions.filter((d) => d.isOutcome).map((d) => d.id));
const COPSOQ = new Set(NR1_CROSSWALK.dimensions.filter((d) => d.instrument === "copsoq" && !d.isOutcome).map((d) => d.id));

/** Só o que pode sair: dimensão COPSOQ de exposição, visível e com carga em 0..100. */
export function exposicoesPublicaveis(dims: readonly LoadScoreDimension[]): { exposures: DimensionExposure[]; protegidas: number } {
  const exposures: DimensionExposure[] = [];
  let protegidas = 0;
  for (const d of dims) {
    if (OUTCOMES.has(d.dimensionId) || !COPSOQ.has(d.dimensionId)) continue;
    if (!d.visible || !Number.isFinite(d.loadScore)) {
      protegidas += 1;
      continue;
    }
    exposures.push({ dimensionId: d.dimensionId, load: Math.max(0, Math.min(100, Math.round(d.loadScore))), visible: true });
  }
  return { exposures, protegidas };
}

/** Exposição REAL: a coorte publicada mais recente. Puro (o servidor injeta o histórico). */
/** Série de ciclos publicados para a marca de eficácia (W6): mesmas regras de `exposicoesPublicaveis`. */
export function ciclosPublicados(history: readonly CapsulaPublicada[]): CicloPublicado[] {
  return history.map((c) => ({ cycleId: c.cohortId, closedOn: c.closedOn.slice(0, 10), exposures: exposicoesPublicaveis(c.dimensions).exposures }));
}

export function exposicaoDeCapsulas(history: readonly CapsulaPublicada[]): ExposicaoQ1 {
  const matrixVersion = NR1_CROSSWALK.version;
  const latest = history[history.length - 1];
  if (!latest) return { origem: "sem_medicao", matrixVersion };
  const { exposures, protegidas } = exposicoesPublicaveis(latest.dimensions);
  if (exposures.length === 0) return { origem: "protegida", ciclo: latest.cohortId, fechadoEm: latest.closedOn, matrixVersion };
  return { origem: "q1_publicado", ciclo: latest.cohortId, fechadoEm: latest.closedOn, exposures, protegidas, matrixVersion };
}

/** Exposições prontas para o ranking do crosswalk (vazio quando não há medição publicável). */
export function exposuresDe(e: ExposicaoQ1 | null | undefined): DimensionExposure[] {
  return e && (e.origem === "q1_publicado" || e.origem === "demo_setor") ? e.exposures : [];
}

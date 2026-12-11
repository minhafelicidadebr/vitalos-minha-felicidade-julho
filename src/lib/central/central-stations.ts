// Central de Implementação · estações Q1–Q5 do mapa. Funções puras.
// Título, instrumento e pergunta vêm do conteúdo do guia; o selo vem do registro.
import type { GuideLens } from "@/domain/guide/guide-types";
import { availabilityEntry } from "@/lib/guide/guide-entry";
import { centralSeal, type CentralSeal } from "./central-seal";

/** Capacidade principal de cada etapa (a que dá o selo da estação). */
export const STATION_CAPABILITY: Record<GuideLens, string> = {
  Q1: "q1.preparacao",
  Q2: "q2.leitura_plano",
  Q3: "q3.vitalidade_001",
  Q4: "q4.percurso_individual",
  Q5: "q5.relatorio",
};

/** Capacidade adicional mostrada na estação (Q1: a coleta oficial, separada da preparação). */
export const STATION_EXTRA: Partial<Record<GuideLens, string>> = {
  Q1: "q1.coleta",
};

export interface CentralLensSummary {
  lens: GuideLens;
  title: string;
  instrument: string;
  question: string;
  /** Voz da etapa para a perspectiva de quem lê (enterprise-guide.ts), quando houver. */
  voice?: string;
}

export interface CentralStation extends CentralLensSummary {
  seal: CentralSeal;
  extra: { label: string; seal: CentralSeal } | null;
  active: boolean;
}

export function buildStations(lenses: CentralLensSummary[], environment: string, activeStage: GuideLens | null): CentralStation[] {
  return lenses.map((l) => {
    const extra = STATION_EXTRA[l.lens];
    return {
      ...l,
      seal: centralSeal(STATION_CAPABILITY[l.lens], environment),
      // O rótulo vem do próprio registro: nenhum texto de capacidade digitado aqui.
      extra: extra ? { label: availabilityEntry(extra)?.capability ?? extra, seal: centralSeal(extra, environment) } : null,
      active: l.lens === activeStage,
    };
  });
}

// E1 · Ponte SERVER-ONLY do protótipo de triagem sentinela.
//
// Único ponto onde respostas individuais encontram o motor sentinela. O carregador é injetado
// (o protótipo não lê banco: a coleta real do Q1 segue bloqueada e nenhuma tabela nova foi
// criada). A saída é só a publicação por recorte — sem respostas, sem contagem, sem escore.
// Não está ligado a nenhuma rota nem à agregação de cápsulas.

import {
  SENTINEL_CONFIG_REAL_V1,
  computeSentinelTriage,
  sentinelPublicationDecision,
  type SentinelConfig,
  type SentinelPartition,
  type SentinelPublication,
  type SentinelRespondent,
  type SentinelResult,
} from "@/engine/nr1/sentinel-triage-engine";

export interface SentinelRunDeps {
  loadRespondents: () => Promise<SentinelRespondent[]>;
  partitions: SentinelPartition[];
  disclosurePartition?: string;
  /** Contrato gravado na onda quando ela abriu; troca de versão no ciclo é recusada. */
  recordedConfigId: string;
  config?: SentinelConfig;
  lastPublishedN: number | null;
  dataOrigin: "synthetic" | "real";
}

export type SentinelRunResult =
  | { ok: false; reason: "version_mismatch" | "load_error" }
  | { ok: true; publication: Exclude<SentinelPublication, "publish">; result: null }
  | { ok: true; publication: "publish"; result: SentinelResult };

export async function runSentinelTriage(deps: SentinelRunDeps): Promise<SentinelRunResult> {
  const config = deps.config ?? SENTINEL_CONFIG_REAL_V1;
  // Troca de versão no meio do ciclo: nunca recalcular uma onda com regra diferente da aberta.
  if (config.id !== deps.recordedConfigId) return { ok: false, reason: "version_mismatch" };
  let respondents: SentinelRespondent[];
  try {
    respondents = await deps.loadRespondents();
  } catch {
    return { ok: false, reason: "load_error" };
  }
  const publication = sentinelPublicationDecision(deps.lastPublishedN, respondents.length, config.k);
  if (publication !== "publish") return { ok: true, publication, result: null };
  const result = computeSentinelTriage({
    config,
    respondents,
    partitions: deps.partitions,
    disclosurePartition: deps.disclosurePartition,
    dataOrigin: deps.dataOrigin,
  });
  // Projeção explícita: nada de `respondents` atravessa esta fronteira.
  return { ok: true, publication, result: JSON.parse(JSON.stringify(result)) as SentinelResult };
}

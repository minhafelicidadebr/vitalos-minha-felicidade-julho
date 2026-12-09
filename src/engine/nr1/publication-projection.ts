// Q1 · projeção de PUBLICAÇÃO dos recortes (rodada de supressão, 09/12/2026).
//
// O motor de cobertura e o da triagem calculam, internamente, quais recortes são protegidos e
// por quê (n < k ou supressão secundária). Nada disso sai para a tela: a publicação remove os
// recortes protegidos (chave e motivo) e deixa só os publicáveis. A orientação ao usuário é uma
// mensagem genérica, CONSTANTE (aparece com 0, 1 ou vários recortes suprimidos), de modo que a
// tela não revela quantos nem quais recortes foram suprimidos.

import type { CoverageCell, CoverageResult } from "./coverage-engine";
import type { SentinelDisclosure, SentinelResult } from "./sentinel-triage-engine";

/** Célula publicada: "protegido" nunca carrega motivo (n < k e secundária ficam indistinguíveis). */
export type PublishedCell = Exclude<CoverageCell, { state: "protected" }> | { state: "protected" };

export interface PublishedCoverage {
  paramsId: string;
  referencePct: number;
  referenceStatus: CoverageResult["referenceStatus"];
  total: PublishedCell;
  /** Só recortes publicáveis; recortes suprimidos não aparecem (nem a chave). */
  recortes: Array<{ key: string; cell: Exclude<CoverageCell, { state: "protected" }> }>;
  blocking: false;
}

const stripReason = (c: CoverageCell): PublishedCell => (c.state === "protected" ? { state: "protected" } : c);

export function publishCoverage(c: CoverageResult): PublishedCoverage {
  return {
    paramsId: c.paramsId,
    referencePct: c.referencePct,
    referenceStatus: c.referenceStatus,
    total: stripReason(c.total),
    recortes: c.recortes.flatMap((r) => (r.cell.state === "protected" ? [] : [{ key: r.key, cell: r.cell }])),
    blocking: false,
  };
}

/** Chaves publicadas (o resto é suprimido e não pode ser nomeado em nenhuma outra superfície). */
export function publishedKeys(c: CoverageResult): Set<string> {
  return new Set(c.recortes.filter((r) => r.cell.state !== "protected").map((r) => r.key));
}

export type PublishedSentinel =
  | Exclude<SentinelResult, { status: "computed" }>
  | (Omit<Extract<SentinelResult, { status: "computed" }>, "partitions"> & {
      partitions: Array<{ partitionId: string; recortes: Array<{ key: string; disclosure: SentinelDisclosure }> }>;
    });

/** Triagem: recortes protegidos saem da lista; partições não divulgadas não listam recortes. */
export function publishSentinel(r: SentinelResult): PublishedSentinel {
  if (r.status !== "computed") return r;
  return {
    ...r,
    partitions: r.partitions.map((p) => ({
      partitionId: p.partitionId,
      recortes: p.recortes
        .filter((x) => x.disclosure.state !== "protected" && x.disclosure.state !== "not_disclosed")
        .map((x) => ({ key: x.key, disclosure: x.disclosure })),
    })),
  };
}

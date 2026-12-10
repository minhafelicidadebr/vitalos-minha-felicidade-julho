// Q1 · agrupamento de recortes pequenos — SÓ NO ENSAIO SINTÉTICO (rodada T, 10/12/2026).
//
// Junta, ANTES da coleta, recortes cujo quadro declarado é menor que um mínimo num único recorte
// agrupado, para que a leitura por grupo tenha chance de sair. Decide pelo QUADRO declarado (nunca
// pelas respostas), então o agrupamento não depende de quem respondeu.
// Uso real DESLIGADO por construção: sem critério metodológico aprovado (pendência P-T-1), qualquer
// origem diferente de "synthetic" é recusada.

export interface DeclaredCut {
  key: string;
  headcount: number;
}

export type GroupingResult =
  | { status: "refused"; reason: "criterio_metodologico_pendente" }
  | { status: "grouped"; mode: "ensaio_sintetico"; cuts: Array<{ key: string; members: string[]; headcount: number }> };

export const SMALL_CUT_GROUPING_SYNTHETIC = { id: "q1-agrupamento.ensaio-sintetico", minHeadcount: 10 } as const;

export function groupSmallCuts(
  declared: readonly DeclaredCut[],
  dataOrigin: "synthetic" | "real",
  params: { minHeadcount: number } = SMALL_CUT_GROUPING_SYNTHETIC,
): GroupingResult {
  if (dataOrigin !== "synthetic") return { status: "refused", reason: "criterio_metodologico_pendente" };
  const big = declared.filter((c) => c.headcount >= params.minHeadcount);
  const small = declared.filter((c) => c.headcount < params.minHeadcount);
  const cuts = big.map((c) => ({ key: c.key, members: [c.key], headcount: c.headcount }));
  if (small.length > 0) {
    const merged = { key: "agrupado", members: small.map((c) => c.key), headcount: small.reduce((s, c) => s + c.headcount, 0) };
    // Agrupado ainda pequeno: junta ao menor recorte grande, para não criar outro recorte pequeno.
    if (merged.headcount < params.minHeadcount && cuts.length > 0) {
      const target = [...cuts].sort((a, b) => a.headcount - b.headcount || a.key.localeCompare(b.key))[0]!;
      target.members.push(...merged.members);
      target.headcount += merged.headcount;
      target.key = "agrupado";
    } else cuts.push(merged);
  }
  return { status: "grouped", mode: "ensaio_sintetico", cuts };
}

// E3 · Cobertura (adesão) por recorte — NR-1 1.5.3.3 (participação dos trabalhadores).
//
// Taxa de adesão = respostas válidas do recorte ÷ quadro INFORMADO pela empresa para o recorte.
// É medida de participação, nunca de representatividade: o motor não conclui nada sobre
// representar o grupo, e a referência de cobertura é um PARÂMETRO SINTÉTICO (não norma, não
// corte publicado; decisão da fundadora, 09/12/2026: demonstrativo, sem efeito na classificação de risco). Abaixo da referência gera AVISO; com n ≥ k nunca bloqueia nada.
//
// Privacidade: recorte com n < k fica protegido (sem taxa, sem contagem). Como o total e as
// taxas visíveis permitem reconstruir o n somado dos protegidos por diferença, aplica-se
// SUPRESSÃO SECUNDÁRIA: enquanto houver recorte protegido e a soma dos protegidos for < k,
// protege-se também o menor recorte visível. Assim a diferença total − visíveis nunca isola
// um grupo menor que k.
//
// Engine ≠ Domínio: só códigos e números; rótulos em `src/domain`.

export interface CoverageParams {
  id: string;
  k: number;
  /** Referência de adesão 0..1 — DEMONSTRATIVA, só para disparar aviso; sem efeito na classificação de risco. */
  reference: { value: number; status: "parametro_demonstrativo" };
}

export const COVERAGE_PARAMS_V1: CoverageParams = {
  id: "q1-coverage.v1",
  k: 5,
  reference: { value: 0.6, status: "parametro_demonstrativo" },
};

export interface CoverageRecorteInput {
  key: string;
  /** Respostas válidas agregadas (contagem do servidor, nunca lista de pessoas). */
  responses: number;
  /** Quadro informado pela empresa para o recorte. null = não informado. */
  headcount: number | null;
}

export type CoverageWarning = "below_reference" | "headcount_below_responses";

export type CoverageCell =
  | { state: "protected"; reason: "below_k" | "secondary" }
  | { state: "no_headcount" }
  | { state: "inconsistent"; warning: "headcount_below_responses" }
  | { state: "visible"; ratePct: number; warning: "below_reference" | null };

export interface CoverageResult {
  paramsId: string;
  referencePct: number;
  referenceStatus: "parametro_demonstrativo";
  total: CoverageCell;
  recortes: Array<{ key: string; cell: CoverageCell }>;
  /** Nunca true quando k ≥ 5: cobertura baixa é aviso, não bloqueio. */
  blocking: false;
}

function rateCell(responses: number, headcount: number | null, p: CoverageParams): CoverageCell {
  if (headcount === null || !Number.isFinite(headcount) || headcount <= 0) return { state: "no_headcount" };
  if (responses > headcount) return { state: "inconsistent", warning: "headcount_below_responses" };
  const ratePct = Math.round((responses / headcount) * 100);
  return { state: "visible", ratePct, warning: responses / headcount < p.reference.value ? "below_reference" : null };
}

export function computeCoverage(recortes: CoverageRecorteInput[], params: CoverageParams = COVERAGE_PARAMS_V1): CoverageResult {
  const k = Math.max(5, params.k);
  const valid = (n: number) => (Number.isSafeInteger(n) && n > 0 ? n : 0);
  const protectedKeys = new Set(recortes.filter((r) => valid(r.responses) < k).map((r) => r.key));
  const secondary = new Set<string>();
  const sumProtected = () =>
    recortes.filter((r) => protectedKeys.has(r.key) || secondary.has(r.key)).reduce((s, r) => s + valid(r.responses), 0);
  if (protectedKeys.size > 0) {
    const visibleBySize = recortes
      .filter((r) => !protectedKeys.has(r.key))
      .sort((a, b) => valid(a.responses) - valid(b.responses) || a.key.localeCompare(b.key));
    for (const r of visibleBySize) {
      if (sumProtected() >= k) break;
      secondary.add(r.key);
    }
  }

  const totalResponses = recortes.reduce((s, r) => s + valid(r.responses), 0);
  const allHeadcounts = recortes.every((r) => r.headcount !== null && Number.isFinite(r.headcount) && r.headcount > 0);
  const totalHeadcount = allHeadcounts ? recortes.reduce((s, r) => s + (r.headcount as number), 0) : null;
  const total: CoverageCell =
    totalResponses < k ? { state: "protected", reason: "below_k" } : rateCell(totalResponses, totalHeadcount, params);

  return {
    paramsId: params.id,
    referencePct: Math.round(params.reference.value * 100),
    referenceStatus: params.reference.status,
    total,
    recortes: recortes.map((r) => ({
      key: r.key,
      cell: protectedKeys.has(r.key)
        ? { state: "protected", reason: "below_k" }
        : secondary.has(r.key)
          ? { state: "protected", reason: "secondary" }
          : rateCell(valid(r.responses), r.headcount, params),
    })),
    blocking: false,
  };
}

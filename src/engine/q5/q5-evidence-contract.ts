// Contrato de evidências do Q5 (recorte 5.0) — puro, sem importar de domain/ nem de lib/.
//
// A síntese anual só pode afirmar o que os registros autorizados do ciclo sustentam, e cada afirmação
// aponta FASE, ORIGEM, PERÍODO e COBERTURA, com as LIMITAÇÕES da fase. Quatro fases ficam separadas e
// nunca se convertem entre si: execução → decisão → mudança observada → efeito avaliado.
//
//   execução          a ação aconteceu (não prova melhora)
//   decisão           alguém decidiu/registrou algo (não prova execução nem resultado)
//   mudança observada comparação entre leituras publicadas de ciclos diferentes (não estabelece causa)
//   efeito avaliado   só com protocolo de eficácia registrado; sem ele a fase fica vazia, dita como tal
//
// Regras de privacidade e linguagem (CLAUDE.md: k-anonymity ≥ 5; "mudança observada", nunca impacto garantido):
//  · leitura de coorte abaixo do limiar, ou sem contagem informada, não entra e não mostra número;
//  · registro sem origem, sem período ou sem cobertura não entra (vai para `excluded` com o motivo);
//  · afirmação causal/garantida no texto não entra;
//  · efeito "avaliado" sem referência de protocolo não entra.
// O motor nunca recebe conteúdo livre de evidência: só o texto da afirmação já redigido pelo chamador.

export type Q5Phase = "execution" | "decision" | "observed_change" | "evaluated_effect";

export const Q5_PHASE_ORDER: readonly Q5Phase[] = ["execution", "decision", "observed_change", "evaluated_effect"];

export interface Q5Origin {
  lens: "Q1" | "Q2" | "Q3" | "Q4";
  /** Sistema/registro de onde veio (ex.: "plano de ação"). */
  source: string;
  /** Identificador estável do registro de origem. */
  reference: string;
}

export type Q5Coverage =
  | { kind: "organization_record" }
  | { kind: "cohort_reading"; participants: number | null }
  | { kind: "unknown" };

export interface Q5Record {
  id: string;
  phase: Q5Phase;
  statement: string;
  origin: Q5Origin | null;
  period: { from: string | null; to: string | null };
  coverage: Q5Coverage;
  /** `not_evaluated`: o registro declara que a fase ainda não foi avaliada (vira texto de fase vazia). */
  status?: "recorded" | "not_evaluated";
  /** Obrigatório para `evaluated_effect` com status `recorded`. */
  protocolRef?: string;
}

export interface Q5Row {
  id: string;
  statement: string;
  origin: Q5Origin;
  period: { from: string | null; to: string | null };
  coverage: string;
}

export interface Q5Section {
  phase: Q5Phase;
  title: string;
  rows: Q5Row[];
  /** Preenchido quando a fase não tem linhas: diz por que está vazia (nunca some em silêncio). */
  emptyReason: string | null;
  limitations: string[];
}

export type Q5ExclusionReason =
  | "origem_ausente"
  | "periodo_ausente"
  | "cobertura_ausente"
  | "abaixo_do_limiar_k"
  | "afirmacao_causal"
  | "efeito_sem_protocolo"
  | "fase_invalida";

export interface Q5Contract {
  cycleKey: string;
  generatedAt: string;
  kMin: number;
  sections: Q5Section[];
  excluded: Array<{ id: string; reason: Q5ExclusionReason }>;
  notices: string[];
}

const PHASE_TITLE: Record<Q5Phase, string> = {
  execution: "Execução registrada",
  decision: "Decisão registrada",
  observed_change: "Mudança observada",
  evaluated_effect: "Efeito avaliado",
};

const PHASE_LIMITATIONS: Record<Q5Phase, string[]> = {
  execution: ["Mostra que a ação aconteceu; não mostra que o indicador melhorou nem que a melhora veio dela."],
  decision: ["Registra a decisão tomada; não indica que foi executada nem que produziu resultado."],
  observed_change: ["Compara leituras publicadas de ciclos diferentes; descreve mudança observada e não estabelece causa."],
  evaluated_effect: ["Só aparece com protocolo de eficácia registrado; sem ele, a fase fica vazia e isso é dito."],
};

const PHASE_EMPTY: Record<Q5Phase, string> = {
  execution: "Sem execução registrada neste ciclo.",
  decision: "Sem decisão registrada neste ciclo.",
  observed_change: "Sem comparação entre leituras publicadas de ciclos diferentes neste ciclo.",
  evaluated_effect: "Efeito não avaliado: não há protocolo de eficácia registrado.",
};

const CAUSAL_CLAIM = /impacto garantid|comprovad[oa]\s+que|garant(e|iu|ido)\b|\bcausou\b|\bprovocou\b|graças a|resultado assegurad/i;

function coverageLabel(c: Q5Coverage, kMin: number): string | null {
  if (c.kind === "organization_record") return "Registro da organização";
  if (c.kind === "cohort_reading") return `Leitura publicada de coorte (mínimo de ${kMin} participações)`;
  return null;
}

/** Monta a síntese. Pura e determinística: mesma entrada, mesma saída. */
export function buildQ5EvidenceContract(input: {
  cycleKey: string;
  generatedAt: string;
  records: readonly Q5Record[];
  kMin?: number;
}): Q5Contract {
  const kMin = input.kMin ?? 5;
  const rowsByPhase = new Map<Q5Phase, Array<Q5Row & { sortKey: string }>>();
  const notEvaluated = new Map<Q5Phase, string>();
  const excluded: Q5Contract["excluded"] = [];

  for (const r of input.records) {
    if (!Q5_PHASE_ORDER.includes(r.phase)) {
      excluded.push({ id: r.id, reason: "fase_invalida" });
      continue;
    }
    if (r.status === "not_evaluated") {
      // Declaração de "ainda não avaliado" vale só para a fase de efeito; nas demais é registro inválido.
      if (r.phase === "evaluated_effect" && !notEvaluated.has(r.phase)) notEvaluated.set(r.phase, r.statement);
      else if (r.phase !== "evaluated_effect") excluded.push({ id: r.id, reason: "fase_invalida" });
      continue;
    }
    if (!r.origin || !r.origin.reference || !r.origin.source) {
      excluded.push({ id: r.id, reason: "origem_ausente" });
      continue;
    }
    if (!r.period.from && !r.period.to) {
      excluded.push({ id: r.id, reason: "periodo_ausente" });
      continue;
    }
    if (r.coverage.kind === "unknown") {
      excluded.push({ id: r.id, reason: "cobertura_ausente" });
      continue;
    }
    if (r.coverage.kind === "cohort_reading" && (r.coverage.participants === null || r.coverage.participants < kMin)) {
      excluded.push({ id: r.id, reason: "abaixo_do_limiar_k" });
      continue;
    }
    if (CAUSAL_CLAIM.test(r.statement)) {
      excluded.push({ id: r.id, reason: "afirmacao_causal" });
      continue;
    }
    if (r.phase === "evaluated_effect" && !r.protocolRef) {
      excluded.push({ id: r.id, reason: "efeito_sem_protocolo" });
      continue;
    }
    const label = coverageLabel(r.coverage, kMin)!;
    const list = rowsByPhase.get(r.phase) ?? [];
    list.push({
      id: r.id,
      statement: r.statement,
      origin: r.origin,
      period: r.period,
      coverage: label,
      sortKey: `${r.period.from ?? r.period.to ?? ""}|${r.id}`,
    });
    rowsByPhase.set(r.phase, list);
  }

  const sections: Q5Section[] = Q5_PHASE_ORDER.map((phase) => {
    const rows = (rowsByPhase.get(phase) ?? [])
      .sort((a, b) => (a.sortKey < b.sortKey ? -1 : a.sortKey > b.sortKey ? 1 : 0))
      .map(({ sortKey: _sortKey, ...row }) => row);
    return {
      phase,
      title: PHASE_TITLE[phase],
      rows,
      emptyReason: rows.length ? null : notEvaluated.get(phase) ?? PHASE_EMPTY[phase],
      limitations: PHASE_LIMITATIONS[phase],
    };
  });

  const notices = [
    "Síntese de registros autorizados do ciclo, em linguagem de mudança observada. Não promete impacto.",
  ];
  if (excluded.length) notices.push(`${excluded.length} registro(s) não entraram na síntese; os motivos estão em "excluded".`);

  return {
    cycleKey: input.cycleKey,
    generatedAt: input.generatedAt,
    kMin,
    sections,
    excluded: excluded.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)),
    notices,
  };
}

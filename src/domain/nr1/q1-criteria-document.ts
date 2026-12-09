// Documento de critérios do Q1 (NR-1 1.5.4.4.2.2) GERADO a partir do contrato do motor.
// Nada aqui é digitado à mão: cada número vem de `Q1_CRITERIA_V1`. O arquivo versionado em
// docs/vitalos/criterios/ é a saída deste gerador; o teste de paridade compara as duas coisas
// e também recalcula a classificação a partir das TABELAS do documento.

import type {
  CriteriaPriority,
  CriteriaProbabilityBand,
  CriteriaRiskLevel,
  CriteriaSeverityBand,
  Q1Criteria,
} from "@/engine/nr1/q1-criteria";

export const Q1_CRITERIA_DOC_PATH = "docs/vitalos/criterios/Q1_CRITERIOS_V1.md";

const PROB: Record<CriteriaProbabilityBand, string> = {
  baixa: "Baixa",
  media: "Média",
  alta: "Alta",
  muito_alta: "Muito alta",
};
const SEV: Record<CriteriaSeverityBand, string> = {
  leve: "Leve",
  moderada: "Moderada",
  alta: "Alta",
  severa: "Severa",
};
const LEVEL: Record<CriteriaRiskLevel, string> = {
  baixo: "Baixo",
  moderado: "Moderado",
  alto: "Alto",
  critico: "Crítico",
};
const PRIORITY: Record<CriteriaPriority, string> = {
  altissima: "Altíssima",
  alta: "Alta",
  moderada: "Moderada",
  baixa: "Baixa",
};
const SEV_ORIGIN: Record<Q1Criteria["severity"]["rules"][number]["when"], string> = {
  critical: "Célula do driver marcada como crítica",
  P0: "Célula prioritária P0",
  P1: "Célula prioritária P1",
  P2_ou_sem_celula: "Célula P2 ou nenhuma célula prioritária",
};

function bound(n: number): string {
  return Number.isFinite(n) ? String(n) : "—";
}

function deadline(d: Q1Criteria["deadlineByLevel"][CriteriaRiskLevel]): string {
  if (d.kind === "imediato") return "Imediato";
  if (d.kind === "continuo") return "Monitoramento contínuo";
  return `Menor que ${d.months} meses`;
}

export function renderQ1CriteriaDocument(c: Q1Criteria): string {
  const probRows = c.probability.map((p, i) => {
    const upper = i === 0 ? c.loadScale.max : c.probability[i - 1]!.minLoad;
    const lower = Number.isFinite(p.minLoad) ? p.minLoad : c.loadScale.min;
    const upperOp = i === 0 ? "≤" : "<";
    return `| ${p.band} | ${PROB[p.band]} | ${p.score} | ${lower} | ${upperOp} ${upper} |`;
  });
  const sevRows = c.severity.rules.map((r) => `| ${r.when} | ${SEV_ORIGIN[r.when]} | ${r.score} | ${r.band} | ${SEV[r.band]} |`);
  const levelRows = c.levels.map((l, i) => {
    const upper = i === 0 ? Math.max(...c.matrix.probabilityScores) * Math.max(...c.matrix.severityScores) : c.levels[i - 1]!.minScore - 1;
    return `| ${l.level} | ${LEVEL[l.level]} | ${bound(Number.isFinite(l.minScore) ? l.minScore : 1)} | ${upper} | ${PRIORITY[c.priorityByLevel[l.level]]} | ${deadline(c.deadlineByLevel[l.level])} |`;
  });
  const header = `| Probabilidade \\ Severidade | ${c.matrix.severityScores.join(" | ")} |`;
  const sep = `| --- | ${c.matrix.severityScores.map(() => "---").join(" | ")} |`;
  const matrixRows = [...c.matrix.probabilityScores].reverse().map((p) => {
    const cells = c.matrix.severityScores.map((s) => {
      const score = p * s;
      const lvl = c.levels.find((l) => score >= l.minScore)!.level;
      return `${score} ${lvl}`;
    });
    return `| ${p} | ${cells.join(" | ")} |`;
  });
  const t = c.tolerability;
  return [
    `# Critérios de avaliação de risco psicossocial · ${c.id}`,
    "",
    "> Documento gerado por `src/domain/nr1/q1-criteria-document.ts` a partir de `src/engine/nr1/q1-criteria.ts`.",
    "> Não edite à mão: rode `bun scripts/generate-q1-criteria-doc.ts`. O teste `q1-criteria-parity.test.ts` falha se este arquivo e o cálculo divergirem.",
    "",
    `Versão ${c.version} · estado: ${c.status}. Critério de gestão VitalOS para apoiar o inventário (NR-1 1.5.4.4.2.2); não é corte do instrumento COPSOQ nem da II-Br, e não substitui a avaliação do profissional de SST designado.`,
    "",
    "## 1. Probabilidade (pela carga média agregada da dimensão)",
    "",
    `Carga de entrada: ${c.loadScale.min}–${c.loadScale.max}, valor alto = maior exposição. A faixa vale da carga mínima (inclusive) ao limite superior.`,
    "",
    "| Código | Faixa | Pontos | Carga mínima | Limite superior |",
    "| --- | --- | --- | --- | --- |",
    ...probRows,
    "",
    "## 2. Severidade (origem estrutural)",
    "",
    "A severidade vem da célula prioritária mais forte do driver no crosswalk versionado; não vem da resposta das pessoas. Um desfecho nunca reclassifica a severidade sozinho.",
    "",
    "| Regra | Origem | Pontos | Código | Faixa |",
    "| --- | --- | --- | --- | --- |",
    ...sevRows,
    "",
    `## 3. Matriz ${c.matrix.probabilityScores.length}×${c.matrix.severityScores.length} (${c.matrix.operation} probabilidade × severidade)`,
    "",
    header,
    sep,
    ...matrixRows,
    "",
    "## 4. Níveis, prioridade e prazo",
    "",
    "| Código | Nível | Pontuação mínima | Pontuação máxima | Prioridade | Prazo de tratamento |",
    "| --- | --- | --- | --- | --- | --- |",
    ...levelRows,
    "",
    "## 5. Tolerabilidade",
    "",
    `- Nível ${LEVEL[t.immediateActionLevel]}: ação corretiva imediata, sempre.`,
    `- Demais níveis: tolerável só quando o risco residual estimado é ${LEVEL[t.tolerableResidual]}; caso contrário, adotar medidas de controle.`,
    `- Residual estimado: cai ${t.residualDrop.allSourceImplemented} nível(is) quando todas as medidas do risco estão implementadas e há ao menos uma medida na fonte (eliminação ou organização do trabalho); cai ${t.residualDrop.partialImplemented} quando parte está implementada; cai ${t.residualDrop.noSourceOrNone} sem medida na fonte ou sem execução. Medida individual (atenuante) nunca reduz o residual sozinha.`,
    "- O residual é estimativa orientativa, não promessa.",
    "",
  ].join("\n");
}

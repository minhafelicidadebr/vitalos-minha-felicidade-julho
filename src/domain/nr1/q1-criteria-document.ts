// Documento de critérios do Q1 (NR-1 1.5.4.4.2.2) GERADO a partir do contrato do motor.
// Nada aqui é digitado à mão: cada número vem de `Q1_CRITERIA_V1`. O arquivo versionado em
// docs/vitalos/criterios/ é a saída deste gerador; o teste de paridade compara as duas coisas
// e também recalcula a classificação a partir das TABELAS do documento.

import type {
  CriteriaCutStatus,
  CriteriaMethodGap,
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

const CUT_STATUS: Record<CriteriaCutStatus, string> = {
  criterio_interno_pendente_revisao_metodologica: "Critério interno VitalOS, pendente de revisão metodológica",
  sustentado_por_fonte_oficial: "Sustentado por fonte oficial",
};
const GAP: Record<CriteriaMethodGap, string> = {
  probabilidade_sem_eficacia_das_medidas:
    "Probabilidade: a NR-1 pede considerar as exigências da atividade e a eficácia das medidas de prevenção implementadas (1.5.4.4.5.3); aqui ela vem só da carga agregada do questionário. O SST completa a avaliação.",
  severidade_sem_magnitude_por_perigo:
    "Severidade: a NR-1 pede a magnitude da consequência de cada perigo, escolhendo a maior quando houver mais de uma (1.5.4.4.4 e 1.5.4.4.4.1); aqui ela vem da célula prioritária do crosswalk. O SST confirma por perigo.",
  prioridade_sem_numero_de_trabalhadores:
    "Prioridade: o número de trabalhadores possivelmente atingidos deve aumentar a prioridade de ação (1.5.5.2.1.1); esta versão ainda não aplica esse refinamento.",
};

/** Fontes oficiais conferidas em 09/12/2026 (URL, página e SHA-256 do arquivo baixado). */
export const Q1_CRITERIA_SOURCES = [
  {
    title: "MTE · Manual de interpretação e aplicação do GRO/PGR da NR-1 (2026)",
    url: "https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/manuais-e-publicacoes/2026/manual_gro_pgr_da_nr_1.pdf",
    sha256: "2865e511aa76e58e0d99528cb6f006657cf1c238168a3b3a24f0102a31afbca2",
    finding:
      "Critérios documentados pela organização (1.5.4.4.2.2, quadro 10). A matriz 5×5 da figura 31 é exemplo (ISO 45002:2023), não obrigação. Nenhuma metodologia ou questionário é prescrito (p. 114).",
  },
  {
    title: "MTE · Guia de informações sobre os Fatores de Riscos Psicossociais Relacionados ao Trabalho (2025)",
    url: "https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/guia-nr-01-revisado.pdf",
    sha256: "6f713c2b73743516794ec591a7e98daeecbdfc6ca7e19877b682d29b8c21a063",
    finding: "Remete aos critérios da organização para severidade, probabilidade, níveis e decisão (p. 9 e 12); não traz cortes.",
  },
  {
    title: "MTE · FAQ GRO e PGR da NR-01, v01 (27/04/2022), pergunta 48",
    url: "https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/pgr/faq-perguntas-e-respostas-gro-e-pgr-da-nr-01.pdf/@@download/file",
    sha256: "01c3f225c3ca29a0ec4cf5f5370768c60b8f05e18798212ebc4af2282c7d63ed",
    finding: "Não há matriz padronizada; o número de níveis fica a critério da organização (p. 39–40).",
  },
] as const;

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
    "## 6. Origem dos valores e estado metodológico",
    "",
    `- Faixas de probabilidade (${c.probability.filter((p) => Number.isFinite(p.minLoad)).map((p) => p.minLoad).reverse().join("/")}): ${CUT_STATUS[c.methodStatus.probabilityCuts]}.`,
    `- Cortes de nível (${c.levels.filter((l) => Number.isFinite(l.minScore)).map((l) => l.minScore).reverse().join("/")}): ${CUT_STATUS[c.methodStatus.levelCuts]}.`,
    `- Prazos por nível: ${CUT_STATUS[c.methodStatus.deadlines]}.`,
    "",
    "As fontes oficiais conferidas exigem critérios documentados pela organização, mas não fixam faixas, matriz nem pontos de corte. Os valores acima não vêm de nenhuma delas.",
    "",
    "Lacunas frente aos requisitos mínimos da NR-1:",
    "",
    ...c.methodStatus.gaps.map((g) => `- ${GAP[g]}`),
    "",
    "Fontes conferidas em 09/12/2026:",
    "",
    ...Q1_CRITERIA_SOURCES.map((f) => `- ${f.title}. ${f.finding} ${f.url} (SHA-256 ${f.sha256})`),
    "",
  ].join("\n");
}

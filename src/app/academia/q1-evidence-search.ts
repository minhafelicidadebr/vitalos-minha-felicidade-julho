import { nr1Guidance } from "./decision-lab-evidence";
import { q1LearningMatrix } from "./q1-learning-matrix";

const topics: Record<string, string> = {
  sobrecarga: "demands_at_work",
  prazo: "demands_at_work",
  prazos: "demands_at_work",
  ritmo: "demands_at_work",
  autonomia: "influence_development",
  apoio: "interpersonal_relationships",
  supervisao: "leadership",
  escala: "work_family_conflicts",
  horarios: "work_family_conflicts",
  assedio: "offensive_behaviours",
  retaliacao: "offensive_behaviours",
};

function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function searchQ1Evidence(query: string) {
  const input = normalize(query);
  if (!input) return { kind: "empty" } as const;

  if (/cortes? de portugal|semaforo portugues|versao portuguesa|faixas portuguesas/.test(input)) {
    return { kind: "answer", text: "A forma curta brasileira e a versão portuguesa têm regras próprias. O manual português serve de referência comparativa. Aplique apenas as regras da forma em uso.", url: "https://doi.org/10.11606/s1518-8787.2021055003123", source: "Estudo da forma curta brasileira" } as const;
  }
  if (/esocial|\bmulta\b|\bretencao\b/.test(input)) return { kind: "unmatched" } as const;

  const asksAboutQuestionnaire = /\b(copsoq|questionarios?)\b/.test(input)
    && /\b(obrigatori[oa]s?|obriga|exige)\b/.test(input);
  if (asksAboutQuestionnaire || /(academia|missao|curso).{0,35}conformidade/.test(input)) {
    return { kind: "answer", text: "O MTE esclarece que questionários são uma opção. O gerenciamento exige avaliar as condições de trabalho e definir e acompanhar medidas aplicáveis. Uma atividade da Academia registra aprendizagem.", url: nr1Guidance.url, source: "MTE · Perguntas e respostas sobre o GRO/PGR" } as const;
  }

  if (/obrigatori|conformidade|obrigacao|exigencia|esocial/.test(input)) return { kind: "unmatched" } as const;

  const words: string[] = input.match(/[a-z0-9]+/g) ?? [];
  const ids = new Set(words.map((word) => topics[word]));
  if (/\b(sem tempo|nao da tempo|falta de tempo)\b/.test(input)) ids.add("demands_at_work");
  const rows = q1LearningMatrix.filter(({ id, title, items }) =>
    ids.has(id) || input.includes(normalize(title)) || items.some((item) => words.includes(item.toLowerCase()) && /\d/.test(item) && /\bitem\b/.test(input)),
  );
  return rows.length ? { kind: "themes", rows } as const : { kind: "unmatched" } as const;
}






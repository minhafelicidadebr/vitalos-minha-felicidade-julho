import { expect, test } from "bun:test";
import { nr1Guidance, jobDesignEvidence, scheduleControlEvidence } from "./decision-lab-evidence";
import { searchQ1Evidence } from "./q1-evidence-search";

test.each([
  "O COPSOQ é obrigatório?",
  "A NR-1 exige aplicar um questionário?",
  "O MTE obriga a empresa a usar COPSOQ?",
  "Concluir a missão comprova conformidade com a NR-1?",
])("norma · %s", (query) => {
  const result = searchQ1Evidence(query);
  expect(result.kind === "answer" && result.url).toBe(nr1Guidance.url);
});

test.each([
  ["Revimos as prioridades, mas a sobrecarga continua. O que verificar?", "demands_at_work", jobDesignEvidence.url],
  ["Não dá tempo de terminar todas as entregas. O que preciso investigar?", "demands_at_work", jobDesignEvidence.url],
  ["Os prazos das duas entregas coincidem.", "demands_at_work", jobDesignEvidence.url],
  ["Os horários mudam em cima da hora. O que pode ajudar?", "work_family_conflicts", scheduleControlEvidence.url],
  ["Como interpretar o item 14A?", "work_family_conflicts", scheduleControlEvidence.url],
])("ciência aplicada · %s", (query, dimension, source) => {
  const result = searchQ1Evidence(query);
  expect(result.kind === "themes" && result.rows.some((row) => row.id === dimension && row.evidence.some(({ url }) => url === source))).toBe(true);
});

test.each([
  "Posso aplicar os cortes de Portugal à versão brasileira?",
  "As faixas portuguesas valem para a forma brasileira?",
])("versão · %s", (query) => {
  const result = searchQ1Evidence(query);
  expect(result.kind === "answer" && result.url).toBe("https://doi.org/10.11606/s1518-8787.2021055003123");
});

test.each([
  "Qual o prazo de envio ao eSocial?",
  "Qual é o valor da multa de NR-1 por atraso nos prazos?",
  "Qual a melhor dose de melatonina?",
  "Qual o prazo obrigatório de retenção das respostas ao COPSOQ?",
])("sem cobertura · %s", (query) => {
  expect(searchQ1Evidence(query).kind).toBe("unmatched");
});


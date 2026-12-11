import reference from "../../domain/survey/copsoq-ii-br-short-2021.reference.json";
import { jobDesignEvidence, nr1Guidance, scheduleControlEvidence, workloadInterventionEvidence } from "./decision-lab-evidence";

export const q1InstrumentVersion = reference.id;

export const nr1Requirements = [
  { id: "1.5.3.3", title: "Consultar e comunicar", action: "Ouça quem realiza o trabalho e comunique os riscos e as medidas previstas." },
  { id: "1.5.4", title: "Identificar e avaliar", action: "Observe a atividade real e use os sinais do questionário como subsídio para a avaliação, em articulação com a NR-17." },
  { id: "1.5.5.2", title: "Planejar a prevenção", action: "Defina medida, responsável, cronograma e como o resultado será aferido." },
  { id: "1.5.5.3", title: "Acompanhar e corrigir", action: "Confira a execução e ouça os trabalhadores para avaliar se a medida precisa de ajustes." },
  { id: "1.5.7", title: "Documentar", action: "Encaminhe os elementos pertinentes para a documentação do GRO/PGR aplicável." },
] as const;

const themes = {
  demands_at_work: ["Demandas no trabalho", "Onde volume, tempo e recursos entram em conflito?"],
  influence_development: ["Influência e desenvolvimento", "Que decisões a equipe pode tomar sobre a sequência do trabalho?"],
  meaning_commitment: ["Significado e compromisso", "Que expectativas conflitantes dificultam entender o propósito da tarefa?"],
  interpersonal_relationships: ["Relações interpessoais", "Em que situação o apoio necessário fica indisponível?"],
  leadership: ["Liderança", "Como a liderança responde aos impedimentos reportados pela equipe?"],
  job_satisfaction: ["Satisfação no trabalho", "Que condições reais podem ajudar a entender esse sinal?"],
  work_family_conflicts: ["Conflito trabalho–família", "Como previsibilidade e mudanças de horário afetam a rotina?"],
  values_at_workplace: ["Valores no trabalho", "Como preocupações da equipe chegam a quem decide?"],
  general_health: ["Saúde geral", "Que condições de trabalho vale investigar de forma coletiva?"],
  burnout_stress: ["Burnout e estresse", "Quais demandas e recursos do trabalho merecem análise diante desse sinal?"],
  offensive_behaviours: ["Comportamentos ofensivos", "Que caminhos de prevenção e encaminhamento protegem as pessoas?"],
} satisfies Record<(typeof reference.domains)[number]["dimensions"][number]["id"], [string, string]>;

const demandAndSupport = new Set(["demands_at_work", "interpersonal_relationships", "leadership"]);

const evidenceByDimension: Partial<Record<keyof typeof themes, { title: string; observed: string; limits: string; url: string }[]>> = {
  demands_at_work: [jobDesignEvidence, workloadInterventionEvidence],
  influence_development: [jobDesignEvidence],
  interpersonal_relationships: [workloadInterventionEvidence],
  leadership: [workloadInterventionEvidence],
  work_family_conflicts: [scheduleControlEvidence],
};

export const q1LearningMatrix = reference.domains.flatMap(({ id: domainId, dimensions }) =>
  dimensions.map(({ id, items }) => {
    const [title, question] = themes[id as keyof typeof themes];
    return {
      id, domainId, items, title, question,
      stage: demandAndSupport.has(id) ? "pilot" : "theme",
      evidence: evidenceByDimension[id as keyof typeof themes] ?? [],
      guidance: nr1Guidance,
    };
  }),
);



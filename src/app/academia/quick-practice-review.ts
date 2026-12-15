import { driverJourney, playbookDrivers, playbookEdition } from "./playbook-drivers";

const topics = {
  Pausas: {
    driver: "operational-design",
    version: 1,
    limit:
      "O exercício trata de organizar a cobertura. Ele não define a duração ideal de uma pausa nem prevê recuperação de energia.",
  },
  Escuta: {
    driver: "employee-voice",
    version: 1,
    limit:
      "A pesquisa trata da participação no trabalho. A pergunta e a confirmação sugeridas são exemplos para praticar uma conversa.",
  },
  Reconhecimento: {
    driver: "appreciation",
    version: 1,
    limit:
      "A referência identifica o tema. Falta verificar evidência específica sobre o formato do agradecimento. Respeite a preferência de quem o recebe.",
  },
  Prioridades: {
    driver: "workload-pressures",
    version: 1,
    limit:
      "Negociar prazos é uma opção para discutir com a equipe. Pode ser necessário ajustar a carga ou os recursos disponíveis.",
  },
} as const;
export type PracticeTopic = keyof typeof topics;

export function practiceReview(topic: PracticeTopic) {
  const entry = topics[topic];
  const driver = playbookDrivers.find((d) => d.id === entry.driver);
  if (!driver) return null;
  const related = Object.values(driverJourney).find((j) =>
    j.drivers.some((id) => id === driver.id),
  );
  return {
    id: driver.id,
    version: entry.version,
    theme: driver.title,
    source: playbookEdition,
    related: related?.evidence,
    limit: entry.limit,
  };
}

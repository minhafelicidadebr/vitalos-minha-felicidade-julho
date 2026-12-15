// Campanha DEMONSTRATIVA em FT do Game da Felicidade. Separada da campanha familiar
// (76 de 100 participações), que continua medida em participações. Números de fixture.
import type { CampaignReading } from "@/engine/game/game-radar";

export const MUSIC_MISSION_ID = "oficina-musica";

export const gameCampaignDemo: CampaignReading = {
  id: "demo-educar-oficina-musica",
  stage: "educar",
  missionId: MUSIC_MISSION_ID,
  missionTitle: "Praticar e revisar na Academia",
  benefitTitle: "Oficina de música em equipe",
  unit: "ft",
  current: 240,
  target: 300,
  group: "Equipes da organização demonstrativa",
  period: "Ciclo demonstrativo",
  updatedAt: "2026-12-01T12:00:00.000Z",
  origin: "demonstracao",
  commitment: "meta_em_andamento",
};

/** Um caso DEMONSTRATIVO por etapa do método, cada um com o seu limite explícito. */
export const stageCaseDemos: { stage: CampaignReading["stage"]; caso: string; limite: string }[] = [
  {
    stage: "mensurar",
    caso: "Uma campanha pode reconhecer a preparação para a escuta. Uma meta de participação pode usar a leitura agregada e protegida.",
    limite: "O Game usa atividades de mobilização separadas da pesquisa. A resposta de cada pessoa fica fora das regras de FT.",
  },
  {
    stage: "educar",
    caso: "Praticar e revisar na Academia soma FT coletivos rumo à oficina de música.",
    limite: "FT reconhece participação e aprendizagem; não certifica domínio do tema.",
  },
  {
    stage: "transformar",
    caso: "Equipes que testam um combinado registram a tentativa, com ou sem sucesso.",
    limite: "Contar tentativas não prova que o combinado melhorou o trabalho.",
  },
  {
    stage: "evoluir",
    caso: "No fechamento do ciclo, a entrega do benefício é registrada por quem oferece.",
    limite: "Meta alcançada não é entrega: o benefício só aparece como entregue após confirmação.",
  },
];

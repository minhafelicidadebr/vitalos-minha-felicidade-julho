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

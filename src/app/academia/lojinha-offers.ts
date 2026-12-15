// Ofertas DEMONSTRATIVAS da Lojinha do Bem Comum, compartilhadas entre o catálogo e o radar
// do Game da Felicidade (a contagem "benefícios desta missão" vem daqui, por id distinto).
import type { OfferCategory } from "@/engine/vitrine/vitrine-offer-engine";
import type { RadarStage } from "@/engine/game/game-radar";
import { MUSIC_MISSION_ID } from "@/mocks/game-campaign-demo";
import hero from "@/assets/vitrine-hero.jpg";
import cultural from "@/assets/academia/aprendizado-editorial.jpg";
import convite from "@/assets/academia/q1-themes/interpersonal_relationships.jpg";
import comunidade from "@/assets/academia-lab-q5.webp";

/** Títulos legíveis das missões que aparecem nos filtros. */
export const missionTitles: Record<string, string> = {
  [MUSIC_MISSION_ID]: "Oficina de música em equipe",
};

export const destinations = [
  "Cuidar de mim",
  "Cuidar de alguém",
  "Cuidar de nós",
  "Cuidar da sociedade",
] as const;
export type Destination = (typeof destinations)[number];
export const accessModes = {
  escolha: "Escolha · vaga a confirmar",
  meta: "Meta coletiva",
  acompanhar: "Acompanhar entrega",
} as const;
export type AccessMode = keyof typeof accessModes;

export type Offer = {
  missions: readonly string[];
  stages: readonly RadarStage[];
  available: boolean;
  id: string;
  title: string;
  description: string;
  destination: Destination;
  category: OfferCategory;
  accessMode: AccessMode;
  audience: string;
  delivery: string;
  period: string;
  sponsor: string;
  image: string;
  pledge?: string;
};

export const categories: Record<OfferCategory, string> = {
  cultural: "Cultural",
  educacional: "Educacional",
  entretenimento: "Entretenimento",
  comunitario: "Comunitário",
};
export const images = [cultural, convite, hero, comunidade];
export const offers: Offer[] = [
  {
    id: "oficina-musica",
    accessMode: "meta",
    missions: [MUSIC_MISSION_ID],
    stages: ["educar"],
    available: true,
    title: "Oficina de música em equipe",
    description:
      "Uma tarde de percussão e canto para a equipe criar algo junto, sem plateia nem avaliação.",
    destination: destinations[2],
    category: "cultural",
    audience: "Equipes da organização demonstrativa",
    delivery:
      "A organização contrata a oficina quando a meta coletiva for alcançada e confirma a data com as equipes.",
    period: "Depois da meta do ciclo demonstrativo",
    sponsor: "Organização demonstrativa",
    image: comunidade,
  },
  {
    id: "museu",
    accessMode: "escolha",
    missions: [MUSIC_MISSION_ID],
    stages: ["educar"],
    available: true,
    title: "Uma visita ao museu",
    description: "Reserve um tempo para descobrir uma exposição no seu ritmo.",
    destination: destinations[0],
    category: "cultural",
    audience: "Pessoas da organização fictícia",
    delivery: "A equipe de cultura envia o ingresso digital após confirmar a vaga.",
    period: "Durante o ciclo demonstrativo",
    sponsor: "Organização demonstrativa",
    image: cultural,
  },
  {
    id: "convite",
    accessMode: "escolha",
    missions: [MUSIC_MISSION_ID],
    stages: ["educar"],
    available: true,
    title: "Um convite cultural para compartilhar",
    description: "Ofereça uma vaga extra. A pessoa convidada decide em privado se quer aceitar.",
    destination: destinations[1],
    category: "cultural",
    audience: "Colegas elegíveis no ciclo fictício",
    delivery: "A equipe de cultura confirma a vaga diretamente com quem aceitou.",
    period: "Durante o ciclo demonstrativo",
    sponsor: "Organização demonstrativa",
    image: convite,
  },
  {
    id: "biblioteca",
    accessMode: "acompanhar",
    missions: [],
    stages: ["evoluir"],
    available: true,
    title: "Livros para uma biblioteca comunitária",
    description: "Conheça a iniciativa e acompanhe a confirmação da entrega ao parceiro.",
    destination: destinations[3],
    category: "comunitario",
    audience: "Biblioteca parceira fictícia",
    delivery: "A organização compra os livros e registra a entrega confirmada pela biblioteca.",
    period: "Ao fim do ciclo demonstrativo",
    sponsor: "Organização demonstrativa",
    image: comunidade,
  },
];

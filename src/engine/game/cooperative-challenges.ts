import { gameCampaignDemo } from "@/mocks/game-campaign-demo";
import { familyCampaignDemo } from "@/app/academia/family-campaign-demo";
import type { RadarStage } from "./game-radar";

export type Challenge = {
  id: string;
  title: string;
  stage: RadarStage;
  scope: "pessoal" | "equipe" | "aberto";
  offer?: string;
  beneficiary: string;
  activity: string;
  delivery: string;
  unit: string;
  start: number;
  target: number;
  increment: number;
};

export const challenges: Challenge[] = [
  {
    id: gameCampaignDemo.missionId,
    title: gameCampaignDemo.missionTitle,
    stage: "educar",
    scope: "aberto",
    offer: "oficina-musica",
    beneficiary: "Equipes da organização",
    activity: "Conclua uma prática da Academia e retome o caso para revisar sua decisão.",
    delivery: "A organização confirma data e vagas da oficina após a meta. Custo por pessoa: 0 FT.",
    unit: "FT coletivos",
    start: gameCampaignDemo.current,
    target: gameCampaignDemo.target,
    increment: 10,
  },
  {
    id: "pratica-individual",
    title: "Uma ideia para minha rotina",
    stage: "educar",
    scope: "pessoal",
    offer: "museu",
    beneficiary: "A própria pessoa",
    activity: "Escolha uma ideia da palestra, descreva onde vai testá-la e revise sua escolha.",
    delivery:
      "Você pode manifestar interesse na visita ao museu. A equipe de cultura confirma a vaga. O custo em FT está em definição.",
    unit: "prática revisada",
    start: 0,
    target: 1,
    increment: 1,
  },
  {
    id: "escuta-voluntaria",
    title: "Abrir espaço para escutar",
    stage: "mensurar",
    scope: "equipe",
    beneficiary: "Equipe de Atendimento",
    activity: "Conclua voluntariamente a escuta da campanha. Nesta simulação só entra a conclusão.",
    delivery:
      "O marco abre uma conversa sobre o próximo ciclo. Esta missão está sem benefício cadastrado.",
    unit: "participações",
    start: 18,
    target: 20,
    increment: 1,
  },
  {
    id: "semana-foco",
    title: "Uma semana com menos interrupções",
    stage: "transformar",
    scope: "equipe",
    beneficiary: "Equipe de Atendimento",
    activity:
      "Combine um canal para pedidos urgentes, teste por cinco dias e registre uma tentativa ou ajuste por escrito ou em conversa.",
    delivery:
      "A equipe revisa o combinado. A meta conta tentativas. O efeito sobre as interrupções é avaliado à parte.",
    unit: "registros",
    start: 4,
    target: 5,
    increment: 1,
  },
  {
    id: "livros-em-rede",
    title: "Uma leitura que circula",
    stage: "evoluir",
    scope: "aberto",
    offer: "biblioteca",
    beneficiary: "Biblioteca comunitária parceira",
    activity:
      "Revise uma indicação de leitura para o acervo com a biblioteca e registre a escolha do título.",
    delivery:
      "Após a meta, a organização confirma a compra. A entrega depende do recebimento registrado pela biblioteca.",
    unit: "indicações",
    start: 9,
    target: 10,
    increment: 1,
  },
  {
    id: "familias-aprendem",
    title: "Aprender para abrir portas",
    stage: "educar",
    scope: "equipe",
    offer: "familias",
    beneficiary: "Familiares do Atendimento",
    activity: "Conclua uma atividade elegível da campanha de aprendizagem do Atendimento.",
    delivery:
      "A organização confirma o compromisso e o Instituto disponibiliza os acessos ao curso para as famílias.",
    unit: "participações",
    start: familyCampaignDemo.completed,
    target: familyCampaignDemo.target,
    increment: 1,
  },
];

export const actors = {
  atendimento: "Colaborador · Atendimento",
  operacoes: "Colaborador · Operações",
  gestao: "Alta gestão · Estratégia",
} as const;
export type Actor = keyof typeof actors;
export function canContribute(c: Challenge, actor: Actor) {
  return c.scope !== "equipe" || actor === "atendimento";
}
export function progressFor(c: Challenge, actor: Actor, recorded: readonly Actor[]) {
  const unique = new Set(
    recorded.filter((a) => canContribute(c, a) && (c.scope !== "pessoal" || a === actor)),
  );
  const current = Math.min(c.target, c.start + unique.size * c.increment);
  return { current, remaining: c.target - current, recorded: unique.has(actor) };
}

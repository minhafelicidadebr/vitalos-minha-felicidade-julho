import { benefitDestinations, type DemoOfferDraft } from "./vitrine-demo-transfer";

export type RepertoireKind = "digital" | "institution" | "partner";
export type RepertoireTarget = "self" | "colleague" | "family" | "team" | "community";

type Experience = {
  id: string;
  title: string;
  description: string;
  target: RepertoireTarget;
  perma: string;
  fib: string;
  practice: string;
};

export type BenefitExperience = Experience &
  ({ kind: "digital"; message: string } | { kind: "institution" | "partner"; commitment: string });

export const repertoireKinds = {
  digital: {
    label: "Criar agora",
    status: "Presente digital",
    note: "Escolha um gesto, personalize o texto e leve o PDF com você.",
  },
  institution: {
    label: "Realizar na organização",
    status: "Modelo para a organização",
    note: "Ideias que a organização pode adaptar à rotina e aos recursos da equipe.",
  },
  partner: {
    label: "Construir com parceiros",
    status: "Ideia para parceria",
    note: "Propostas cuja oferta depende de combinar vagas, condições e entrega.",
  },
} as const;

export const repertoireTargets = {
  self: "Pra mim",
  colleague: "Pra um colega",
  family: "Pra família",
  team: "Pra equipe",
  community: "Pra comunidade",
} as const;

export const benefitRepertoire: readonly BenefitExperience[] = [
  {
    id: "meu-roteiro-cultural",
    kind: "digital",
    title: "Meu Roteiro Cultural",
    target: "self",
    perma: "Emoções positivas",
    fib: "Cultura",
    description: "Um roteiro para descobrir arte, leitura ou música no seu ritmo.",
    practice: "Escolha um formato, reserve um tempo e anote o que despertou sua curiosidade.",
    message: "Nesta semana quero explorar uma obra, um livro ou uma música que ainda não conheço. Vou escolher algo que caiba no meu tempo e anotar uma ideia que levo da experiência.",
  },
  {
    id: "memorias",
    kind: "digital",
    title: "Memórias em Voz Alta",
    target: "family",
    perma: "Relacionamentos",
    fib: "Cultura",
    description: "Um convite para conhecer uma história de outra geração.",
    practice: "Escolha alguém da família e reserve um tempo para ouvir.",
    message:
      "Que lembrança da sua infância merece ser contada? Quem estava com você? Que parte dessa história você gostaria que a gente levasse adiante?",
  },
  {
    id: "gesto-que-conta",
    kind: "digital",
    title: "Um Gesto que Conta",
    target: "colleague",
    perma: "Relacionamentos",
    fib: "Vitalidade comunitária",
    description: "Um cartão que reconhece uma atitude concreta.",
    practice: "Descreva a contribuição e o que ela tornou possível.",
    message:
      "Obrigado por [descreva a atitude]. Isso fez diferença porque [conte o que mudou para você ou para a equipe].",
  },
  {
    id: "janela-foco",
    kind: "digital",
    title: "Uma Janela de Foco",
    target: "self",
    perma: "Engajamento",
    fib: "Uso do tempo",
    description: "Um pequeno roteiro para experimentar outra forma de trabalhar.",
    practice: "Compare o que aconteceu com e sem o combinado.",
    message:
      "Escolha uma tarefa, defina o resultado dos próximos 15 minutos e combine como lidar com interrupções. No fim, anote o que ajudou a manter o foco.",
  },
  {
    id: "pausa-criativa",
    kind: "digital",
    title: "Pausa Criativa em Dupla",
    target: "team",
    perma: "Engajamento",
    fib: "Cultura",
    description: "Um convite para criar algo junto em dez minutos.",
    practice: "Pode ser feito com papel e lápis, presencialmente ou à distância.",
    message:
      "Escolham um objeto comum e desenhem três usos inesperados para ele. Depois, contem um ao outro como chegaram à ideia mais curiosa.",
  },
  {
    id: "mapa-bairro",
    kind: "digital",
    title: "Mapa Afetivo do Bairro",
    target: "community",
    perma: "Significado",
    fib: "Resiliência ecológica",
    description: "Um roteiro para observar o território e escolher um gesto possível.",
    practice: "Comece ouvindo quem já cuida daquele espaço.",
    message:
      "Indique um lugar do bairro que acolhe pessoas, um que precisa de cuidado e uma organização que já trabalha por ali. Pergunte a ela: qual ajuda seria útil nesta semana?",
  },
  {
    id: "tempo-devolvido",
    kind: "institution",
    title: "Tempo Devolvido à Equipe",
    target: "team",
    perma: "Engajamento",
    fib: "Uso do tempo",
    description: "A equipe recebe tempo protegido para testar um combinado de trabalho.",
    practice: "Combine uma janela curta e observe o que muda nas interrupções.",
    commitment: "A liderança reserva tempo em cada turno, pactua a cobertura e marca a revisão.",
  },
  {
    id: "escuta-volta",
    kind: "institution",
    title: "Escuta que Volta",
    target: "team",
    perma: "Relacionamentos",
    fib: "Governança e escuta",
    description: "Uma conversa com responsável, prazo e retorno à equipe.",
    practice: "Escolha um tema abordável e combine como comunicar o encaminhamento.",
    commitment: "A liderança disponibiliza canal reservado e informa quando dará devolutiva.",
  },
  {
    id: "pausa-escolhida",
    kind: "institution",
    title: "Uma Pausa que Cabe no Dia",
    target: "self",
    perma: "Vitalidade",
    fib: "Saúde integral",
    description: "Uma pausa opcional que cabe na jornada e nas condições de cada pessoa.",
    practice: "Ofereça opções sentadas, em movimento e sem participação em grupo.",
    commitment: "A organização combina cobertura de turnos e reserva um espaço acessível.",
  },
  {
    id: "pequena-vitoria",
    kind: "institution",
    title: "Pequenas Vitórias da Equipe",
    target: "colleague",
    perma: "Realização",
    fib: "Aprendizagem",
    description: "Uma roda breve para reconhecer contribuições específicas.",
    practice: "Cada pessoa pode reconhecer uma ação concreta ou participar apenas ouvindo.",
    commitment: "A equipe combina tempo e pede autorização antes de publicar reconhecimentos.",
  },
  {
    id: "cultura-turnos",
    kind: "partner",
    title: "Cultura em Turnos",
    target: "team",
    perma: "Emoções positivas",
    fib: "Cultura",
    description: "Uma experiência cultural com horários compatíveis com diferentes jornadas.",
    practice: "Compare horários, acessibilidade, deslocamento e alternativas equivalentes.",
    commitment:
      "O parceiro confirma a programação e as vagas. A organização informa custo e forma de acesso.",
  },
  {
    id: "biblioteca-circula",
    kind: "partner",
    title: "Biblioteca que Circula",
    target: "community",
    perma: "Significado",
    fib: "Vitalidade comunitária",
    description: "Troca de livros e uma contribuição combinada com uma biblioteca.",
    practice: "Peça à biblioteca os temas e títulos que ela realmente precisa.",
    commitment:
      "Biblioteca e organização acertam formatos, quantidade e forma de confirmar a entrega.",
  },
  {
    id: "dia-descobertas",
    kind: "partner",
    title: "Um Dia de Descobertas",
    target: "family",
    perma: "Emoções positivas",
    fib: "Aprendizagem",
    description: "Uma experiência científica ou cultural para compartilhar em família.",
    practice: "Prepare uma pergunta para observar durante a visita e conversar depois.",
    commitment:
      "Museu, biblioteca ou centro cultural confirma entrada, datas e recursos de acessibilidade.",
  },
];

export function experienceToDraft(experience: BenefitExperience): DemoOfferDraft {
  const { title, description, practice, target } = experience;
  const destination =
    target === "self"
      ? benefitDestinations[0]
      : target === "team"
        ? benefitDestinations[2]
        : target === "community"
          ? benefitDestinations[3]
          : benefitDestinations[1];
  return {
    title,
    description: `${description} ${practice}`,
    audience: repertoireTargets[target],
    destination,
  };
}

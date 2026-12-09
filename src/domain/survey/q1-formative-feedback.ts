// E5 · Devolutiva formativa do Q1 (NR-1 1.5.3.3; 1.5.5.1.3) — preserva a devolutiva
// descritiva, SEM semáforo, e a organiza em três perguntas: onde estamos, o que observamos,
// qual o próximo passo. Para cada papel (trabalhador, liderança, SST) explicita como
// participar e qual ação cabe a ele. Fonte do estado: `projectSyntheticQ1Feedback` (mesmas
// regras de proteção e publicação; nada novo é publicado aqui).

import type { projectSyntheticQ1Feedback } from "./q1-synthetic-feedback";

export type GroRole = "trabalhador" | "lideranca" | "sst";
export type Q1Projection = ReturnType<typeof projectSyntheticQ1Feedback>;

export const GRO_ROLE_LABEL: Record<GroRole, string> = {
  trabalhador: "Trabalhador",
  lideranca: "Liderança",
  sst: "SST",
};

/** Forma do papel dentro de frase ("Como o SST participa"). */
export const GRO_ROLE_IN_SENTENCE: Record<GroRole, string> = {
  trabalhador: "o trabalhador",
  lideranca: "a liderança",
  sst: "o SST",
};

export const FORMATIVE_VERSION = "q1-devolutiva-formativa.v1";

const WHERE: Record<Q1Projection["state"], string> = {
  available: "A leitura coletiva deste grupo foi publicada. Ela descreve o grupo, não pessoas.",
  awaiting_publication: "A coleta do grupo terminou, mas a leitura coletiva ainda não foi publicada.",
  protected:
    "Este grupo tem menos de 5 respostas válidas. Para proteger quem respondeu, não há leitura por grupo.",
};

const NEXT: Record<GroRole, Record<Q1Projection["state"], string>> = {
  trabalhador: {
    available:
      "Converse com a equipe sobre em que situações isso acontece e indique, pelo canal de retorno, que condição do trabalho poderia mudar.",
    awaiting_publication: "Aguarde a publicação coletiva. Enquanto isso, as orientações sobre participação seguem valendo.",
    protected:
      "Participe da escuta coletiva: ela substitui a leitura por grupo e é onde sua experiência entra no inventário.",
  },
  lideranca: {
    available:
      "Leve a observação para a conversa com a equipe sem procurar quem respondeu, e registre a medida combinada no plano com responsável e prazo.",
    awaiting_publication: "Não interprete resultados antes da publicação. Combine com o SST a data da conversa com a equipe.",
    protected:
      "Organize, com o SST, uma escuta coletiva e a observação da organização do trabalho para orientar o plano.",
  },
  sst: {
    available:
      "Confira a observação com evidência (escuta, observação ou documento), descreva o perigo e decida no inventário se ele é validado.",
    awaiting_publication: "Prepare a conferência das lacunas registradas na preparação para cruzar com a leitura quando ela sair.",
    protected:
      "Registre no inventário que o grupo está sem leitura por proteção e abra a tarefa de escuta para os fatores sem dados.",
  },
};

const PARTICIPATION: Record<GroRole, string> = {
  trabalhador:
    "Você participa respondendo à coleta quando ela abrir, da escuta coletiva e indicando ajustes. Sua resposta individual nunca é mostrada a ninguém.",
  lideranca:
    "Você participa abrindo espaço para a conversa da equipe e cumprindo as medidas sob sua responsabilidade. Você não vê respostas individuais.",
  sst: "Você participa validando ou recusando perigos com evidência, definindo critérios de revisão e acompanhando as medidas.",
};

export const REVIEW_REQUEST =
  "Se algo nesta devolutiva parecer errado ou incompleto, peça revisão pelo canal de retorno informado no comunicado. A revisão é coletiva e não identifica quem pediu.";

export interface FormativeFeedback {
  version: string;
  synthetic: true;
  role: GroRole;
  questions: Array<{ id: "onde_estamos" | "o_que_observamos" | "proximo_passo"; title: string; answer: string }>;
  participation: string;
  reviewRequest: string;
}

export function buildFormativeFeedback(p: Q1Projection, role: GroRole): FormativeFeedback {
  const observed = p.state === "available" ? `${p.observation} ${p.guidance}` : p.guidance;
  return {
    version: FORMATIVE_VERSION,
    synthetic: true,
    role,
    questions: [
      { id: "onde_estamos", title: "Onde estamos", answer: `${p.label} · ciclo ${p.cycle}. ${WHERE[p.state]}` },
      { id: "o_que_observamos", title: "O que observamos", answer: observed },
      { id: "proximo_passo", title: "Qual o próximo passo", answer: NEXT[role][p.state] },
    ],
    participation: PARTICIPATION[role],
    reviewRequest: REVIEW_REQUEST,
  };
}

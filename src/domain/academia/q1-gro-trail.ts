// E5 · Trilha mínima da Academia sobre o GRO (o que é, como participar, como pedir revisão).
// Orçamento de evidência (CLAUDE.md, regra 7): trilha = 2–6 âncoras. Esta trilha é
// PROCEDIMENTAL: as âncoras são itens normativos da NR-1 indicados no plano da Onda 1, não
// claims científicos; nenhum efeito, percentual ou estudo é citado. Linguagem não punitiva.

import type { GroRole } from "@/domain/survey/q1-formative-feedback";

export const Q1_GRO_TRAIL_VERSION = "q1-trilha-gro.v1";

export const Q1_GRO_TRAIL_ANCHORS = [
  { id: "nr1-1.5.3.3", label: "NR-1, subitem 1.5.3.3 — participação dos trabalhadores" },
  { id: "nr1-1.5.4.3.1", label: "NR-1, subitem 1.5.4.3.1 — identificação de perigos" },
  { id: "nr1-1.5.5.1.3", label: "NR-1, subitem 1.5.5.1.3 — informação aos trabalhadores" },
] as const;

export interface TrailStep {
  id: "o_que_e_gro" | "como_participar" | "como_pedir_revisao";
  title: string;
  body: string;
  anchorIds: string[];
  check: { question: string; options: Array<{ id: string; text: string; correct: boolean }>; feedback: string };
}

export const Q1_GRO_TRAIL: TrailStep[] = [
  {
    id: "o_que_e_gro",
    title: "O que é o GRO",
    body:
      "O gerenciamento de riscos ocupacionais é um ciclo: identificar perigos, avaliar, planejar medidas, acompanhar e revisar. Nos fatores psicossociais, o foco é a organização do trabalho — ritmo, apoio, clareza, relações —, não a pessoa.",
    anchorIds: ["nr1-1.5.4.3.1"],
    check: {
      question: "Quando a leitura coletiva aponta sobrecarga em um turno, onde começa a medida?",
      options: [
        { id: "a", text: "Na organização do trabalho do turno (escala, pausas, distribuição).", correct: true },
        { id: "b", text: "Em orientar individualmente quem parece mais cansado.", correct: false },
      ],
      feedback:
        "A medida começa na fonte, na organização do trabalho. Apoio individual pode complementar, mas nunca é a única medida.",
    },
  },
  {
    id: "como_participar",
    title: "Como participar",
    body:
      "Cada papel participa de um jeito: o trabalhador responde à coleta e entra na escuta coletiva; a liderança abre espaço para a conversa e cumpre medidas; o SST valida perigos com evidência. Respostas individuais nunca são mostradas, e grupos com menos de 5 respostas não têm leitura própria.",
    anchorIds: ["nr1-1.5.3.3"],
    check: {
      question: "Um grupo teve 4 respostas válidas. O que acontece?",
      options: [
        { id: "a", text: "Não há leitura do grupo; a escuta coletiva orienta a preparação.", correct: true },
        { id: "b", text: "A liderança recebe as 4 respostas para conversar com a equipe.", correct: false },
      ],
      feedback: "Com menos de 5 respostas, a leitura por grupo fica protegida. A participação continua pela escuta coletiva.",
    },
  },
  {
    id: "como_pedir_revisao",
    title: "Como pedir revisão",
    body:
      "Se a devolutiva parecer errada ou incompleta, qualquer pessoa pode pedir revisão pelo canal de retorno do comunicado. O pedido é tratado de forma coletiva e não identifica quem pediu.",
    anchorIds: ["nr1-1.5.5.1.3"],
    check: {
      question: "Você discorda de uma observação da devolutiva. Qual é o caminho?",
      options: [
        { id: "a", text: "Pedir revisão pelo canal de retorno informado no comunicado.", correct: true },
        { id: "b", text: "Esperar o próximo ciclo, porque a devolutiva é definitiva.", correct: false },
      ],
      feedback: "A devolutiva é revisável. O canal de retorno existe para isso.",
    },
  },
];

/** Ação de cada papel em cada passo da trilha (mostrada junto do passo). */
export const Q1_GRO_TRAIL_ROLE_ACTION: Record<GroRole, Record<TrailStep["id"], string>> = {
  trabalhador: {
    o_que_e_gro: "Observe que condições do seu trabalho pesam mais — ritmo, pausas, apoio.",
    como_participar: "Responda quando a coleta abrir e participe da escuta coletiva.",
    como_pedir_revisao: "Use o canal de retorno se algo não refletir o trabalho do seu grupo.",
  },
  lideranca: {
    o_que_e_gro: "Identifique quais decisões de organização do trabalho estão ao seu alcance.",
    como_participar: "Reserve tempo da equipe para a escuta e não procure quem respondeu.",
    como_pedir_revisao: "Encaminhe ao SST os pedidos de revisão que chegarem a você, sem identificar ninguém.",
  },
  sst: {
    o_que_e_gro: "Mantenha o inventário com a origem de cada informação (sinal, hipótese, evidência, perigo validado).",
    como_participar: "Valide ou recuse perigos com evidência e registre o critério de revisão.",
    como_pedir_revisao: "Responda os pedidos de revisão e registre o que mudou no inventário.",
  },
};

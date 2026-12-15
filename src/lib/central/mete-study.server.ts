import { meteStudyScope } from "./mete-study";
import { sha256 } from "./editorial-digest.server";
import type { GuideServerContext } from "../guide/guide-entry";

const cases = {
  lideranca: {
    observe: "Dois turnos relatam dificuldade para fazer pausas.",
    learn: "Uma condição de trabalho pode ser discutida sem identificar quem a relatou.",
    question: "Em outro setor, as entregas se acumulam no fim do turno. Como abrir a conversa?",
    choices: [
      "Perguntar quem relatou a sobrecarga",
      "Mapear com a equipe os horários de maior demanda",
      "Concluir que falta empenho",
    ],
    correct: 1,
    hint: "Que pergunta permite observar o trabalho e preservar as pessoas?",
    why: "Mapear o fluxo ajuda a formular uma hipótese sem atribuir culpa.",
    revisit:
      "Se houver um ajuste de escala, que registro permitiria conferir se o acúmulo diminuiu?",
  },
  colaborador: {
    observe: "Na preparação do ciclo, uma equipe discute interrupções durante o atendimento.",
    learn: "Descrever uma situação concreta ajuda a discutir melhorias sem expor colegas.",
    question:
      "Na troca de turno, pedidos chegam por canais diferentes. O que você poderia sugerir?",
    choices: [
      "Experimentar uma lista compartilhada de pendências sem dados pessoais",
      "Comparar as respostas individuais da pesquisa",
      "Divulgar mensagens privadas como exemplo",
    ],
    correct: 0,
    hint: "Qual opção muda a organização do trabalho e preserva a privacidade?",
    why: "Um registro de pendências permite testar um novo combinado sem divulgar conversas.",
    revisit: "Na troca seguinte, como verificar se algum pedido ficou sem encaminhamento?",
  },
  direcao: {
    observe: "O RH apresentou um plano de preparação para o Q1.",
    learn: "Planejar uma revisão e receber o parecer da versão encaminhada são marcos diferentes.",
    question:
      "O cronograma mudou e o documento foi atualizado. O que perguntar antes de anunciar o início da coleta?",
    choices: [
      "Se o prazo anunciado pode valer como autorização",
      "Se a aprovação anterior pode ser presumida",
      "Qual versão foi revisada e quais autorizações ainda faltam",
    ],
    correct: 2,
    hint: "Uma data confirma a revisão da versão atual?",
    why: "Verificar versão e alçadas evita interpretar o cronograma como autorização.",
    revisit:
      "Que evidência permitiria conferir depois se a decisão respeitou as condições aprovadas?",
  },
  sst: {
    observe: "Uma devolutiva fictícia do Q2 menciona uma medida de reorganização do trabalho.",
    learn:
      "O registro de execução descreve uma ação. Avaliar o efeito exige um indicador adequado.",
    question: "Outra equipe registrou a adoção de pausas. O que seria prudente discutir com o RH?",
    choices: [
      "Declarar que o risco foi eliminado",
      "Perguntar qual indicador coletivo será revisto e em que período",
      "Solicitar relatos individuais para identificar respondentes",
    ],
    correct: 1,
    hint: "O que permite avaliar mudança sem identificar pessoas?",
    why: "Um indicador coletivo e um período definido ajudam a planejar a avaliação. O exercício não atribui uma revisão técnica.",
    revisit: "Como verificar se os períodos comparados têm cobertura e método compatíveis?",
  },
} as const;
const digests = {
  lideranca: "bf2513735edf435ab3f52e2dec68593533ee2e40c069e0b70218de3269dfeef4",
  colaborador: "6c1bb1cee666750ec73a4955a303471d018e050e5d48f22e38e4894d046425f1",
  direcao: "67a8aca1088f929d288a9051b435843c405623af4dfce213f0935d3f15a5d168",
  sst: "9ccdcdbb9cbc867124852f1dcc6a8a791548735761c80582d3c638ace74f03de",
};
export async function projectMeteStudy(ctx: GuideServerContext) {
  const scope = meteStudyScope(ctx);
  if (!scope) return null;
  const study = { ...scope, version: "1.0.0", content: cases[scope.role] };
  try {
    const snapshot = JSON.stringify(study);
    if ((await sha256(snapshot)) !== digests[scope.role]) return null;
    return JSON.parse(snapshot) as typeof study;
  } catch {
    return null;
  }
}

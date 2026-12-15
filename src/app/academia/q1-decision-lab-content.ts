import type { LabRole } from "./DecisionLab";

const profiles = {
  gestor: {
    label: "Gestão",
    decision: "Rever metas concorrentes com RH, SST e a operação e liberar recursos para a medida acordada.",
    transfer: "Autorizar a revisão da escala e da cobertura dos horários de pico com a operação.",
    owner: "Gestão da operação, em articulação com RH e SST",
    indicator: "Entregas concorrentes com prioridade e recursos revistos conforme o acordo",
  },
  rh: {
    label: "RH",
    decision: "Cruzar a leitura agregada com a escuta dos trabalhadores e analisar tarefas, prazos e recursos com SST.",
    transfer: "Examinar com SST e a equipe como a escala e o apoio afetam o trabalho nos picos.",
    owner: "RH e SST, com participação da equipe",
    indicator: "Conflitos de demanda revisados com a equipe e encaminhados à gestão",
  },
  sst: {
    label: "SST",
    decision: "Observar a atividade nos horários críticos, ouvir quem executa o trabalho e cruzar os relatos com tarefas, prazos e recursos.",
    transfer: "Conferir nos horários de pico como cobertura, apoio e repasse de turno afetam a exposição da equipe.",
    owner: "SST, em parceria com RH, operação e trabalhadores",
    indicator: "Condições de exposição investigadas e controles revistos com quem executa o trabalho",
  },
  lideranca: {
    label: "Liderança",
    decision: "Reorganizar com a equipe a sequência das entregas e escalar as restrições de prazo ou capacidade.",
    transfer: "Combinar com a equipe como pedir apoio nos picos e levar à gestão as restrições de escala.",
    owner: "Liderança da equipe",
    indicator: "Conflitos de prazo com prioridade e apoio definidos",
  },
  colaborador: {
    label: "Colaborador",
    decision: "Descrever as entregas que disputam o mesmo horário e pedir uma orientação de prioridade.",
    transfer: "Sinalizar em que momento o apoio falta e por qual canal é possível pedir ajuda.",
    owner: "Colaborador, pela via de participação disponível",
    indicator: "Confirmação da prioridade ou do encaminhamento do pedido de apoio",
  },
} as const;

export function q1Lab(role: LabRole) {
  const profile = profiles[role];
  return {
    profile,
    priority: "Rever o conflito entre demandas, prazos e recursos.",
    reviewPoints: ["Após a primeira semana de teste da medida", "Na próxima revisão com trabalhadores e SST"],
    activities: [
      {
        title: "Duas entregas, o mesmo prazo",
        context: "Uma leitura agregada fictícia sinaliza pressão de tempo. A equipe relata que duas entregas críticas disputam o mesmo horário.",
        question: "Qual seria seu primeiro passo para compreender esse conflito?",
        options: [
          { id: "ajustar", text: profile.decision, result: "A decisão usa a leitura como ponto de partida para entender e agir sobre o trabalho." },
          { id: "individualizar", text: "Sugerir que a liderança reorganize a sequência das entregas e observe o próximo turno.", result: "Mudar a sequência pode aliviar o turno. Ainda falta investigar se o conflito vem dos prazos, do volume ou da capacidade disponível." },
          { id: "concluir", text: "Propor comparar a pressão de tempo entre setores antes de aprofundar o caso da equipe.", result: "A leitura indica onde aprofundar. A organização ainda precisa avaliar as condições de trabalho e definir medidas de prevenção." },
        ],
        reasons: ["A colisão de prazos sugere uma condição de trabalho a investigar.", "A comparação entre setores deve vir antes da análise desta equipe."],
        best: "ajustar",
        bestReason: "0",
        limit: "O COPSOQ II-Br pode subsidiar a leitura das condições de trabalho. Para o GRO, examine o contexto e a exposição com o apoio técnico pertinente.",
      },
      {
        title: "E se o volume subir só nos horários de pico?",
        context: "Em outra equipe fictícia, os prazos são razoáveis na maior parte do dia. As filas crescem nas trocas de turno, quando falta cobertura para atender e pedir apoio.",
        question: "Como você adapta o encaminhamento?",
        options: [
          { id: "repetir", text: "Repetir o ajuste de prazos usado no primeiro caso.", result: "O ajuste pode aliviar uma entrega, mas a falta de cobertura nos picos continua." },
          { id: "cobertura", text: profile.transfer, result: "A decisão direciona a atenção para a escala, os repasses e o apoio disponível quando a pressão aumenta." },
        ],
        reasons: ["O principal problema continua sendo o prazo de todas as entregas.", "A pressão se concentra quando a cobertura e o apoio são insuficientes."],
        best: "cobertura",
        bestReason: "1",
        limit: "Verifique com os trabalhadores se a medida funciona nos horários críticos e se a carga foi deslocada para outro turno.",
      },
      {
        title: "Arena de Evidências",
        context: "Use a ficha de Ângelo e Chambel para interpretar os resultados de uma intervenção sobre apoio no trabalho.",
        question: "Qual conclusão ajuda a decidir o que acompanhar?",
        options: [
          { id: "prova", text: "O treinamento de gestores demonstrou redução das demandas crônicas.", result: "No estudo, as demandas crônicas aumentaram. Os resultados de apoio e de demanda precisam ser lidos separadamente." },
          { id: "acompanhar", text: "Acompanhar separadamente o apoio dos colegas e as demandas de trabalho.", result: "O estudo encontrou aumento do apoio entre colegas e também das demandas crônicas. Isso sustenta observar as duas condições de forma distinta no piloto." },
        ],
        reasons: ["As duas medidas mudaram da mesma forma desejada.", "A intervenção teve resultados diferentes para apoio e demandas."],
        best: "acompanhar",
        bestReason: "1",
        limit: "O estudo avaliou bombeiros de uma organização portuguesa. Use esse resultado para orientar o que observar, sem extrapolar o efeito para outros contextos.",
      },
    ],
  };
}

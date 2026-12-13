export const exercises = {
  rh: {
    transfer: {
      question:
        "Um gerente quer comparar duas listas de presença para deduzir quem respondeu à pesquisa. Como atualizar o setor?",
      choices: [
        "Informar apenas as iniciais de quem faltou",
        "Divulgar o andamento coletivo autorizado, sem cruzar listas",
        "Enviar uma lista sem nomes, ordenada por horário de entrada",
      ],
      correct: 1,
      hints: [
        "Em equipes pequenas, iniciais podem identificar pessoas.",
        "",
        "Horários também podem revelar identidades quando combinados com a escala.",
      ],
      why: "A equipe pode acompanhar o andamento sem reconstruir a participação individual. Use apenas o agregado autorizado.",
    },
    prompt:
      "Um setor pede a lista de quem respondeu. Como acompanhar a campanha sem identificar pessoas?",
    response:
      "Combine uma data para atualizar toda a equipe e use apenas informações coletivas autorizadas. Evite cruzar recortes para descobrir quem participou.",
  },
  lideranca: {
    transfer: {
      question:
        "A equipe adotou uma escala de pausas. O registro mostra que todos a seguiram. O que levar à próxima reunião?",
      choices: [
        "A adesão registrada e uma data para avaliar o efeito",
        "A conclusão de que a fadiga diminuiu",
        "A decisão de encerrar a avaliação porque a adesão foi total",
      ],
      correct: 0,
      hints: [
        "",
        "A escala registra pausas. Que informação mostraria uma mudança na fadiga?",
        "Mesmo com adesão total, qual pergunta sobre o efeito continua aberta?",
      ],
      why: "A adesão indica execução. Combine uma revisão com um indicador pertinente antes de concluir que houve melhora.",
    },
    prompt: "Uma equipe realizou a reunião combinada. O que falta para saber se a medida ajudou?",
    response:
      "Separe o registro da reunião da avaliação do efeito. Combine qual indicador observar e quando voltar a ele.",
  },
  sst: {
    transfer: {
      question:
        "O RH alterou um controle no anexo e enviou uma cópia por mensagem. Sua designação atual aponta para a versão anterior. Como proceder?",
      choices: [
        "Estender o parecer porque o título é o mesmo",
        "Assinar a cópia mais recente recebida por mensagem",
        "Pedir a confirmação do encaminhamento da versão alterada",
      ],
      correct: 2,
      hints: [
        "Um título igual garante que os controles revisados sejam os mesmos?",
        "Receber uma cópia confirma a designação para aquela versão?",
        "",
      ],
      why: "A revisão precisa corresponder à versão atribuída. Confira o encaminhamento antes de emitir o parecer.",
    },
    prompt: "Uma nova versão chegou depois da revisão. O parecer anterior vale automaticamente?",
    response:
      "Confira a versão e o encaminhamento vigente. Uma alteração exige confirmar o escopo da revisão antes de emitir outro parecer.",
  },
  colaborador: {
    transfer: {
      question:
        "Depois de uma reunião difícil, um colega diz que prefere conversar amanhã. Como responder?",
      choices: [
        "Pedir que explique agora, enquanto se lembra",
        "Dizer que está disponível amanhã, se ele quiser",
        "Pedir ao grupo que conte o que aconteceu",
      ],
      correct: 1,
      hints: [
        "Quem escolhe o momento de falar?",
        "",
        "O colega autorizou envolver outras pessoas?",
      ],
      why: "Respeitar o tempo de quem fala também faz parte da escuta. Ofereça presença e deixe a pessoa decidir se quer retomar.",
    },
    prompt:
      "Uma colega diz que está difícil organizar as prioridades. Como ouvir antes de sugerir uma solução?",
    response:
      "Experimente perguntar “Você prefere que eu escute ou que a gente pense em opções?”. Respeite a escolha e evite pedir detalhes pessoais.",
  },
  direcao: {
    transfer: {
      question:
        "Uma filial passou a integrar o levantamento neste trimestre. A média geral subiu. O que apresentar ao conselho?",
      choices: [
        "Uma melhora em todas as filiais",
        "O efeito comprovado do programa de liderança",
        "Os resultados de cada período e a mudança de cobertura",
      ],
      correct: 2,
      hints: [
        "A média geral mostra o que aconteceu em cada filial?",
        "Que evidência permitiria atribuir a mudança ao programa?",
        "",
      ],
      why: "A composição do grupo mudou. Verifique a comparabilidade antes de comunicar tendência e avalie separadamente qualquer hipótese de causa.",
    },
    prompt:
      "Dois períodos mostram notas diferentes, mas o método mudou. É possível anunciar melhora?",
    response:
      "Peça uma verificação de método e cobertura. Sem comparabilidade, descreva os períodos separadamente e suspenda a conclusão sobre evolução.",
  },
} as const;

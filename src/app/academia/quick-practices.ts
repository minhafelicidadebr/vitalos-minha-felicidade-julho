import type { PracticeTopic } from "./quick-practice-review";
type Scenario = { question: string; choices: [string, string]; best: 0 | 1; why: string };
export type TransferCase = {
  question: string;
  hint: string;
  options: [string, string, string];
  best: 0 | 1 | 2;
  why: string;
  observe: string;
};
export type Practice = {
  transfer: TransferCase;
  topic: PracticeTopic;
  title: string;
  cases: [Scenario, Scenario];
  apply: string;
};
export const practices: [Practice, ...Practice[]] = [
  {
    topic: "Pausas",
    transfer: {
      question:
        "No suporte remoto, os alertas continuam chegando no intervalo. O que combinar para preservar a pausa e o atendimento?",
      options: [
        "Silenciar o computador e acompanhar pelo celular",
        "Definir quem recebe os alertas até a volta e testar a passagem",
        "Deixar as notificações ligadas apenas para conferir os títulos",
      ],
      best: 1,
      hint: "Quem fica disponível enquanto a outra pessoa se desconecta?",
      why: "A passagem combinada mantém a cobertura sem exigir que a pessoa em pausa continue monitorando a fila.",
      observe: "Na próxima pausa, observe se foi possível se afastar sem acompanhar alertas.",
    },
    title: "Como abrir espaço para uma pausa?",
    apply:
      "Na próxima troca de tarefa, experimente um minuto sem mensagens. Se a rotina impedir a pausa, converse com a equipe sobre como garantir esse tempo.",
    cases: [
      {
        question:
          "Duas reuniões em sequência deixaram você sem tempo para se reorganizar. O que experimentar?",
        choices: [
          "Incluir uma pausa curta entre as próximas reuniões",
          "Responder mensagens enquanto troca de sala",
        ],
        best: 0,
        why: "Trocar uma tarefa por outra mantém a demanda. Reservar um intervalo abre espaço para se afastar das tarefas.",
      },
      {
        question: "No atendimento, a fila impede as pausas da equipe. Como aplicar a mesma ideia?",
        choices: [
          "Pedir que cada pessoa encontre tempo sozinha",
          "Combinar um revezamento com a liderança",
        ],
        best: 1,
        why: "Quando a barreira é a organização do trabalho, a equipe precisa de cobertura e tempo para fazer a pausa.",
      },
    ],
  },
  {
    topic: "Escuta",
    transfer: {
      question:
        "Em uma conversa por texto, alguém escreve “assim fica difícil”. Como verificar o sentido antes de propor uma solução?",
      options: [
        "Perguntar o que ficou difícil e devolver em suas palavras o que ouviu",
        "Oferecer mais prazo para reduzir a pressão",
        "Enviar o roteiro da tarefa para esclarecer as etapas",
      ],
      best: 0,
      hint: "O que ainda falta saber sobre a dificuldade?",
      why: "Prazo e instruções são hipóteses. Uma pergunta aberta seguida de confirmação permite corrigir sua interpretação.",
      observe: "Na próxima conversa, dê à pessoa uma oportunidade de corrigir o seu resumo.",
    },
    title: "Como saber se entendi bem?",
    cases: [
      {
        question: "Uma colega diz que está difícil acompanhar as mudanças. Como abrir a conversa?",
        choices: [
          "Mostrar como você organiza sua agenda",
          "Perguntar qual mudança mais afetou o trabalho dela",
        ],
        best: 1,
        why: "Uma pergunta aberta permite descobrir se a dificuldade está nos prazos, nas prioridades ou em outro ponto.",
      },
      {
        question:
          "Na troca de turno, você ouviu duas orientações diferentes. Como confirmar o combinado?",
        choices: [
          "Resumir a prioridade que entendeu e pedir confirmação",
          "Seguir a última mensagem recebida",
        ],
        best: 0,
        why: "Repetir o combinado com suas palavras dá à outra pessoa a chance de corrigir uma interpretação antes da execução.",
      },
    ],
    apply:
      "Na próxima conversa, pergunte se entendeu bem a prioridade e deixe espaço para a outra pessoa completar a ideia.",
  },
  {
    topic: "Reconhecimento",
    transfer: {
      question:
        "Uma colega prefere discrição. Uma sugestão dela tornou o formulário mais acessível. Como agradecer?",
      options: [
        "Destacar o nome dela na reunião geral",
        "Enviar um elogio privado dizendo que ela é excepcional",
        "Contar em particular como a sugestão facilitou o preenchimento",
      ],
      best: 2,
      hint: "Considere a preferência da colega e o efeito específico da contribuição.",
      why: "Uma mensagem privada respeita a preferência e explica por que a mudança foi útil.",
      observe:
        "Ao agradecer, confira se você mencionou uma ação e seu efeito no canal preferido pela pessoa.",
    },
    title: "Como tornar um agradecimento útil?",
    cases: [
      {
        question: "Uma pessoa revisou uma entrega e encontrou uma falha. O que destacar?",
        choices: [
          "A revisão que evitou retrabalho para a equipe",
          "Que ela é a melhor pessoa da equipe",
        ],
        best: 0,
        why: "Nomear a contribuição e seu efeito mostra o que ajudou sem comparar colegas.",
      },
      {
        question: "Dois setores resolveram um atraso juntos. Como reconhecer o trabalho?",
        choices: [
          "Elogiar só quem apresentou o resultado",
          "Citar como cada setor contribuiu e o que mudou",
        ],
        best: 1,
        why: "Dar visibilidade às diferentes etapas inclui quem ajudou nos bastidores.",
      },
    ],
    apply:
      "Agradeça por uma contribuição concreta e explique o efeito dela. Antes de fazer isso em público, confira a preferência de quem vai receber o agradecimento.",
  },
  {
    topic: "Prioridades",
    transfer: {
      question:
        "O cliente antecipou uma entrega e outra equipe depende do cronograma anterior. O que fazer antes de confirmar a data?",
      options: [
        "Atualizar a agenda e avisar a outra equipe ao final",
        "Negociar o que muda de prazo e confirmar o novo acordo com os envolvidos",
        "Reservar mais tempo na própria agenda e manter as duas datas",
      ],
      best: 1,
      hint: "Quem depende do compromisso que pode mudar?",
      why: "Uma nova prioridade afeta a capacidade e os acordos com outras equipes. Renegociar e comunicar evita compromissos incompatíveis.",
      observe: "Na próxima mudança, confira se os envolvidos sabem o que mudou e qual prazo vale.",
    },
    title: "Quando tudo parece urgente, o que combinar?",
    apply:
      "Na próxima demanda inesperada, experimente perguntar qual entrega pode esperar e quem precisa saber da mudança.",
    cases: [
      {
        question: "Dois pedidos chegaram com o mesmo prazo. Como tornar o conflito visível?",
        choices: [
          "Prometer os dois e tentar compensar depois",
          "Explicar o tempo disponível e negociar a ordem das entregas",
        ],
        best: 1,
        why: "Explicitar a capacidade disponível ajuda a equipe a decidir o que pode esperar.",
      },
      {
        question:
          "No plantão, uma urgência interrompeu uma tarefa combinada. Como evitar que ela se perca?",
        choices: [
          "Combinar quem retoma a tarefa e quando",
          "Contar que alguém lembre ao final do turno",
        ],
        best: 0,
        why: "Uma passagem de responsabilidade clara ajuda a equipe a retomar o trabalho interrompido.",
      },
    ],
  },
];

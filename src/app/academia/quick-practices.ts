type Scenario = { question: string; choices: [string, string]; best: 0 | 1; why: string };
export type Practice = { topic: string; title: string; cases: [Scenario, Scenario]; apply: string };
export const practices: [Practice, ...Practice[]] = [
  {
    topic: "Pausas",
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
        why: "Trocar uma tarefa por outra mantém a demanda. Uma pausa breve pode ajudar a recuperar energia.",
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

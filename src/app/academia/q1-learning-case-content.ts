export const q1Cases = {
  rh: {
    label: "RH", question: "Que informação ajuda a decidir com a gestão e SST?",
    choices: ["Entender quais tarefas, prazos e recursos estão em conflito.", "Pedir os nomes de quem parece lidar pior com a pressão."],
    feedback: ["Isso descreve uma condição de trabalho que pode ser investigada e revista.", "A situação pede uma análise das tarefas e dos recursos disponíveis. Uma lista de pessoas não explica a condição de trabalho."],
    practice: "Descreva as demandas em conflito e combine com a gestão e SST quando revisar a organização do trabalho.",
    recall: "Que três aspectos vale levantar antes de propor um ajuste?",
    review: "A equipe segue acumulando tarefas. Qual é o próximo passo?",
    answers: ["Rever volume, prazo e recursos com a gestão e SST.", "Presumir que a equipe precisa apenas de treinamento individual."],
    reviewNote: "Levante o volume das tarefas, os prazos e os recursos disponíveis. Use essas informações para discutir ajustes na organização do trabalho.",
  },
  lideranca: {
    label: "Liderança", question: "O que você comunica diante de dois prazos concorrentes?",
    choices: ["Diga que as duas tarefas continuam urgentes e deixe a equipe decidir sozinha.", "Defina com a equipe o que vem primeiro e renegocie a outra entrega."],
    feedback: ["Sem uma escolha, a equipe ainda precisa lidar com a mesma colisão de prazos.", "Uma prioridade explícita permite ajustar a sequência ou pedir apoio antes de sobrecarregar a equipe."],
    practice: "Diga qual entrega vem primeiro, o que será renegociado e quando a equipe voltará a avaliar a carga.",
    recall: "Que informações tornam um ajuste de prioridade compreensível para a equipe?",
    review: "Chegou uma nova urgência depois do acordo. Como você reage?",
    answers: ["Acrescente a tarefa e mantenha todos os prazos.", "Revise o acordo de prioridades e comunique o que mudou."],
    reviewNote: "Informe o que vem primeiro, o que muda nas demais entregas e quando a equipe revisará a decisão.",
  },
  colaborador: {
    label: "Colaborador", question: "Como você sinaliza que as duas tarefas disputam o mesmo horário?",
    choices: ["Diga quais entregas entram em conflito e peça orientação sobre prioridade.", "Assuma as duas tarefas em silêncio e tente compensar depois."],
    feedback: ["Ao explicitar a situação, você dá à liderança elementos para decidir e organizar o apoio.", "Tentar compensar em silêncio deixa o conflito de prazo invisível. Você pode descrever a situação pelo canal adequado."],
    practice: "Ensaie uma mensagem com as duas prioridades, o prazo em conflito e a decisão de que você precisa.",
    recall: "O que você pode dizer quando as duas tarefas não cabem no tempo disponível?",
    review: "Uma terceira tarefa chega enquanto você aguarda resposta. O que você informa?",
    answers: ["Quais tarefas competem pelo tempo e qual decisão de prioridade falta.", "Que todas serão concluídas no prazo, sem confirmar a capacidade."],
    reviewNote: "Descreva as tarefas, o conflito de prazo e a decisão que precisa de orientação.",
  },
} as const;

export const q1Practice = {
  rh: { actions: ["Mapear demandas, prazos e apoios", "Rever a distribuição de tarefas com a gestão e SST"], moments: ["Na próxima análise coletiva", "Na próxima conversa com a gestão"] },
  lideranca: { actions: ["Explicitar a sequência de prioridades", "Renegociar prazo ou pedir apoio"], moments: ["Ao iniciar a próxima reunião da equipe", "Quando surgir uma nova urgência"] },
  colaborador: { actions: ["Sinalizar duas entregas em conflito", "Pedir uma orientação de prioridade"], moments: ["Quando os prazos entrarem em conflito", "Na próxima conversa com a liderança"] },
} as const;

export const q1Evidence = {
  title: "Demandas no trabalho e o COPSOQ II-Br",
  citation: "Gonçalves, Moriguchi, Chaves e Sato, 2021 · Revista de Saúde Pública",
  investigated: "O estudo traduziu, adaptou ao contexto brasileiro e avaliou propriedades de medida da versão curta do COPSOQ II.",
  observed: "O estudo publicou a adaptação brasileira e examinou como suas dimensões se comportaram na amostra. Demandas no trabalho fazem parte do instrumento.",
  limits: "É um estudo do instrumento. O artigo não testou o roteiro de negociação de prazos proposto no exercício. O caso é fictício e não aplica o questionário.",
  url: "https://doi.org/10.11606/s1518-8787.2021055003123",
};


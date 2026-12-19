type Pair = readonly [string, string];
type Lesson = {
  slug: string;
  title: string;
  cards: readonly [Pair, Pair, Pair];
  scenario: string;
  choices: readonly [Pair, Pair, Pair];
};
export const controls = {
  intro: "Tente responder antes de revelar cada cartão. Suas escolhas ficam só nesta atividade.",
  reveal: "Revelar resposta",
  next: "Próximo cartão",
  challenge: "Experimentar o desafio",
  restart: "Rever cartões",
  progress: (n: number, total: number) => `Cartão ${n} de ${total}`,
};
export const lessons: readonly Lesson[] = [
  {
    slug: "julian_treasure_5_ways_to_listen_better",
    title: "Laboratório de escuta",
    cards: [
      [
        "Como abrir espaço para ouvir?",
        "Pause as notificações e deixe a pessoa terminar antes de preparar uma resposta.",
      ],
      [
        "Como mostrar que você está acompanhando?",
        "Reconheça uma parte concreta do relato. “Você mencionou duas mudanças de prazo. Pode me contar mais?”",
      ],
      [
        "Como conferir se você entendeu?",
        "Resuma com suas palavras e peça uma correção. “Entendi que o prazo mudou. Foi isso ou faltou algo?”",
      ],
    ],
    scenario:
      "Na troca de turno, Ana diz que refez o relatório duas vezes e teme atrasar a entrega. Como verificar o que aconteceu antes de propor uma solução?",
    choices: [
      [
        "Vamos dividir o próximo relatório entre nós?",
        "Você ofereceu ajuda, mas ainda falta descobrir o que gerou o retrabalho. Tente outra resposta.",
      ],
      [
        "Você refez o relatório e está preocupada com o prazo. O que precisou mudar?",
        "Você reconheceu a preocupação e abriu espaço para Ana explicar o retrabalho. Na próxima conversa, experimente resumir e perguntar antes de sugerir.",
      ],
      [
        "Foi porque o cliente mudou o pedido de novo?",
        "A pergunta já sugere uma causa que Ana não mencionou. Tente uma pergunta mais aberta.",
      ],
    ],
  },
  {
    slug: "david_steindl_rast_want_to_be_happy_be_grateful",
    title: "Laboratório de gratidão",
    cards: [
      ["Quando parar?", "Antes de encerrar o dia, escolha um momento que merece atenção."],
      ["O que observar?", "Identifique um gesto concreto e o que ele tornou possível."],
      [
        "Como agradecer sem apagar dificuldades?",
        "Reconheça o gesto e mantenha espaço para discutir o problema.",
      ],
    ],
    scenario:
      "Uma falha atrasou o turno. Rui encontrou o erro. Como reconhecer a contribuição e preservar a revisão do incidente?",
    choices: [
      [
        "Rui, seu alerta evitou outro atraso. Amanhã revisamos o processo?",
        "Você nomeou a contribuição e reservou espaço para corrigir a causa.",
      ],
      [
        "Vamos esquecer o atraso e celebrar?",
        "Celebrar pode aproximar a equipe, mas a causa continua sem revisão.",
      ],
      ["Obrigado a todos pelo esforço.", "O agradecimento é cordial. Qual gesto fez diferença?"],
    ],
  },
  {
    slug: "adam_grant_are_you_a_giver_or_a_taker",
    title: "Laboratório de cooperação",
    cards: [
      ["Como oferecer ajuda sustentável?", "Combine tempo, objetivo e limite antes de começar."],
      ["Como evitar dependência?", "Mostre uma etapa e convide o colega a experimentar a próxima."],
      [
        "Quando pedir apoio?",
        "Se a demanda exceder sua capacidade, negocie prioridades com a equipe.",
      ],
    ],
    scenario:
      "Lia pede que você refaça uma planilha. Você tem dez minutos. Como ajudá-la a ganhar autonomia?",
    choices: [
      ["Faço depois do expediente.", "Isso transfere a tarefa e compromete seu descanso."],
      ["Envio o manual inteiro.", "Uma referência ajuda. Descubra primeiro onde Lia travou."],
      [
        "Vamos revisar uma fórmula juntos e você testa a próxima?",
        "A proposta cabe no tempo disponível e dá a Lia uma oportunidade de praticar.",
      ],
    ],
  },
  {
    slug: "mihaly_csikszentmihalyi_flow_the_secret_to_happiness",
    title: "Laboratório de fluxo",
    cards: [
      [
        "Como esclarecer o objetivo?",
        "Defina o que deve estar pronto ao fim do bloco de trabalho.",
      ],
      [
        "Como ajustar o desafio?",
        "Divida uma tarefa difícil ou experimente uma técnica nova em uma etapa familiar.",
      ],
      ["Como obter retorno rápido?", "Compare uma pequena amostra com um critério claro."],
    ],
    scenario: "Você está aprendendo a criar gráficos e precisa preparar vinte. Como começar?",
    choices: [
      ["Produzir todos antes de revisar.", "O retorno tardio pode multiplicar o retrabalho."],
      [
        "Fazer um gráfico e pedir que alguém interprete os dados.",
        "Você testa uma habilidade de cada vez e recebe retorno sobre a clareza.",
      ],
      [
        "Trocar de ferramenta a cada gráfico.",
        "A novidade acrescenta dificuldade e torna a comparação mais difícil.",
      ],
    ],
  },
  {
    slug: "pico_iyer_the_art_of_stillness",
    title: "Laboratório de pausa",
    cards: [
      [
        "O que cabe em uma pausa curta?",
        "Se o contexto permitir, afaste os olhos da tela e observe o ambiente.",
      ],
      ["Como lidar com uma ideia insistente?", "Anote uma palavra para retomar depois."],
      ["Como voltar?", "Escolha a primeira ação ao retomar a tarefa."],
    ],
    scenario:
      "Há dois minutos livres entre reuniões. Você quer reduzir a troca de estímulos. O que experimentar?",
    choices: [
      [
        "Silenciar avisos por um minuto e observar a sala.",
        "Você criou um intervalo breve sem acrescentar outra demanda.",
      ],
      [
        "Conferir mensagens pendentes.",
        "Você avança na fila, mas introduz novas demandas de atenção.",
      ],
      [
        "Rever todas as decisões anteriores.",
        "A revisão pode ser útil em outro momento. Aqui ela ocupa a pausa.",
      ],
    ],
  },
  {
    slug: "barry_schwartz_the_paradox_of_choice",
    title: "Laboratório de escolhas",
    cards: [
      ["O que definir antes de comparar?", "Separe requisitos essenciais de preferências."],
      [
        "Como reduzir alternativas?",
        "Elimine opções que falham em um requisito e compare as restantes.",
      ],
      ["Quando encerrar a busca?", "Combine um prazo e uma condição suficiente para decidir."],
    ],
    scenario:
      "Há doze horários para uma oficina. Todos os turnos precisam participar. Como facilitar a escolha?",
    choices: [
      [
        "Abrir votação com os doze horários.",
        "A maioria pode escolher um horário que exclui um turno.",
      ],
      ["Usar o horário da última oficina.", "É rápido, mas a escala pode ter mudado."],
      [
        "Filtrar pela escala atual e votar entre horários viáveis.",
        "O filtro preserva a participação e simplifica a decisão.",
      ],
    ],
  },
  {
    slug: "dan_pink_the_puzzle_of_motivation",
    title: "Laboratório de motivação",
    cards: [
      ["Onde cabe autonomia?", "Combine o resultado e deixe espaço para escolher o caminho."],
      [
        "Como praticar domínio?",
        "Escolha uma habilidade e peça retorno específico sobre uma tentativa.",
      ],
      ["Como dar sentido à tarefa?", "Mostre quem usa a entrega e qual problema ela resolve."],
    ],
    scenario:
      "A equipe precisa melhorar instruções de atendimento. Como combinar propósito e autonomia?",
    choices: [
      [
        "Premiar quem escrever mais páginas.",
        "Volume de texto pode desviar a atenção da utilidade.",
      ],
      [
        "Apresentar uma dúvida frequente e deixar a equipe testar dois formatos.",
        "A necessidade do público orienta a tarefa e a equipe decide como responder.",
      ],
      [
        "Determinar cada frase do roteiro.",
        "O padrão pode ajudar, mas sobra pouco espaço para testar ideias.",
      ],
    ],
  },
  {
    slug: "matt_cutts_try_something_new_for_30_days",
    title: "Laboratório de hábitos",
    cards: [
      ["Como escolher um experimento?", "Escolha algo pequeno que possa repetir em dias comuns."],
      ["Quando praticar?", "Associe a tentativa a um momento já presente na rotina."],
      [
        "O que observar ao final?",
        "Compare a intenção inicial com o que foi viável e ajuste o próximo ciclo.",
      ],
    ],
    scenario:
      "Você quer experimentar escrever por 30 dias e perdeu dois dias. Como continuar aprendendo?",
    choices: [
      [
        "Retomar com três linhas após o café e observar o que facilitou.",
        "Você reduziu o esforço e criou uma oportunidade de testar a rotina.",
      ],
      [
        "Dobrar a meta até compensar.",
        "O esforço extra pode repetir a barreira que interrompeu o plano.",
      ],
      [
        "Esperar um mês sem imprevistos.",
        "O teste perde a chance de revelar o que funciona em dias comuns.",
      ],
    ],
  },
  {
    slug: "margaret_heffernan_forget_the_pecking_order_at_work",
    title: "Laboratório de colaboração em equipe",
    cards: [
      [
        "Como tornar uma dúvida visível?",
        "Reserve um momento para cada pessoa apontar um obstáculo.",
      ],
      [
        "Como conectar conhecimentos?",
        "Pergunte quem já resolveu algo parecido e pode orientar uma tentativa.",
      ],
      [
        "Como distribuir a aprendizagem?",
        "Registre a solução em linguagem que outra pessoa possa testar.",
      ],
    ],
    scenario:
      "Só uma pessoa sabe fechar o caixa e estará de férias. Como reduzir essa dependência?",
    choices: [
      [
        "Pedir que ela fique disponível nas férias.",
        "O conhecimento continua concentrado e o descanso fica comprometido.",
      ],
      [
        "Escolher o colega mais rápido para assumir sozinho.",
        "Rapidez em outra tarefa não demonstra preparo para o fechamento.",
      ],
      [
        "Fazer um fechamento em dupla e inverter os papéis no seguinte.",
        "A segunda tentativa verifica se outra pessoa consegue conduzir o processo com apoio.",
      ],
    ],
  },
];

export const showcase = {
  label: "Cine TED · Seleção demonstrativa",
  guide: "FlorêncIA · Para observar",
  start: "Abrir aula",
  previous: "Palestra anterior",
  next: "Próxima palestra",
  format: "3 cartões · 1 desafio · prática livre",
};
export const readingMode = {
  start: "Praticar sem vídeo",
  resume: "Carregar vídeo",
  guidance:
    "Pense em uma situação do trabalho em que essa pergunta faria diferença. Explore os cartões e teste uma resposta no desafio.",
};

export const passportText = {
  kicker: "Academia · VitalOS",
  title: "Passaporte de Aprendizagem",
  notice:
    "Demonstração · Só conta o que você marcar em “Fiz o exercício”. As marcas somem ao sair desta tela e não certificam aprendizagem.",
  empty: "Escolha uma prática para começar sua coleção.",
  complete: "Você marcou todas as práticas. Escolha uma para experimentar em outra situação.",
  earned: "Práticas marcadas",
  spin: "Girar roleta",
  offer: "A roleta sugere uma prática ainda sem marca.",
  open: "Explorar",
};

export const recognition = {
  rule: "Cada trilha ganha um selo quando você marca suas três práticas.",
  badge: "Selo de participação",
  statement: "Declaração demonstrativa de participação",
  scope:
    "Esta lista reúne as práticas que você marcou nesta visita. Sem validade institucional, carga horária ou comprovação de domínio.",
  guide: "FlorêncIA · Sugestão editorial",
  modes: ["Experimente hoje", "Converse com alguém", "Teste em outro contexto"],
  invite:
    "Se alguém topar, conversem sobre esta pergunta sem citar pessoas ou situações confidenciais.",
  transfer: "Imagine outra equipe ou rotina. Que parte deste exercício você adaptaria?",
};

type Exercise = {
  hint: string;
  scenario: string;
  correct: 0 | 1;
  options: readonly [readonly [string, string], readonly [string, string]];
};

export type Practice = Exercise & { title: string; transfer: Exercise };
export const practices = {
  wellbeing: {
    title: "Bem-estar no trabalho · reconhecer contribuições",
    scenario:
      "Uma colega reorganizou a passagem de turno e evitou retrabalho. Como reconhecer a contribuição sem criar pressão?",
    hint: "Qual ação concreta fez diferença?",
    correct: 1,
    options: [
      [
        "Escolher a pessoa mais produtiva do turno",
        "Um ranking desloca a atenção do gesto para a competição.",
      ],
      [
        "Agradecer em particular e explicar o impacto",
        "O reconhecimento específico mostra o que ajudou e preserva a escolha sobre exposição pública.",
      ],
    ],
    transfer: {
      scenario:
        "Uma pessoa ajudou na integração de novos colegas e prefere discrição. Como compartilhar o aprendizado na reunião?",
      hint: "Como valorizar a prática respeitando a preferência da pessoa?",
      correct: 0,
      options: [
        [
          "Combinar com ela o que pode ser compartilhado",
          "Pedir consentimento respeita a preferência e permite discutir a prática.",
        ],
        [
          "Preparar uma homenagem surpresa",
          "A exposição pública pode contrariar o pedido de discrição.",
        ],
      ],
    },
  },
  science: {
    title: "Alfabetização científica · comparar grupos",
    correct: 1,
    hint: "Que informação situa a medição no tempo?",
    transfer: {
      hint: "Além da oficina, o que mudou entre as duas medições?",
      scenario:
        "Depois de uma oficina, a média subiu. A segunda pesquisa incluiu outro turno. O que levar à reunião?",
      correct: 0,
      options: [
        [
          "Investigar quem participou de cada medição",
          "A composição mudou. Antes de avaliar o efeito da oficina, examine outras explicações.",
        ],
        [
          "Atribuir a diferença à oficina",
          "Uma mudança após a oficina não demonstra que ela causou o resultado.",
        ],
      ],
    },
    scenario:
      "Dois relatórios mostram médias diferentes. Só conhecemos as datas em que foram abertos. Qual é o próximo passo?",
    options: [
      [
        "Anunciar melhora no relatório aberto por último",
        "A data de consulta não informa quando ocorreu a aferição. O relatório aberto por último pode até ser o mais antigo.",
      ],
      [
        "Conferir os períodos, os grupos e o método",
        "Boa decisão. Antes de falar em tendência, verifique quando, com quem e como cada medida foi feita.",
      ],
    ],
  },
  privacy: {
    title: "Privacidade e confiança · preservar relatos",
    correct: 0,
    hint: "O que deve continuar privado, mesmo em uma conversa interna?",
    transfer: {
      hint: "Que detalhes poderiam tornar uma pessoa reconhecível?",
      scenario:
        "Uma equipe pede exemplos de comentários de um grupo protegido para uma apresentação interna. O que usar?",
      correct: 1,
      options: [
        [
          "Exibir comentários do grupo sem os nomes",
          "Detalhes de um relato podem identificar alguém mesmo sem o nome.",
        ],
        [
          "Criar um exemplo fictício e identificá-lo como tal",
          "Um caso inventado permite discutir uma prática sem revelar relatos do grupo.",
        ],
      ],
    },
    scenario:
      "Um boletim omitiu o resultado de uma unidade. Como responder a quem pede esse número?",
    options: [
      [
        "Explicar a restrição sem estimar a média",
        "Boa decisão. A proteção continua valendo mesmo quando há outros resultados disponíveis.",
      ],
      [
        "Oferecer uma estimativa aproximada",
        "Mesmo uma aproximação pode comprometer a privacidade. Preserve o resultado retido.",
      ],
    ],
  },
  decision: {
    title: "Decisão responsável · conferir fontes",
    correct: 1,
    hint: "Que registro permite conferir a origem da informação?",
    transfer: {
      hint: "Qual documento registra o que ocorreu na aplicação?",
      scenario:
        "O relatório cita uma versão do instrumento e o arquivo de aplicação registra outra. Qual é o próximo passo?",
      correct: 0,
      options: [
        [
          "Conferir a versão aplicada antes de interpretar",
          "A equipe precisa reconciliar a documentação e o cálculo com a versão usada.",
        ],
        [
          "Adotar a versão mais recente do catálogo",
          "A versão atual pode ter sido lançada depois da coleta.",
        ],
      ],
    },
    scenario:
      "Dois boletins têm o mesmo total de setores, mas associam um resultado a equipes diferentes. Como proceder?",
    options: [
      [
        "Usar o boletim mais recente",
        "O total e a data não confirmam a equipe de origem. Confira o vínculo antes de decidir.",
      ],
      [
        "Pedir a conferência do vínculo com a fonte",
        "Boa decisão. A equipe responsável precisa reconciliar os registros antes da interpretação.",
      ],
    ],
  },
  participation: {
    title: "Indicadores · distinguir adesão de resultado",
    correct: 0,
    hint: "O que já se sabe sobre o processo, independentemente das respostas?",
    transfer: {
      hint: "Em que momento é possível avaliar a experiência?",
      scenario:
        "As inscrições de uma oficina lotaram. A avaliação dos participantes continua aberta. O que comunicar?",
      correct: 1,
      options: [
        ["Divulgar que a satisfação foi alta", "A procura ocorreu antes da experiência avaliada."],
        [
          "Informar a procura e aguardar a avaliação",
          "Inscrições mostram procura. Satisfação exige ouvir os participantes.",
        ],
      ],
    },
    scenario: "O prazo da pesquisa termina amanhã. O que cabe informar hoje?",
    options: [
      [
        "Lembrar o prazo sem prever o resultado",
        "Boa decisão. O calendário é conhecido, mas o resultado depende da publicação.",
      ],
      [
        "Antecipar o resultado com base na adesão",
        "Participar da pesquisa não diz como as pessoas responderam.",
      ],
    ],
  },
  missing: {
    title: "Indicadores · interpretar lacunas",
    correct: 1,
    hint: "Como distinguir um valor observado de uma informação ausente?",
    transfer: {
      hint: "Como preservar a diferença entre um registro e uma estimativa?",
      scenario:
        "O gráfico de frequência de uma formação perdeu os registros de maio durante uma troca de sistema. Como mostrar o mês?",
      correct: 0,
      options: [
        [
          "Marcar a lacuna e buscar os registros originais",
          "A lacuna visível evita criar uma tendência artificial.",
        ],
        [
          "Repetir o valor de abril para manter a linha contínua",
          "O registro de abril não comprova a frequência de maio.",
        ],
      ],
    },
    scenario: "Um relatório mensal contém uma lacuna. Como registrá-la?",
    options: [
      [
        "Preencher com zero",
        "Zero seria um valor medido. Esse preenchimento distorceria a leitura.",
      ],
      [
        "Registrar indisponibilidade e consultar a fonte",
        "Boa decisão. Assim a lacuna permanece visível sem criar uma medida.",
      ],
    ],
  },
} as const satisfies Record<string, Practice>;

// Primeiro lote da Bem-Estar TV (6 episódios do inventário). Piloto: Q2 · Escuta e devolutiva.
// Texto das fichas é da VitalOS: resumo editorial atribuído ao palestrante (a conferir contra a palestra),
// pesquisa só de fontes já verificadas na Academia, e exercícios originais (adaptação didática declarada).
// Estado honesto: nenhum episódio está publicado; capa, embed e transcrição NÃO têm direito revisado.
import type {
  Episode,
  Ficha,
  Practice,
  PracticeChoice,
  ResearchClaim,
  Right,
} from "@/engine/bemestar-tv/types";

const c = (text: string, feedback: string, fits: boolean): PracticeChoice => ({
  text,
  feedback,
  fits,
});
const practice = (p: Practice): Practice => p;

// Fontes de pesquisa: as mesmas já usadas na Academia (decision-lab-evidence / Q2LearningCase).
// Um teste de paridade garante que título, URL e limites não divergem.
export const EDMONDSON_1999: ResearchClaim = {
  id: "edmondson-1999",
  grade: "associacao",
  text: "Em 51 equipes de uma empresa industrial, maior segurança psicológica esteve associada a mais comportamentos de aprendizagem.",
  source: {
    title: "Segurança psicológica e aprendizagem em equipe",
    citation:
      "Amy Edmondson, 1999 · Administrative Science Quarterly · 51 equipes de uma empresa industrial",
    investigated:
      "Se a percepção de que é seguro assumir riscos interpessoais na equipe, como fazer perguntas ou admitir dúvidas, se relaciona com comportamentos de aprendizagem no trabalho.",
    observed:
      "Equipes com maior segurança psicológica apresentaram mais comportamentos de aprendizagem no contexto estudado.",
    limits:
      "O estudo observou uma associação. Os roteiros de devolutiva e os canais do exercício são propostas práticas que não foram testadas nesse artigo.",
    url: "https://doi.org/10.2307/2666999",
  },
};

export const MOWBRAY_2022: ResearchClaim = {
  id: "mowbray-2022",
  grade: "qualitativo",
  text: "Em dois estudos de caso, o foco dos gestores em sugestões de melhoria do desempenho deslocou questões de interesse dos trabalhadores dos canais formais e coletivos para canais informais.",
  source: {
    title: "O uso dos canais de escuta pela gestão",
    citation:
      "Mowbray, Wilkinson e Tse, 2022 · Estudo citado no Work Wellbeing Playbook 2.0 · Resumo dos autores",
    investigated:
      "Analisou como gestores de linha reorganizaram mecanismos de escuta em dois estudos de caso, com 50 entrevistas.",
    observed:
      "Nos casos estudados, o foco em sugestões de melhoria do desempenho deslocou questões de interesse dos trabalhadores de canais formais e coletivos para canais informais.",
    limits:
      "São dois casos qualitativos. O estudo não estima o efeito de um prazo de resposta nem valida um formato de devolutiva para todas as empresas.",
    url: "https://doi.org/10.1111/1467-8551.12469",
  },
};

const NONE: Right = {
  status: "unreviewed",
  basis: "Sem revisão de direitos",
  reviewedAt: null,
  expiresAt: null,
};
const rights = (): Episode["rights"] => ({
  cover: {
    ...NONE,
    basis: "Sem imagem oficial revisada: a biblioteca usa o card tipográfico da VitalOS",
  },
  embed: {
    status: "pending_review",
    basis:
      "Código de incorporação oficial listado no PDF de curadoria; aguarda revisão editorial e teste no player",
    reviewedAt: null,
    expiresAt: null,
  },
  transcript: {
    ...NONE,
    basis: "Transcrição só no TED; sem direito de incorporar, indexar ou traduzir",
  },
  aiUse: {
    status: "authorized",
    basis:
      "Apenas o texto das fichas escrito pela VitalOS; nenhuma transcrição nem material do TED",
    reviewedAt: null,
    expiresAt: null,
  },
});
const editorial = (): Episode["editorial"] => ({
  status: "in_review",
  version: 1,
  reviewedAt: null,
  reviewer: null,
});

const ADAPT =
  "Os exercícios abaixo são adaptação didática original da VitalOS inspirada no tema da palestra; não foram propostos nem testados pelo palestrante.";

function ficha(f: Omit<Ficha, "didacticAdaptation">): Ficha {
  return { ...f, didacticAdaptation: ADAPT };
}

const dims = (...d: string[]) => d;

export const FIRST_LOT: readonly Episode[] = [
  {
    id: "TED-039",
    providerId: "julian_treasure_5_ways_to_listen_better",
    provider: "TED",
    titleOriginal: "5 ways to listen better",
    titlePt: "5 maneiras de ouvir melhor",
    speaker: "Julian Treasure",
    year: 2011,
    durationSec: null,
    captions: "unverified",
    rights: rights(),
    editorial: editorial(),
    tags: {
      themes: ["escuta", "comunicacao", "devolutiva"],
      lenses: ["Q2"],
      dimensions: dims("relacionamentos", "engajamento"),
      profiles: ["colaborador", "lideranca", "rh", "sst"],
      competencies: ["ouvir e resumir", "pedir clareza", "dar retorno"],
    },
    mapping: {
      perma: "Relacionamentos e Engajamento",
      fib: "Saúde e Vitalidade Comunitária",
      ods: "ODS 11",
      kind: "editorial_approximation",
    },
    ficha: ficha({
      preQuestion:
        "Quando foi a última vez que alguém resumiu o que você disse antes de responder?",
      presents: {
        text: "O palestrante defende que ouvir é uma habilidade ativa, que o ruído constante a enfraquece e que ela pode ser treinada. Entre as técnicas que apresenta está uma sequência para ouvir em conversas: receber, apreciar, resumir e perguntar.",
        speakerAttribution: "Julian Treasure, 2011",
        verifiedAgainstSource: false,
      },
      research: [MOWBRAY_2022, EDMONDSON_1999],
      experiment: {
        colaborador: practice({
          competency: "Pedir clareza pelo canal combinado",
          scenario:
            "Duas prioridades parecem disputar o mesmo prazo e você não sabe qual vem primeiro.",
          choices: [
            c(
              "Esperar que alguém perceba e pergunte.",
              "Sem o pedido, quem decide pode não saber que a dúvida existe.",
              false,
            ),
            c(
              "Escrever pelo canal combinado o que entendeu, perguntar se está certo e dizer até quando precisa da resposta.",
              "Resumir o que entendeu e perguntar deixa a dúvida verificável e mostra quando esperar retorno.",
              true,
            ),
          ],
          recall: {
            question: "Que três elementos tem um bom pedido de clareza?",
            answer: "O que você entendeu, a pergunta e até quando precisa da resposta.",
          },
          review: {
            question:
              "Uma tarefa mudou de prioridade e você não tem certeza de que quem vai executar recebeu. Como confere?",
            answer: "Peça que quem recebe repita o próximo passo e combine quando vai confirmar.",
          },
          observe: "Se o pedido virou uma resposta dentro do prazo combinado.",
        }),
        lideranca: practice({
          competency: "Ouvir, resumir e dizer quando haverá retorno",
          scenario: "A equipe conta que dúvidas sobre prioridades raramente recebem retorno.",
          choices: [
            c(
              "Explicar que a decisão cabe a outra área e encerrar o assunto.",
              "Fecha a conversa sem dizer o que será feito nem quando haverá notícia.",
              false,
            ),
            c(
              "Resumir o que ouviu, confirmar se entendeu certo, dizer quem decide e quando haverá uma atualização.",
              "A equipe passa a saber o que foi ouvido, quem decide e quando ter retorno, mesmo com a decisão em aberto.",
              true,
            ),
          ],
          recall: {
            question: "O que uma devolutiva curta precisa conter?",
            answer:
              "O que foi ouvido, o que está decidido (ou pendente) e quando haverá a próxima atualização.",
          },
          review: {
            question: "O prazo chegou e a decisão ainda está pendente. Qual devolutiva ajuda?",
            answer:
              "Dizer o que falta e combinar a próxima atualização, em vez de esperar a decisão final para falar.",
          },
          observe: "Se a atualização combinada aconteceu na data dita.",
        }),
        rh: practice({
          competency: "Devolver o que foi ouvido antes de propor uma ação",
          scenario:
            "A escuta trouxe várias sugestões e a equipe quer saber o que acontece com elas.",
          choices: [
            c(
              "Agradecer a participação e anunciar o plano quando estiver pronto.",
              "Não informa o que foi ouvido nem quando haverá retorno.",
              false,
            ),
            c(
              "Compartilhar o que foi ouvido, o que já está decidido e a data da próxima informação, com quem conduz cada passo.",
              "Torna o encaminhamento visível e dá um ponto de retorno verificável.",
              true,
            ),
          ],
          recall: {
            question: "Que combinação ajuda a equipe a acompanhar o encaminhamento?",
            answer: "Quem conduz, o que está decidido e quando haverá nova informação.",
          },
          review: {
            question:
              "Duas lideranças darão retornos diferentes sobre a mesma escuta. O que você combina?",
            answer:
              "Um formato comum de devolutiva e a data em que cada liderança informa a equipe.",
          },
          observe: "Quantas devolutivas combinadas foram entregues na data.",
        }),
        sst: practice({
          competency:
            "Ouvir um relato sobre condição de trabalho, resumir e encaminhar sem diagnosticar",
          scenario:
            "Uma pessoa descreve que o ritmo de um turno dificulta pausas. Você precisa responder na hora.",
          choices: [
            c(
              "Dizer qual é a causa do problema e o que a empresa deve fazer.",
              "Antecipa uma conclusão que depende de avaliação por quem tem competência técnica.",
              false,
            ),
            c(
              "Resumir o que ouviu, perguntar se entendeu certo e explicar por onde o relato será encaminhado e quando haverá retorno.",
              "Registra o relato sem diagnóstico e deixa claro o caminho. Exercício educativo: não substitui avaliação de riscos nem o PGR.",
              true,
            ),
          ],
          recall: {
            question: "O que fazer com um relato antes de qualquer avaliação?",
            answer:
              "Resumir, confirmar o entendimento e informar o caminho do encaminhamento e o prazo de retorno.",
          },
          review: {
            question:
              "Dois relatos parecidos chegaram por canais diferentes. O que você confere antes de encaminhar?",
            answer:
              "Se o entendimento foi confirmado com cada pessoa e se ambos seguem o mesmo caminho e prazo de retorno.",
          },
          observe: "Se cada relato recebeu confirmação de entendimento e informação de prazo.",
        }),
      },
      quiz: [
        {
          question:
            "Segundo a técnica apresentada, o que fazer depois de receber o que a pessoa disse?",
          options: [
            {
              text: "Resumir e perguntar se entendeu certo.",
              why: "Resumir e perguntar são parte da sequência apresentada e confirmam o entendimento.",
              correct: true,
            },
            {
              text: "Responder logo com a sua opinião.",
              why: "Antecipa a resposta e pula a confirmação do que foi dito.",
              correct: false,
            },
          ],
        },
        {
          question: "A palestra mostra que uma devolutiva melhora a participação da equipe?",
          options: [
            {
              text: "Não: a palestra trata de ouvir; o efeito de devolutivas não foi testado ali.",
              why: "A ficha separa o que a palestra apresenta do que a pesquisa sustenta.",
              correct: true,
            },
            {
              text: "Sim, a palestra comprova esse efeito.",
              why: "A palestra não apresenta esse teste; o exercício é uma proposta de prática.",
              correct: false,
            },
          ],
        },
      ],
      cards: [
        {
          front: "O que a técnica apresentada sugere fazer ao ouvir?",
          back: "Receber, apreciar, resumir e perguntar.",
        },
        {
          front: "O que um pedido de clareza contém?",
          back: "O que você entendeu, a pergunta e até quando precisa da resposta.",
        },
        {
          front: "O que a devolutiva curta informa?",
          back: "O que foi ouvido, o que está decidido ou pendente e quando haverá nova atualização.",
        },
      ],
      reflection: "Em qual conversa desta semana você pode resumir o que ouviu antes de responder?",
    }),
  },
  {
    id: "TED-043",
    providerId: "margaret_heffernan_forget_the_pecking_order_at_work",
    provider: "TED",
    titleOriginal: "Forget the pecking order at work",
    titlePt: "Esqueça a hierarquia no trabalho",
    speaker: "Margaret Heffernan",
    year: 2015,
    durationSec: null,
    captions: "unverified",
    rights: rights(),
    editorial: editorial(),
    tags: {
      themes: ["confianca", "cooperacao", "comunicacao"],
      lenses: ["Q2", "Q3"],
      dimensions: dims("relacionamentos"),
      profiles: ["colaborador", "lideranca", "rh"],
      competencies: ["ajuda mútua", "reconhecer a entrega conjunta"],
    },
    mapping: {
      perma: "Relacionamentos",
      fib: "Vitalidade Comunitária",
      ods: "ODS 17",
      kind: "editorial_approximation",
    },
    ficha: ficha({
      preQuestion: "Quem ajudou você na última entrega, e o que mudou por causa dessa ajuda?",
      presents: {
        text: "A palestrante conta um experimento com galinhas para argumentar que equipes de talentos individuais em competição rendem menos do que grupos que cooperam, e defende que a confiança e a ajuda mútua entre colegas sustentam a inovação.",
        speakerAttribution: "Margaret Heffernan, 2015",
        verifiedAgainstSource: false,
      },
      research: [EDMONDSON_1999],
      experiment: {
        lideranca: practice({
          competency: "Reconhecer a entrega conjunta e combinar como se pede ajuda",
          scenario: "Duas pessoas disputam o crédito por uma entrega que dependeu das duas.",
          choices: [
            c(
              "Dizer quem foi melhor para estimular a competição.",
              "Reforça a disputa e desestimula o pedido de ajuda no próximo prazo.",
              false,
            ),
            c(
              "Reconhecer a entrega conjunta e combinar como cada pessoa pede e oferece ajuda no próximo prazo.",
              "Torna a cooperação visível e dá um combinado para a próxima entrega.",
              true,
            ),
          ],
          recall: {
            question: "O que combinar depois de reconhecer uma entrega conjunta?",
            answer: "Como cada pessoa pede e oferece ajuda no próximo prazo.",
          },
          review: {
            question: "Uma pessoa não pediu ajuda e atrasou. O que você conversa?",
            answer: "O que impediu o pedido e um combinado simples de como e quando pedir.",
          },
          observe: "Se houve pedidos de ajuda registrados no canal combinado.",
        }),
        colaborador: practice({
          competency: "Pedir e oferecer ajuda de forma específica",
          scenario: "Você está travado em uma parte do trabalho e um colega conhece o assunto.",
          choices: [
            c(
              "Esperar para resolver sozinho e mostrar o resultado pronto.",
              "Atrasa a entrega e deixa o colega sem saber que pode contribuir.",
              false,
            ),
            c(
              "Dizer o que já tentou, o que precisa e até quando, e perguntar se ele pode ajudar.",
              "Um pedido específico é mais fácil de atender.",
              true,
            ),
          ],
          recall: {
            question: "O que um pedido de ajuda específico informa?",
            answer: "O que já foi tentado, do que precisa e até quando.",
          },
          review: {
            question: "Um colega parece sobrecarregado. Como oferecer ajuda?",
            answer: "Ofereça uma parte concreta e combine quando entrega.",
          },
          observe: "Quantas vezes um pedido específico foi atendido no prazo.",
        }),
        rh: practice({
          competency: "Desenhar reconhecimento que valorize a cooperação",
          scenario:
            "A empresa reconhece só resultados individuais e as equipes relatam pouca troca.",
          choices: [
            c(
              "Manter o reconhecimento individual e pedir mais colaboração.",
              "Pede um comportamento que o desenho do reconhecimento não sustenta.",
              false,
            ),
            c(
              "Incluir no reconhecimento a ajuda mútua observada e combinar como será registrada.",
              "Alinha o que se reconhece ao que se pede.",
              true,
            ),
          ],
          recall: {
            question: "O que alinhar entre pedido e reconhecimento?",
            answer: "O comportamento pedido (cooperar) e o que é reconhecido.",
          },
          review: {
            question: "Como saber se a mudança está funcionando?",
            answer:
              "Observe se pedidos de ajuda e entregas conjuntas aparecem nos registros combinados.",
          },
          observe: "Registros de entregas conjuntas, sem ranking de pessoas.",
        }),
      },
      quiz: [
        {
          question: "O que a palestrante usa para sustentar a tese?",
          options: [
            {
              text: "Um experimento com galinhas, apresentado como ilustração.",
              why: "É o exemplo atribuído à palestrante; a ficha não o trata como prova para equipes de trabalho.",
              correct: true,
            },
            {
              text: "Um estudo com equipes de empresas.",
              why: "Não é o que a palestra apresenta; a pesquisa relacionada é outra e está separada na ficha.",
              correct: false,
            },
          ],
        },
      ],
      cards: [
        {
          front: "O que a palestra apresenta sobre equipes?",
          back: "Que cooperação e confiança sustentam o desempenho melhor do que competição entre talentos individuais.",
        },
        {
          front: "O que um pedido de ajuda específico informa?",
          back: "O que foi tentado, do que se precisa e até quando.",
        },
      ],
      reflection: "A quem você pode pedir ajuda de forma específica esta semana?",
    }),
  },
  {
    id: "TED-005",
    providerId: "brene_brown_the_power_of_vulnerability",
    provider: "TED",
    titleOriginal: "The power of vulnerability",
    titlePt: "O poder da vulnerabilidade",
    speaker: "Brené Brown",
    year: 2010,
    durationSec: null,
    captions: "unverified",
    rights: rights(),
    editorial: editorial(),
    tags: {
      themes: ["vulnerabilidade", "confianca", "comunicacao"],
      lenses: ["Q2", "Q3"],
      dimensions: dims("relacionamentos", "significado"),
      profiles: ["colaborador", "lideranca"],
      competencies: ["admitir uma dúvida", "acolher uma dúvida"],
    },
    mapping: {
      perma: "Relacionamentos e Significado",
      fib: "Bem-estar Psicológico e Vitalidade Comunitária",
      ods: "ODS 5 e ODS 10",
      kind: "editorial_approximation",
    },
    ficha: ficha({
      preQuestion: "O que costuma impedir você de dizer em voz alta que não entendeu algo?",
      presents: {
        text: "A palestrante apresenta uma pesquisa qualitativa sobre conexão e pertencimento e argumenta que a disposição de se deixar ver, sem garantias, é parte do que permite conexão.",
        speakerAttribution: "Brené Brown, 2010",
        verifiedAgainstSource: false,
      },
      research: [],
      experiment: {
        colaborador: practice({
          competency: "Admitir uma dúvida sem esperar ter certeza",
          scenario:
            "Na reunião, você não entendeu o que será priorizado e os outros parecem ter entendido.",
          choices: [
            c(
              "Ficar em silêncio e perguntar a um colega depois.",
              "A dúvida pode chegar a quem decide tarde ou não chegar.",
              false,
            ),
            c(
              "Dizer na reunião: não entendi este ponto; pode repetir o que muda para mim?",
              "Admitir a dúvida de forma simples ajuda você e quem pensava o mesmo.",
              true,
            ),
          ],
          recall: {
            question: "Como admitir uma dúvida de forma objetiva?",
            answer: "Dizer o que não entendeu e pedir o que precisa saber.",
          },
          review: {
            question: "Você notou um possível erro no seu próprio trabalho. O que faz?",
            answer: "Avisar cedo, dizendo o que viu e o que propõe conferir.",
          },
          observe: "Se a dúvida foi esclarecida na mesma conversa.",
        }),
        lideranca: practice({
          competency: "Acolher uma dúvida de modo que a próxima apareça",
          scenario: "Alguém admite na reunião que não entendeu a prioridade.",
          choices: [
            c(
              "Dizer que isso já foi explicado e seguir.",
              "Desestimula a próxima pergunta.",
              false,
            ),
            c(
              "Agradecer a pergunta, explicar de novo em outras palavras e conferir se ficou claro.",
              "Mostra que perguntar é bem-vindo e verifica o entendimento.",
              true,
            ),
          ],
          recall: {
            question: "O que fazer ao receber uma dúvida?",
            answer: "Agradecer, explicar de novo e conferir o entendimento.",
          },
          review: {
            question: "Uma pessoa admitiu um erro. Qual a primeira resposta útil?",
            answer: "Agradecer o aviso e perguntar o que ela precisa para corrigir.",
          },
          observe: "Se perguntas passam a aparecer antes de os prazos apertarem.",
        }),
      },
      quiz: [
        {
          question:
            "A ficha mostra um estudo que comprova o efeito de admitir dúvidas no desempenho?",
          options: [
            {
              text: "Não: a palestra apresenta uma pesquisa da palestrante e a ficha não registra estudo adicional.",
              why: "A ficha mostra só a sustentação disponível.",
              correct: true,
            },
            {
              text: "Sim, a palestra comprova.",
              why: "A tese vem do relato da palestrante; o exercício é uma proposta.",
              correct: false,
            },
          ],
        },
      ],
      cards: [
        {
          front: "Como admitir uma dúvida de modo objetivo?",
          back: "Dizer o que não entendeu e o que precisa saber.",
        },
        {
          front: "Como acolher uma dúvida?",
          back: "Agradecer, explicar de novo e conferir o entendimento.",
        },
      ],
      reflection: "Que dúvida você pode dizer em voz alta esta semana?",
    }),
  },
  {
    id: "TED-001",
    providerId: "martin_seligman_the_new_era_of_positive_psychology",
    provider: "TED",
    titleOriginal: "The new era of positive psychology",
    titlePt: "A nova era da psicologia positiva",
    speaker: "Martin Seligman",
    year: 2004,
    durationSec: null,
    captions: "unverified",
    rights: rights(),
    editorial: editorial(),
    tags: {
      themes: ["fundamentos", "proposito", "forcas"],
      lenses: ["Q4"],
      dimensions: dims("significado", "engajamento"),
      profiles: ["colaborador", "lideranca", "rh"],
      competencies: ["usar uma força a serviço de algo maior"],
    },
    mapping: {
      perma: "Significado e Engajamento",
      fib: "Bem-estar Psicológico",
      ods: "ODS 3",
      kind: "editorial_approximation",
    },
    ficha: ficha({
      preQuestion:
        "Entre prazer, envolvimento e propósito, qual deles recebeu menos tempo na sua semana?",
      presents: {
        text: "O palestrante argumenta que a psicologia se concentrou em reparar problemas e deve também estudar forças e virtudes, e distingue três caminhos para uma vida boa: prazer, engajamento e significado.",
        speakerAttribution: "Martin Seligman, 2004",
        verifiedAgainstSource: false,
      },
      research: [],
      experiment: {
        colaborador: practice({
          competency: "Usar uma força a serviço de algo maior",
          scenario:
            "Você tem uma força que usa pouco no trabalho e uma tarefa pequena da equipe pode se beneficiar dela.",
          choices: [
            c(
              "Esperar que alguém peça.",
              "Sem iniciativa, a força segue sem uso e a equipe não sabe que pode contar com ela.",
              false,
            ),
            c(
              "Oferecer à equipe uma aplicação concreta da força, com prazo curto, e observar como foi.",
              "Uma aplicação pequena e observável é um bom experimento.",
              true,
            ),
          ],
          recall: {
            question: "Como transformar uma força em prática?",
            answer: "Escolher uma aplicação concreta, curta e observável.",
          },
          review: {
            question: "Como escolher entre duas tarefas pequenas para usar uma força?",
            answer: "A que serve a algo que importa para a equipe e dá para observar.",
          },
          observe: "Como você e a equipe perceberam o resultado, sem comparar pessoas.",
        }),
        lideranca: practice({
          competency: "Perguntar onde cada pessoa quer usar seus pontos fortes",
          scenario: "Você precisa distribuir uma tarefa nova na equipe.",
          choices: [
            c(
              "Entregar a quem estiver com menos trabalho.",
              "Ignora o que a pessoa faz bem e o que a engaja.",
              false,
            ),
            c(
              "Perguntar quem quer assumir, quais pontos fortes usaria e combinar como acompanhar.",
              "Une o interesse da pessoa à necessidade da equipe.",
              true,
            ),
          ],
          recall: {
            question: "O que perguntar ao distribuir uma tarefa?",
            answer: "Quem quer, que forças usaria e como acompanhar.",
          },
          review: {
            question: "Duas pessoas querem a mesma tarefa. O que faz?",
            answer: "Conversar sobre o que cada uma quer aprender e combinar um revezamento.",
          },
          observe: "Se a tarefa foi concluída e se a pessoa quis repetir a experiência.",
        }),
        rh: practice({
          competency: "Equilibrar prazer, engajamento e significado em uma ação",
          scenario:
            "Uma ação de bem-estar tem muitas atividades prazerosas e pouca conexão com o trabalho.",
          choices: [
            c(
              "Manter só atividades prazerosas porque são bem recebidas.",
              "Aceitação não indica que a ação ajude no engajamento ou no significado.",
              false,
            ),
            c(
              "Acrescentar uma atividade ligada ao que a equipe faz e observar a participação.",
              "Liga a ação ao trabalho e permite observar.",
              true,
            ),
          ],
          recall: {
            question: "Que três caminhos a palestra distingue?",
            answer: "Prazer, engajamento e significado.",
          },
          review: {
            question: "Como saber se a ação é relevante ao trabalho?",
            answer:
              "Perguntar à equipe e observar a participação, sem tratar a opinião como prova de efeito.",
          },
          observe: "Participação e comentários, sem afirmar impacto.",
        }),
      },
      quiz: [
        {
          question: "Quais três caminhos a palestra apresenta?",
          options: [
            {
              text: "Prazer, engajamento e significado.",
              why: "É a distinção apresentada pelo palestrante.",
              correct: true,
            },
            {
              text: "Dinheiro, status e poder.",
              why: "Não é a distinção da palestra.",
              correct: false,
            },
          ],
        },
      ],
      cards: [
        {
          front: "Quais três caminhos a palestra distingue?",
          back: "Prazer, engajamento e significado.",
        },
        {
          front: "Como transformar uma força em prática?",
          back: "Escolher uma aplicação concreta, curta e observável.",
        },
      ],
      reflection: "Qual força você pode usar esta semana em algo que importa para a equipe?",
    }),
  },
  {
    id: "TED-002",
    providerId: "mihaly_csikszentmihalyi_flow_the_secret_to_happiness",
    provider: "TED",
    titleOriginal: "Flow, the secret to happiness",
    titlePt: "Flow, o segredo da felicidade",
    speaker: "Mihaly Csikszentmihalyi",
    year: 2004,
    durationSec: null,
    captions: "unverified",
    rights: rights(),
    editorial: editorial(),
    tags: {
      themes: ["engajamento", "fluxo", "desafio"],
      lenses: ["Q4", "Q1"],
      dimensions: dims("engajamento"),
      profiles: ["colaborador", "lideranca"],
      competencies: ["ajustar desafio e habilidade"],
    },
    mapping: {
      perma: "Engajamento",
      fib: "Uso do Tempo",
      ods: "ODS 8",
      kind: "editorial_approximation",
    },
    ficha: ficha({
      preQuestion:
        "Em que tarefa recente você perdeu a noção do tempo, e o que ela tinha de especial?",
      presents: {
        text: "O palestrante descreve o fluxo como um estado de concentração absoluta e relaciona-o ao equilíbrio entre o nível de desafio de uma tarefa e a habilidade de quem a executa.",
        speakerAttribution: "Mihaly Csikszentmihalyi, 2004",
        verifiedAgainstSource: false,
      },
      research: [],
      experiment: {
        lideranca: practice({
          competency: "Ajustar desafio e habilidade ao distribuir uma tarefa",
          scenario: "Uma pessoa está entediada com a tarefa e outra, ansiosa com a dela.",
          choices: [
            c(
              "Manter as tarefas como estão para não mudar a rotina.",
              "Deixa o descompasso entre desafio e habilidade sem tratamento.",
              false,
            ),
            c(
              "Conversar com cada uma sobre o desafio e a habilidade e ajustar a tarefa ou o apoio.",
              "O ajuste parte da conversa, não de um palpite.",
              true,
            ),
          ],
          recall: {
            question: "O que ajustar quando alguém está entediado ou ansioso?",
            answer: "O nível de desafio da tarefa ou o apoio para a habilidade.",
          },
          review: {
            question: "Uma pessoa nova recebeu uma tarefa difícil. O que combinar?",
            answer: "Etapas menores, apoio e um momento para rever o desafio.",
          },
          observe: "O que a pessoa diz sobre o desafio, sem usar isso para avaliar desempenho.",
        }),
        colaborador: practice({
          competency: "Pedir ajuste de desafio",
          scenario: "Sua tarefa está fácil demais e você perde o interesse.",
          choices: [
            c(
              "Fazer o mínimo e esperar a próxima tarefa.",
              "Não informa o descompasso a ninguém.",
              false,
            ),
            c(
              "Propor à liderança uma parte mais desafiadora e combinar como pedir apoio.",
              "Transforma o descompasso em uma proposta concreta.",
              true,
            ),
          ],
          recall: {
            question: "O que propor quando a tarefa está fácil demais?",
            answer: "Uma parte mais desafiadora e como pedir apoio.",
          },
          review: {
            question: "A tarefa está difícil demais. O que propor?",
            answer: "Dividir em etapas e pedir apoio em uma delas.",
          },
          observe: "Como você se sentiu em relação ao desafio ao fim da semana.",
        }),
      },
      quiz: [
        {
          question: "A palestra relaciona o fluxo a quê?",
          options: [
            {
              text: "Ao equilíbrio entre desafio e habilidade.",
              why: "É a relação apresentada pelo palestrante.",
              correct: true,
            },
            {
              text: "Ao tempo gasto na tarefa, apenas.",
              why: "A palestra trata da relação entre desafio e habilidade.",
              correct: false,
            },
          ],
        },
      ],
      cards: [
        {
          front: "O que a palestra relaciona ao fluxo?",
          back: "O equilíbrio entre desafio e habilidade.",
        },
        {
          front: "O que ajustar quando alguém está entediado ou ansioso?",
          back: "O desafio da tarefa ou o apoio.",
        },
      ],
      reflection: "Que tarefa sua pode ter o desafio ajustado esta semana?",
    }),
  },
  {
    id: "TED-042",
    providerId: "dan_pink_the_puzzle_of_motivation",
    provider: "TED",
    titleOriginal: "The puzzle of motivation",
    titlePt: "O quebra-cabeça da motivação",
    speaker: "Dan Pink",
    year: 2009,
    durationSec: null,
    captions: "unverified",
    rights: rights(),
    editorial: editorial(),
    tags: {
      themes: ["autonomia", "motivacao", "proposito"],
      lenses: ["Q1"],
      dimensions: dims("engajamento", "significado"),
      profiles: ["lideranca", "rh"],
      competencies: ["dar autonomia sobre o como"],
    },
    mapping: {
      perma: "Engajamento e Significado",
      fib: "Uso do Tempo",
      ods: "ODS 8",
      kind: "editorial_approximation",
    },
    ficha: ficha({
      preQuestion: "Em que tarefa você trabalha melhor quando decide como fazer?",
      presents: {
        text: "O palestrante argumenta que recompensas contingentes funcionam em tarefas mecânicas e estreitam o foco em tarefas criativas, e propõe autonomia, maestria e propósito como bases da motivação intrínseca.",
        speakerAttribution: "Dan Pink, 2009",
        verifiedAgainstSource: false,
      },
      research: [],
      experiment: {
        lideranca: practice({
          competency: "Dar autonomia sobre o como, mantendo clareza sobre o quê",
          scenario:
            "Você precisa de uma entrega e costuma dizer exatamente como a equipe deve executar.",
          choices: [
            c(
              "Manter o passo a passo para evitar variação.",
              "Tira a decisão de quem conhece a tarefa e reduz a iniciativa.",
              false,
            ),
            c(
              "Explicar o objetivo e o prazo, deixar a equipe escolher o como e combinar um ponto de revisão.",
              "Mantém a clareza sobre o resultado e abre espaço para decisão.",
              true,
            ),
          ],
          recall: {
            question: "O que deixar claro ao dar autonomia?",
            answer: "O objetivo, o prazo e o ponto de revisão.",
          },
          review: {
            question: "A equipe escolheu um caminho diferente do seu. O que faz?",
            answer: "Conferir se atende ao objetivo e ao prazo e perguntar o que aprendeu.",
          },
          observe: "Se a entrega ocorreu no prazo e se a equipe usou o ponto de revisão.",
        }),
        rh: practice({
          competency: "Revisar um incentivo que estreita o foco em tarefa criativa",
          scenario: "Um bônus por meta rígida está levando a equipe a evitar experimentos.",
          choices: [
            c(
              "Aumentar o bônus para estimular a meta.",
              "Pode estreitar ainda mais o foco.",
              false,
            ),
            c(
              "Conversar com as lideranças sobre o que a meta incentiva e testar uma meta mais flexível em um grupo.",
              "Trata o incentivo como hipótese a observar, sem prometer resultado.",
              true,
            ),
          ],
          recall: {
            question: "Como tratar um incentivo que parece estreitar o foco?",
            answer: "Como hipótese: conversar, testar em um grupo e observar.",
          },
          review: {
            question: "Como saber se a meta flexível ajudou?",
            answer: "Observar o que a equipe relata e as entregas, sem afirmar causa.",
          },
          observe: "Relatos da equipe e entregas, sem comparar pessoas.",
        }),
      },
      quiz: [
        {
          question:
            "Em que tipo de tarefa a palestra diz que recompensas contingentes estreitam o foco?",
          options: [
            {
              text: "Tarefas criativas.",
              why: "É a tese apresentada pelo palestrante.",
              correct: true,
            },
            {
              text: "Tarefas mecânicas.",
              why: "Segundo a palestra, nelas as recompensas funcionam.",
              correct: false,
            },
          ],
        },
      ],
      cards: [
        {
          front: "Quais três bases de motivação a palestra apresenta?",
          back: "Autonomia, maestria e propósito.",
        },
        {
          front: "O que deixar claro ao dar autonomia?",
          back: "O objetivo, o prazo e o ponto de revisão.",
        },
      ],
      reflection: "Onde você pode dar autonomia sobre o como esta semana?",
    }),
  },
];

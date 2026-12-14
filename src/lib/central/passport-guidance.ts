import { perspectiveForRole } from "@/domain/guide/guide-role";
import type { readingPassport } from "@/lib/ivo/reading-passport";

type Evidence = Pick<ReturnType<typeof readingPassport>, "state" | "measuredOn">;

const publishedAdvice = {
  rh: "Escolha um fator publicado e prepare uma pergunta para a equipe sobre o que pode melhorar no trabalho.",
  lideranca:
    "Pergunte à equipe que mudança na rotina ajudaria naquele fator. Evite pedir que alguém revele sua resposta.",
  direcao:
    "Pergunte que apoio a equipe precisa para agir. Evite generalizar o resultado para toda a organização.",
  sst: "Confira os limites do instrumento antes de discutir condições de trabalho. A leitura coletiva não permite diagnóstico individual.",
  plataforma: "Confira a consistência da publicação com o responsável metodológico.",
  colaborador: "Use apenas a devolutiva autorizada para refletir sobre uma mudança na rotina.",
};

type Exercise = {
  hint: string;
  scenario: string;
  correct: 0 | 1;
  options: readonly [readonly [string, string], readonly [string, string]];
};
const lessons = {
  available: {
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
    conclusion:
      "Os fatores publicados descrevem os grupos consultados. Uma média coletiva não descreve cada pessoa.",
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
  protected: {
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
    conclusion: "Há uma restrição de publicação. Ela informa o limite de acesso.",
    limit: "O resultado retido não permite inferir como o grupo se sente.",
    action:
      "Aguarde a devolutiva autorizada. Não tente identificar participantes nem estimar o resultado retido.",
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
  review: {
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
    conclusion: "O passaporte sinalizou uma inconsistência.",
    limit: "Ainda não sabemos se a leitura corresponde à fonte e aos critérios declarados.",
    action:
      "Suspenda a interpretação. Confira as pendências no passaporte com o responsável metodológico.",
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
  collecting: {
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
    conclusion: "A coleta está aberta e ainda não há leitura publicada.",
    limit: "Ainda não sabemos qual será o resultado dos grupos elegíveis.",
    action: "Consulte o calendário do ciclo para saber quando verificar a devolutiva.",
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
  no_data: {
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
    conclusion: "Não há leitura publicada nesta consulta.",
    limit:
      "A ausência de leitura não indica nota zero nem explica por que o resultado está indisponível.",
    action: "Confirme a situação da onda com o responsável pelo ciclo.",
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
} as const satisfies Record<
  Evidence["state"],
  Exercise & {
    conclusion: string;
    limit?: string;
    action?: string;

    transfer: Exercise;
  }
>;

export function passportGuidance({ state, measuredOn }: Evidence, role?: string | null) {
  if (state !== "available") return Object.hasOwn(lessons, state) ? lessons[state] : lessons.review;
  return {
    ...lessons.available,
    action: publishedAdvice[perspectiveForRole(role)],
    limit: measuredOn
      ? "Mesmo com data de aferição, comparar períodos exige verificar população e método."
      : "A data de aferição está pendente. Evite concluir que houve melhora ou piora.",
  };
}

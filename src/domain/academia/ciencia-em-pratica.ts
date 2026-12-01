// Ciência em prática · catálogo editorial do piloto (Academia Viva).
// Dois estudos ligados ao ciclo: Radar de Atenção (Q1) e Plano Se–Então (Q2 → ação).
// Casos FICTÍCIOS e consequências ILUSTRATIVAS. Afirmações científicas limitadas ao que
// as fontes sustentam; ligações com interrupções no trabalho são hipótese pedagógica.
// Metadados das fontes conferidos no Crossref em 30/11/2026 (título, autores, periódico, ano, páginas).

export type StudyRole = "colaborador" | "lideranca" | "rh" | "sst";
export type StudyId = "radar-atencao" | "plano-se-entao";
export type ThemeId = "organizar-foco" | "tirar-prioridade-do-papel";

export interface StudySource {
  id: string;
  citation: string;
  url: string;
  investigated: string;
  observed: string;
  limits: string;
  verified: string;
  /** Resumo lido numa fonte aberta? Se falso, nenhum efeito ou direção é afirmado (limite ao que o título sustenta). */
  abstractChecked: boolean;
}

export interface Choice {
  id: string;
  label: string;
  fits: boolean;
  feedback: string;
}

export interface Scenario {
  id: string;
  label: string;
  changes: string;
  remains: string;
}

export interface CatalogRecord {
  id: StudyId;
  version: string;
  title: string;
  question: string;
  competency: string;
  audience: readonly StudyRole[];
  qStage: "Q1" | "Q2";
  stageLink: string;
  theme: ThemeId;
  sources: readonly StudySource[];
  supportedClaims: readonly string[];
  hypotheses: readonly string[];
  limitations: readonly string[];
  adaptation: string;
  nextPractice: string;
  imageKey: "q1" | "q2";
}

export const ROLE_LABEL: Record<StudyRole, string> = {
  colaborador: "Colaborador",
  lideranca: "Liderança",
  rh: "RH",
  sst: "SST",
};

export const KILLINGSWORTH_2010: StudySource = {
  id: "killingsworth-gilbert-2010",
  citation:
    "Matthew A. Killingsworth e Daniel T. Gilbert, 2010 · Science, 330(6006), 932 · amostragem de experiências por aplicativo",
  url: "https://doi.org/10.1126/science.1192439",
  investigated:
    "Com que frequência as pessoas pensam no que não está acontecendo e como isso se relaciona com o que sentem, usando uma tecnologia de celular que amostra pensamentos, sentimentos e ações ao longo do dia.",
  observed:
    "Pensar no que não estava acontecendo foi quase tão frequente quanto pensar no que estava acontecendo, e isso esteve tipicamente associado a se sentir pior.",
  limits:
    "Os dados vêm de relatos amostrados pelo celular. O estudo não tratou de interrupções no trabalho, desempenho, notificações nem condições organizacionais, e não testou nenhuma das ações deste caso.",
  verified:
    "Metadados conferidos no Crossref e resumo conferido no Europe PMC em 30/11/2026. O texto completo não foi lido.",
  abstractChecked: true,
};

export const GOLLWITZER_SHEERAN_2006: StudySource = {
  id: "gollwitzer-sheeran-2006",
  citation:
    "Peter M. Gollwitzer e Paschal Sheeran, 2006 · Advances in Experimental Social Psychology, 38, 69–119 · meta-análise",
  url: "https://doi.org/10.1016/S0065-2601(06)38002-1",
  investigated:
    "Os efeitos e os processos das intenções de implementação, planos no formato “se a situação X acontecer, então farei Y”, na realização de metas, reunidos numa meta-análise (escopo conforme o título).",
  observed:
    "Resultado ainda não conferido: o resumo não pôde ser lido nesta fase, então a VitalOS não afirma direção nem tamanho de efeito.",
  limits:
    "Trata de metas individuais; não é um estudo de acordos de equipe, de revisões de prioridade no trabalho nem do formato WOOP usado neste exercício. Os detalhes de amostra e contexto dependem da leitura do texto.",
  verified:
    "Metadados conferidos no Crossref em 30/11/2026. Resumo não conferido: Crossref, Europe PMC e OpenAlex não o trazem e a página do editor exige acesso.",
  abstractChecked: false,
};

export const CATALOG: readonly CatalogRecord[] = [
  {
    id: "radar-atencao",
    version: "0.1.0",
    title: "O que está interrompendo o foco da equipe?",
    question: "O que está interrompendo o foco da equipe?",
    competency: "Distinguir uma dificuldade individual de uma condição de organização do trabalho",
    audience: ["colaborador", "lideranca", "rh", "sst"],
    qStage: "Q1",
    stageLink: "/ivo-integral/preparar-q1",
    theme: "organizar-foco",
    sources: [KILLINGSWORTH_2010],
    supportedClaims: [
      "Pensar no que não está acontecendo foi quase tão frequente quanto pensar no que estava e, no estudo, esteve tipicamente associado a se sentir pior.",
    ],
    hypotheses: [
      "Interrupções por vários canais e prioridades sobrepostas podem dificultar o foco da equipe: hipótese a investigar no Q1, não conclusão do estudo.",
    ],
    limitations: [KILLINGSWORTH_2010.limits],
    adaptation:
      "A VitalOS usa o estudo só para abrir a conversa sobre atenção. O caso, os cenários e as consequências são fictícios e ilustrativos; a investigação das condições de trabalho acontece no Q1 com dados agregados.",
    nextPractice: "Revisar um caso diferente, com troca de prioridade durante um turno.",
    imageKey: "q1",
  },
  {
    id: "plano-se-entao",
    version: "0.1.0",
    title: "Como tirar uma prioridade do papel?",
    question: "Como tirar uma prioridade do papel?",
    competency:
      "Transformar uma prioridade coletiva em um acordo observável, com responsável e revisão",
    audience: ["colaborador", "lideranca", "rh", "sst"],
    qStage: "Q2",
    stageLink: "/ivo-integral/acoes",
    theme: "tirar-prioridade-do-papel",
    sources: [GOLLWITZER_SHEERAN_2006],
    supportedClaims: [
      "A fonte é uma meta-análise sobre efeitos e processos de planos se–então na realização de metas; o resultado ainda precisa ser conferido no texto antes de aprovar qualquer afirmação de efeito.",
    ],
    hypotheses: [
      "Um acordo de equipe no formato se–então, com responsável e revisão, pode tornar a decisão sobre urgências mais previsível: hipótese pedagógica inspirada em WOOP, não testada pela fonte.",
    ],
    limitations: [GOLLWITZER_SHEERAN_2006.limits],
    adaptation:
      "A estrutura desejo → resultado → obstáculo → plano é uma adaptação didática inspirada em WOOP. A VitalOS a aplica a acordos de equipe; concluir o exercício não significa que o acordo foi aplicado nem que teve efeito.",
    nextPractice: "Adaptar o plano a um caso em que falta uma pessoa com autoridade para decidir.",
    imageKey: "q2",
  },
];

export const THEMES: readonly { id: ThemeId; label: string; rationale: string }[] = [
  {
    id: "organizar-foco",
    label: "Organizar meu foco",
    rationale: "Este estudo ajuda a distinguir interrupções de conflitos de prioridade.",
  },
  {
    id: "tirar-prioridade-do-papel",
    label: "Tirar uma prioridade do papel",
    rationale: "Este estudo ajuda a transformar um combinado vago em um acordo observável.",
  },
];

// ─── Estudo 1 · Radar de Atenção ────────────────────────────────────────────
export const RADAR = {
  situation:
    "Duas entregas críticas foram marcadas para o mesmo horário. Durante a manhã, a equipe também recebeu pedidos urgentes por três canais diferentes.",
  why: {
    practice:
      "Separar o que é dificuldade de uma pessoa do que é condição de organização do trabalho, antes de escolher uma ação.",
    q1: "No Q1, a investigação começa pelas condições de trabalho. O exercício treina que perguntas fazer antes de concluir.",
    allows:
      "O estudo citado permite discutir atenção e bem-estar. Ele não fala de interrupções no trabalho; essa ligação é hipótese a investigar.",
  },
  predict: {
    prompt:
      "Qual informação ajudaria você a distinguir uma dificuldade individual de um problema na organização do trabalho?",
    choices: [
      {
        id: "padrao-equipe",
        label: "Se outras pessoas da equipe enfrentam o mesmo conflito de horários e canais",
        fits: true,
        feedback:
          "Boa pista: quando o padrão se repete em várias pessoas, a origem provável está na forma como o trabalho chega e é priorizado.",
      },
      {
        id: "quem-prioriza",
        label: "Quem define a prioridade quando duas entregas colidem",
        fits: true,
        feedback:
          "Boa pista: sem uma regra clara de prioridade, a disputa entre entregas tende a voltar, mesmo com esforço individual.",
      },
      {
        id: "esforco-pessoa",
        label: "Se a pessoa está se esforçando o suficiente",
        fits: false,
        feedback:
          "Essa pergunta coloca o problema na pessoa antes de olhar o trabalho. Comece pelo padrão da equipe e por quem decide a prioridade.",
      },
    ] as readonly Choice[],
  },
  scenarios: [
    {
      id: "manter",
      label: "Manter o fluxo atual",
      changes: "Nada muda na forma como os pedidos chegam.",
      remains:
        "As duas entregas continuam no mesmo horário e os pedidos seguem chegando por três canais.",
    },
    {
      id: "silenciar",
      label: "Silenciar notificações",
      changes: "Pode reduzir interrupções naquele canal durante um período.",
      remains:
        "As duas entregas continuam disputando o mesmo horário, e os pedidos urgentes podem ficar sem resposta.",
    },
    {
      id: "prioridade-canal",
      label: "Explicitar a prioridade e combinar um canal de urgências",
      changes: "A equipe sabe qual entrega vem primeiro e onde chegam as urgências.",
      remains:
        "Falta conferir quem pode renegociar prazos e se o combinado se sustenta na prática.",
    },
  ] as readonly Scenario[],
  feedbackExample:
    "Silenciar notificações pode reduzir interrupções naquele canal. As duas entregas continuam disputando o mesmo horário. Antes de escolher uma ação, descubra quem define a prioridade e em que condições a equipe pode renegociá-la.",
  investigateHere:
    "Se o conflito entre entregas e canais se repete, leve ao Q1 a pergunta: como as demandas chegam, quem prioriza e quanto tempo a equipe tem para cada entrega?",
  apply: {
    colaborador: {
      expected:
        "Identifica o conflito entre demandas e sinaliza onde precisa de prioridade ou apoio.",
      choices: [
        {
          id: "sinalizar",
          label: "Avisar a liderança do conflito de horário e perguntar qual entrega vem primeiro",
          fits: true,
          feedback:
            "Cabe a você sinalizar o conflito e pedir a prioridade; quem decide a ordem é quem responde pelas entregas.",
        },
        {
          id: "redistribuir",
          label: "Redistribuir as entregas da equipe por conta própria",
          fits: false,
          feedback:
            "Redistribuir o trabalho da equipe está fora da sua autonomia. Sinalize o conflito e peça a decisão a quem prioriza.",
        },
      ],
    },
    lideranca: {
      expected: "Negocia ordem das entregas, prazos e canal de urgências com a equipe.",
      choices: [
        {
          id: "negociar",
          label:
            "Definir com a equipe a ordem das entregas, o prazo possível e um canal de urgências",
          fits: true,
          feedback:
            "Isso cabe à liderança: decidir a ordem, negociar prazo e combinar onde chegam as urgências.",
        },
        {
          id: "cobrar-foco",
          label: "Pedir que cada pessoa se concentre mais",
          fits: false,
          feedback:
            "Pedir mais foco individual deixa o conflito de horários e canais intacto. Atue na organização das entregas.",
        },
      ],
    },
    rh: {
      expected:
        "Cruza o sinal agregado com escuta e leva uma hipótese de organização do trabalho à investigação conjunta.",
      choices: [
        {
          id: "hipotese",
          label:
            "Cruzar o sinal agregado com a escuta e levar a hipótese de prioridades sobrepostas à investigação do Q1",
          fits: true,
          feedback:
            "Cabe ao RH formular a hipótese com dados agregados e conduzir a investigação conjunta, sem apontar pessoas.",
        },
        {
          id: "treinamento",
          label: "Inscrever a equipe num treinamento de gestão do tempo",
          fits: false,
          feedback:
            "Agir antes de investigar trata como individual algo que pode ser organizacional. Investigue primeiro no Q1.",
        },
      ],
    },
    sst: {
      expected:
        "Examina a relação com tarefas, demandas e condições de trabalho dentro do processo institucional aplicável.",
      choices: [
        {
          id: "examinar",
          label:
            "Examinar tarefas, demandas e condições de trabalho dentro do processo institucional aplicável",
          fits: true,
          feedback:
            "Cabe ao SST examinar a relação com as condições de trabalho, no fluxo institucional, com competência técnica.",
        },
        {
          id: "diagnosticar",
          label: "Concluir que a equipe tem um problema de saúde",
          fits: false,
          feedback:
            "O caso não permite conclusão clínica. Examine as condições de trabalho pelo processo institucional.",
        },
      ],
    },
  } satisfies Record<StudyRole, { expected: string; choices: readonly Choice[] }>,
  transfer: {
    situation:
      "Num turno, a prioridade da equipe mudou três vezes. A cada mudança, parte do trabalho já iniciado foi deixada de lado.",
    observe: {
      prompt: "O que observar primeiro?",
      choices: [
        {
          id: "origem",
          label: "De onde vêm as mudanças de prioridade e com que antecedência são avisadas",
          fits: true,
          feedback:
            "Boa decisão: observar a origem e o aviso das mudanças mostra se o problema está na forma como a prioridade é definida.",
        },
        {
          id: "quem-errou",
          label: "Quem da equipe deixou trabalho incompleto",
          fits: false,
          feedback:
            "Isso individualiza um padrão que nasce na troca de prioridade. Observe a origem das mudanças.",
        },
      ] as readonly Choice[],
    },
    act: {
      prompt: "Quem pode agir sobre isso?",
      choices: [
        {
          id: "quem-prioriza",
          label: "Quem define a prioridade do turno, com a equipe",
          fits: true,
          feedback:
            "Boa decisão: quem define a prioridade pode combinar regras de mudança e aviso.",
        },
        {
          id: "cada-pessoa",
          label: "Cada pessoa, organizando melhor a própria lista",
          fits: false,
          feedback:
            "A lista individual não controla mudanças que chegam de fora. Leve a decisão a quem prioriza.",
        },
      ] as readonly Choice[],
    },
  },
} as const;

// ─── Estudo 2 · Plano Se–Então ───────────────────────────────────────────────
export const SE_ENTAO = {
  situation:
    "Na devolutiva fictícia, a equipe pede mais clareza quando as prioridades mudam. O combinado anterior foi “melhorar a comunicação”, mas a equipe ainda não sabe o que fazer quando dois pedidos urgentes chegam juntos.",
  why: {
    practice:
      "Passar de um combinado vago para um acordo que diz quem faz o quê, em que situação, e quando revisar.",
    q2: "Na passagem do Q2 para a ação, ajuda a escrever ações com responsável e indicador de execução.",
    allows:
      "A fonte é uma meta-análise sobre planos se–então e realização de metas individuais; o resultado ainda será conferido no texto. Aplicar o formato a acordos de equipe é adaptação didática.",
  },
  wishes: [
    {
      id: "urgencias-previsiveis",
      label: "Tornar a decisão sobre urgências previsível para a equipe",
    },
    { id: "retorno-mudancas", label: "Saber o que muda quando uma prioridade é trocada" },
  ],
  obstacles: [
    {
      id: "dois-urgentes",
      label: "Dois pedidos urgentes chegam ao mesmo tempo e ninguém sabe qual vem primeiro",
      control: "equipe" as const,
      feedback:
        "Este obstáculo está ao alcance da equipe: um acordo sobre quem decide e por qual canal pode resolvê-lo.",
    },
    {
      id: "prazo-cliente",
      label: "Os prazos são definidos por outra área, sem consulta à equipe",
      control: "superior" as const,
      feedback:
        "Este obstáculo depende de decisão de outra instância. Escreva um plano que leve o tema a quem decide, em vez de prometer o que a equipe não controla.",
    },
  ],
  examples: {
    colaborador:
      "Se dois pedidos chegarem com o mesmo prazo, vou pedir confirmação de prioridade pelo canal combinado.",
    lideranca:
      "Se surgir uma nova entrega urgente, vou comunicar o que muda no prazo ou na prioridade da tarefa anterior.",
    rh: "Se a devolutiva apontar uma prioridade, vou pactuar com a liderança quem acompanha a ação e quando a equipe receberá retorno.",
    sst: "Se a prioridade envolver uma condição de trabalho reportada, vou encaminhar o acompanhamento pelo fluxo institucional correspondente.",
  } satisfies Record<StudyRole, string>,
  reviewMoments: ["Na próxima reunião da equipe", "Em duas semanas, na revisão de prioridades"],
  reviewSignals: [
    "Conferir se as pessoas conseguiram identificar a tarefa prioritária nos casos de conflito",
    "Contar quantos pedidos urgentes passaram pelo canal combinado",
  ],
  transfer: {
    situation:
      "A equipe combinou que a liderança decide a prioridade quando dois pedidos urgentes colidem. Nesta semana a liderança está fora, e ninguém mais tem autoridade para decidir.",
    choices: [
      {
        id: "substituto",
        label:
          "Se a liderança estiver ausente, então a pessoa designada como substituta decide a prioridade e registra no canal combinado",
        fits: true,
        feedback:
          "Boa adaptação: o plano nomeia quem decide na ausência e onde o registro fica, sem depender de quem não está.",
      },
      {
        id: "esperar",
        label: "Se a liderança estiver ausente, então esperamos ela voltar",
        fits: false,
        feedback: "Esperar deixa os pedidos sem decisão. Combine antes quem decide na ausência.",
      },
      {
        id: "cada-um",
        label: "Se a liderança estiver ausente, então cada pessoa decide sozinha",
        fits: false,
        feedback:
          "Decisões isoladas recriam o conflito. Nomeie uma pessoa com autoridade delegada.",
      },
    ] as readonly Choice[],
    signals: [
      "Pedidos decididos pela pessoa substituta e registrados no canal",
      "Pedidos que ficaram sem decisão durante a ausência",
    ],
  },
} as const;

// ─── Critérios do plano (verificação didática, não avaliação de pessoa) ─────
export interface PlanDraft {
  trigger: string;
  owner: string;
  action: string;
  review: string;
}

const GENERIC = /\b(melhorar|comunicar melhor|ser mais|tentar|mais atenção|se esforçar)\b/i;

export function checkPlan(
  plan: PlanDraft,
  obstacleControl: "equipe" | "superior" | null,
): string[] {
  const issues: string[] = [];
  if (plan.trigger.trim().length < 12)
    issues.push("Descreva a situação observável que dispara o plano (o “se”).");
  if (!plan.owner.trim()) issues.push("Diga quem fará a ação.");
  if (plan.action.trim().length < 12)
    issues.push("Escreva uma ação específica, que alguém consiga ver acontecer.");
  else if (GENERIC.test(plan.action))
    issues.push(
      "A ação ainda está genérica: troque “melhorar” por um passo concreto, como “pedir confirmação pelo canal combinado”.",
    );
  if (!plan.review.trim()) issues.push("Combine quando e como o plano será revisado.");
  if (
    obstacleControl === "superior" &&
    !/(levar|encaminhar|pedir|escalar|apresentar|consultar)/i.test(plan.action)
  )
    issues.push(
      "O obstáculo escolhido depende de outra instância: a ação deve levar o tema a quem decide, em vez de prometer o que a equipe não controla.",
    );
  return issues;
}

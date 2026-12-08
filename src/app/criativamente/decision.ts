export type ThemeId = "voice" | "workload" | "strengths" | "relationships";
export type ProposalKind = "action" | "benefit" | "investigation";
export type BenefitDestination = "team" | "individual" | "community";
export type ScheduleAvailability = "unknown" | "confirmed" | "unavailable";

export const scheduleOptions: Record<ScheduleAvailability, string> = {
  unknown: "Ainda estou verificando",
  confirmed: "Já existe um horário acessível",
  unavailable: "Ainda não existe um horário acessível",
};

export const benefitDestinations: Record<BenefitDestination, string> = {
  team: "Equipe ou organização",
  individual: "Pessoa",
  community: "Comunidade",
};

export const evidence = {
  name: "Amy Edmondson · 1999",
  url: "https://doi.org/10.2307/2666999",
  finding:
    "Em 51 equipes estudadas, a segurança psicológica esteve associada a comportamentos de aprendizagem, como pedir ajuda e conversar sobre erros.",
  limit:
    "O estudo observacional não estima o efeito de uma oficina ou de um novo canal na FIB-T. As propostas são hipóteses para o contexto fictício.",
};

export const themes: Record<ThemeId, { name: string; lens: string; signal: string }> = {
  voice: {
    name: "Escuta e devolutiva",
    lens: "Q2 · FIB-T",
    signal:
      "A equipe fictícia de Atendimento relata que levanta dificuldades e raramente recebe retorno. O relato contextualiza a leitura coletiva demonstrativa de Bem-Estar.",
  },
  workload: {
    name: "Pressão de carga",
    lens: "Q1 · COPSOQ",
    signal:
      "Duas entregas no mesmo horário competem pelos mesmos recursos. Exemplo temático para investigar a organização do trabalho.",
  },
  relationships: {
    name: "Relações no trabalho",
    lens: "Q3 · PERMA+V",
    signal:
      "Dois turnos fictícios têm poucas oportunidades de trocar experiências. Explore o tema de relacionamentos.",
  },
  strengths: {
    name: "Uso das forças",
    lens: "Q4 · VIA-T",
    signal:
      "Uma equipe fictícia deseja ampliar as oportunidades de aplicar suas forças nas atividades reais do trabalho.",
  },
};

export interface Proposal {
  kind: ProposalKind;
  title: string;
  description: string;
  audience: string;
  owner: string;
  timing: string;
  measure: string;
  resources: string;
  caution: string;
}

const voiceOptions: Proposal[] = [
  {
    kind: "action",
    title: "Dar retorno às sugestões da equipe",
    description:
      "Combine um canal, uma função responsável e um prazo para devolver uma resposta. Teste o acordo em um turno e reveja com a equipe se ficou claro onde apresentar uma dificuldade.",
    audience: "Equipe piloto de Atendimento",
    owner: "Liderança do turno, com apoio do RH",
    timing: "Revisar após duas semanas de teste",
    measure:
      "Execução: verificar se os retornos seguiram o prazo combinado. Resultado a observar: em nova conversa, verificar se a equipe sabe quando e como receberá retorno.",
    resources: "Reserve um canal existente e tempo de trabalho para quem ficará responsável.",
    caution:
      "Alinhe proteção contra exposição e retaliação. Registre apenas o acordo e o retorno institucional.",
  },
  {
    kind: "benefit",
    title: "Oficina de escuta e retorno",
    description:
      "Ofereça uma oficina voluntária para ensaiar como acolher uma dificuldade e dar retorno. Use exemplos fictícios e reserve horário acessível aos turnos.",
    audience: "Lideranças da equipe piloto de Atendimento",
    owner: "RH ou Educação Corporativa",
    timing: "Revisar após a primeira turma",
    measure:
      "Execução: confirmar realização e acesso dos turnos. Aprendizagem: simular uma devolutiva em um segundo caso.",
    resources:
      "Uma turma piloto, facilitador e horário acessível. Capacidade e orçamento a confirmar.",
    caution: "Combine com a liderança como as sugestões serão tratadas depois da oficina.",
  },
];

const optionalBenefits: Record<Exclude<BenefitDestination, "team">, Proposal> = {
  individual: {
    kind: "benefit",
    title: "Sessão individual de prática de devolutiva",
    description:
      "Ofereça uma sessão opcional para praticar uma conversa de retorno com um caso fictício e receber orientação sobre a clareza do próximo passo.",
    audience: "Pessoas que escolham praticar uma devolutiva",
    owner: "RH ou Educação Corporativa",
    timing: "Revisar após o primeiro ciclo de horários",
    measure:
      "Verifique acesso aos horários e se a pessoa consegue formular o próximo passo em um novo caso fictício.",
    resources: "Facilitador e janelas de atendimento. Número de vagas e orçamento a confirmar.",
    caution:
      "Ofereça a todas as pessoas elegíveis. Preserve a opção de recusar e a privacidade de cada sessão.",
  },
  community: {
    kind: "benefit",
    title: "Encontro comunitário de escuta e colaboração",
    description:
      "Convide uma organização parceira a cocriar um encontro opcional sobre escuta e devolutiva. Combine a finalidade com o parceiro e use casos fictícios acessíveis ao público.",
    audience: "Comunidade de uma organização parceira a confirmar",
    owner: "Área de responsabilidade social e representante do parceiro",
    timing: "Revisar com o parceiro após o encontro",
    measure:
      "Confirme a realização e pergunte ao parceiro quais acordos de escuta foram úteis e o que ele mudaria.",
    resources:
      "Parceiro, facilitação, local acessível e apoio à participação. Vagas e orçamento a confirmar.",
    caution:
      "Esta proposta tem vínculo editorial. Valide com o parceiro antes de usar recursos ou divulgar compromissos.",
  },
};

export function recommend(
  theme: ThemeId,
  access: "demo" | "protected",
  destination: BenefitDestination = "team",
  schedule?: ScheduleAvailability,
): Proposal[] {
  if (access === "protected") return [];
  if (theme === "voice") {
    const benefit = destination === "team" ? voiceOptions[1] : optionalBenefits[destination];
    if (!schedule || schedule === "confirmed") return [voiceOptions[0], benefit];
    return [
      voiceOptions[0],
      {
        ...benefit,
        title: "Preparar o acesso à atividade",
        description:
          "Antes de divulgar “" +
          benefit.title +
          "”, mapeie janelas de horário com o público e confirme quais permitem participação. Combine uma alternativa para quem não puder participar no horário proposto.",
        timing: "Revisar depois de consultar o público e antes de divulgar a atividade",
        measure:
          "Verifique quais públicos têm uma opção viável. Se a barreira continuar, ajuste o formato antes de convidar.",
      },
    ];
  }
  const investigation: Proposal = {
    kind: "investigation",
    title: "Investigar com a equipe antes de propor uma ação",
    description:
      themes[theme].signal +
      " Ouça a equipe e registre apenas condições de trabalho e hipóteses coletivas.",
    audience: "Equipe piloto fictícia",
    owner: "Liderança e equipe técnica designada",
    timing: "Definir a revisão com a equipe",
    measure: "Liste as condições que foram discutidas e qual delas precisa de evidência adicional.",
    resources: "Reserve tempo de escuta e confirme quem pode investigar a condição.",
    caution:
      "Mantenha a conversa no contexto de trabalho e preserve a privacidade das contribuições.",
  };
  if (theme !== "workload") return [investigation];
  return [
    investigation,
    {
      kind: "action",
      title: "Testar uma nova sequência para as entregas",
      description:
        "Se a equipe confirmar que as entregas disputam os mesmos recursos, combine uma ordem de prioridade e reserve horários distintos. Teste o ajuste em uma janela de trabalho e revise com quem executa as tarefas.",
      audience: "Equipe piloto responsável pelas duas entregas",
      owner: "Liderança da operação, com apoio do SST",
      timing: "Revisar após a primeira janela de teste",
      measure:
        "Execução: verifique se os horários acordados foram respeitados. Observação: pergunte quando a disputa pelos recursos persistiu e se a carga foi deslocada para outra equipe ou turno.",
      resources: "Agenda de entregas e tempo de escuta no horário de trabalho.",
      caution:
        "Confirme a condição com a equipe e valide prioridades, recursos e prazos antes do piloto.",
    },
  ];
}

export const proposalLabels: Record<ProposalKind, string> = {
  action: "Intervenção no trabalho",
  benefit: "Benefício para a Lojinha",
  investigation: "Investigação inicial",
};

export interface DecisionDocument {
  theme: ThemeId;
  proposal: Proposal;
  approvedOn: string;
  schedule?: ScheduleAvailability;
}

export function scheduleNote(schedule: ScheduleAvailability) {
  if (schedule === "confirmed") {
    return "Horário acessível informado no cenário. Antes do convite, confirme capacidade e condições com o público.";
  }
  if (schedule === "unavailable") {
    return "Sem horário acessível. A proposta de benefício começa pela remoção dessa barreira.";
  }
  return "Horário ainda em verificação. A proposta de benefício começa pela confirmação do acesso.";
}

export function decisionSections(document: DecisionDocument) {
  const { theme, proposal } = document;
  const sections = [
    {
      label: "Origem e contexto",
      body: themes[theme].lens + " · Cenário fictício. " + themes[theme].signal,
    },
    { label: "Decisão", body: proposal.description },
    { label: "Público", body: proposal.audience },
    { label: "Responsável", body: proposal.owner },
    { label: "Momento de revisão", body: proposal.timing },
    { label: "Recursos e condições", body: proposal.resources },
    { label: "Cuidado antes de agir", body: proposal.caution },
    { label: "Como acompanhar", body: proposal.measure },
  ];
  if (theme === "voice") {
    sections.push(
      { label: "Estudo para entender o mecanismo", body: evidence.name + ". " + evidence.finding },
      { label: "Limite da evidência", body: evidence.limit },
    );
  } else {
    sections.push({
      label: "Limite da orientação",
      body:
        proposal.kind === "action"
          ? "O piloto é uma hipótese para este cenário fictício. A equipe e o SST devem confirmar a condição de trabalho e acompanhar efeitos em outros turnos."
          : "A atividade orienta uma investigação temática. A relação com uma intervenção específica requer curadoria científica.",
    });
  }
  if (document.schedule)
    sections.push({
      label: "Condição informada na comparação",
      body: scheduleNote(document.schedule),
    });
  return sections;
}

export function communicationBrief({ proposal, theme }: DecisionDocument) {
  return [
    "Briefing demonstrativo · VitalOS · Criativamente",
    "Crie uma apresentação de cinco slides sobre o tema fictício " + themes[theme].name + ".",
    "Público padrão: liderança e RH. Use exemplos genéricos e mantenha ações voluntárias quando aplicável.",
    "1. O que motivou a conversa. 2. Qual hipótese queremos testar. 3. Como a equipe pode contribuir. 4. Quem dá retorno e quando. 5. O que será observado na revisão.",
    "Formato escolhido: " + proposalLabels[proposal.kind] + ".",
    "Direção visual: verde profundo, dourado, alto contraste, títulos curtos, texto selecionável e descrição textual dos gráficos.",
    "Preencha com o gestor os dados autorizados para o público. Informe a fonte de qualquer afirmação e diferencie hipótese, execução e resultado.",
  ].join("\n\n");
}

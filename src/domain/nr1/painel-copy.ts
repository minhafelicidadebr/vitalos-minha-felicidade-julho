// Painel do Ciclo GRO · vocabulário, fases, módulos e jornada (Domínio B).
//
// Fonte ÚNICA dos textos e do mapa de navegação do painel (decisões D0.3 e D1.1 em
// docs/vitalos/nr1/PAINEL_GRO_DECISOES.md). O componente só recebe dados; o motor não conhece
// vocabulário. Educativo: o painel mostra evidência e pendência, nunca afirma conformidade — as
// palavras vedadas (I6) são verificadas por teste.

/** Id de folha da árvore GRO (`arvore-gro-q1.v1`) e códigos de fatia que a fecham. */
export interface PainelLeafRef {
  folha: string;
  fatias: readonly string[];
}

export type PainelPhaseId = 1 | 2 | 3 | 4;

export interface PainelPhase {
  id: PainelPhaseId;
  code: string;
  label: string;
}

export type PainelDestination = { kind: "rota"; to: string } | { kind: "a_fazer"; leaf: PainelLeafRef; why: string };

export interface PainelModule {
  id: string;
  phase: PainelPhaseId;
  label: string;
  hint: string;
  icon: PainelIcon;
  destination: PainelDestination;
  /** Página própria dentro do painel (ex.: catálogo de drivers); sem ela, abre em /nr1/painel/<id>. */
  painelPath?: string;
}

/** Ícones por nome: o domínio não importa componente; a tela resolve o nome. */
export type PainelIcon =
  | "visao"
  | "empresa"
  | "unidades"
  | "ciclos"
  | "trabalho"
  | "ergonomia"
  | "matriz"
  | "criterios"
  | "controles"
  | "plano"
  | "documentos"
  | "governanca"
  | "trilhas"
  | "intersecao"
  | "copiloto";

export const PAINEL_ROUTE = "/nr1/painel";
/** Módulo interno do painel (W1): abre a funcionalidade sem sair do layout. */
export const PAINEL_MODULE_ROUTE = "/nr1/painel/$modulo";

export const PAINEL_PHASES: readonly PainelPhase[] = [
  { id: 1, code: "01", label: "Visão & Diagnóstico" },
  { id: 2, code: "02", label: "Análise Técnica (GRO)" },
  { id: 3, code: "03", label: "Ação & Evidência (PGR)" },
  { id: 4, code: "04", label: "Cultura & Inteligência" },
];

const rota = (to: string): PainelDestination => ({ kind: "rota", to });

/**
 * Módulos do painel que só LEEM a exposição agregada do Q1 (W3). São os únicos que um papel sem
 * acesso ao painel inteiro pode abrir, e só se a política da rota de origem deixar (a CIPA,
 * decisão de 17/12/2026). Nenhum deles grava.
 */
export const PAINEL_LEITURA_AGREGADA: readonly string[] = ["trilhas", "matriz"];

/** Rota cuja política vale para uma sub-rota do painel: a do módulo de leitura agregada, ou a do painel. */
export function painelGuardPath(pathname: string): string {
  const resto = pathname.slice(PAINEL_ROUTE.length + 1).split("/")[0];
  const m = PAINEL_MODULES.find((x) => PAINEL_LEITURA_AGREGADA.includes(x.id) && (x.painelPath ?? `${PAINEL_ROUTE}/${x.id}`) === `${PAINEL_ROUTE}/${resto}`);
  return m && m.destination.kind === "rota" ? m.destination.to : PAINEL_ROUTE;
}

export const PAINEL_MODULES: readonly PainelModule[] = [
  { id: "visao", phase: 1, label: "Visão geral", hint: "Prioridade, indicadores e jornada", icon: "visao", destination: rota(PAINEL_ROUTE) },
  { id: "empresa", phase: 1, label: "Empresa", hint: "Ficha de abertura do GRO", icon: "empresa", destination: rota("/nr1/gro") },
  { id: "unidades", phase: 1, label: "Unidades & GHE", hint: "Grupos expostos e recortes", icon: "unidades", destination: rota("/inventario-q1-rascunho") },
  { id: "ciclos", phase: 1, label: "Ciclos de escuta", hint: "Ondas e calendário", icon: "ciclos", destination: rota("/ondas") },
  {
    id: "aep",
    phase: 2,
    label: "Trabalho real (AEP)",
    hint: "Análise do trabalho como ele é feito",
    icon: "trabalho",
    destination: {
      kind: "a_fazer",
      leaf: { folha: "5.1", fatias: ["G2", "G7"] },
      why: "A avaliação ergonômica preliminar psicossocial ainda não tem tela própria na VitalOS. Até lá, o inventário registra o vínculo com a AEP como campo pendente.",
    },
  },
  {
    id: "aet",
    phase: 2,
    label: "Ergonomia (AET)",
    hint: "Quando a AEP pede aprofundamento",
    icon: "ergonomia",
    destination: {
      kind: "a_fazer",
      leaf: { folha: "5.2", fatias: ["G7"] },
      why: "Os gatilhos de análise ergonômica do trabalho ainda não estão modelados. A AET é conduzida por profissional habilitado; o painel só vai registrar o gatilho e o encaminhamento.",
    },
  },
  { id: "riscos", phase: 2, label: "Matriz de riscos", hint: "Probabilidade × severidade por fator", icon: "matriz", destination: rota("/plano-nr1") },
  { id: "criterios", phase: 2, label: "Critérios de risco", hint: "Documento de critérios versionado", icon: "criterios", destination: rota("/nr1/gro") },
  { id: "controles", phase: 3, label: "Medidas de controle", hint: "Hierarquia: da fonte ao monitoramento", icon: "controles", destination: rota("/plano-nr1") },
  { id: "plano", phase: 3, label: "Plano de ação", hint: "Responsável, prazo e evidência", icon: "plano", destination: rota("/plano-acao") },
  { id: "documentos", phase: 3, label: "Documentos", hint: "Versões, assinaturas e links", icon: "documentos", destination: rota("/nr1/gro") },
  { id: "governanca", phase: 3, label: "Governança & LGPD", hint: "Consentimento e anonimato", icon: "governanca", destination: rota("/privacidade") },
  { id: "trilhas", phase: 4, label: "Trilhas de trabalho saudável", hint: "Drivers e práticas de organização", icon: "trilhas", destination: rota("/drivers"), painelPath: "/nr1/painel/drivers" },
  {
    id: "matriz",
    phase: 4,
    label: "Matriz de intersecção",
    hint: "12 drivers × COPSOQ II × FIB-T",
    icon: "intersecao",
    destination: rota("/matriz"),
  },
  { id: "copiloto", phase: 4, label: "Copiloto", hint: "Apoio com aprovação humana", icon: "copiloto", destination: rota("/copiloto") },
];

export const PAINEL_COPY = {
  brand: "VitalOS · NR-1",
  orgFallback: "Sua organização",
  semSessao: "Sua sessão expirou. Entre de novo para gravar.",
  falhaGravacao: "Não foi possível gravar agora. Nada foi gravado.",
  /** CHRO e C-level (aprovado em 17/12/2026): leem o painel, não registram. */
  leituraExecutiva: "Leitura executiva: você acompanha o ciclo; quem registra, assina e cria ação é o RH ou o SST designado.",
  subtitle: "GRO psicossocial · 12 drivers de trabalho saudável",
  kBadge: "k≥5",
  kBadgeLabel: "Anonimato coletivo: recortes com menos de 5 pessoas ficam protegidos",
  navLabel: "Módulos do Painel do Ciclo GRO",
  drawerTitle: "Jornada GRO",
  drawerButton: (n: number) => `Módulos (${n})`,
  drawerButtonLabel: "Abrir o menu de módulos do painel",
  mobileOverview: "Visão geral",
  trailBack: "Voltar",
  trailPanel: "Painel do Ciclo GRO",
  trailOverview: "Ir para a visão geral",
  pageTitle: "Painel do Ciclo GRO · VitalOS",
  todo: {
    eyebrow: "Módulo a fazer",
    leaf: (folha: string, titulo: string) => `Folha ${folha} da árvore GRO · ${titulo}`,
    fatias: (codes: readonly string[]) => `Fecha com: ${codes.join(", ")}`,
    noValue: "Nenhum número é mostrado aqui enquanto o módulo não existir.",
  },
  hero: {
    eyebrow: "Governança psicossocial · NR-1",
    title: "Cuidar. Decidir. Acompanhar.",
    lead: "A organização do trabalho no centro. Prioridades claras, evidência rastreável e devolutiva para quem trabalha.",
    reference: "Referência",
    roteiro: "Roteiro (7 etapas)",
    ciclos: "Gerenciar ciclos",
  },
  states: {
    loading: "Carregando o painel do ciclo…",
    errorTitle: "Não foi possível montar o painel agora",
    errorBody: "Nada foi alterado. Tente de novo em instantes.",
    retry: "Tentar de novo",
    deniedTitle: "Painel indisponível para esta sessão",
    demoCta: "Ver em modo demonstração",
    signIn: "Entrar com outra conta",
    empty: "Ainda não há registros do GRO neste ciclo. Comece pela ficha de abertura.",
  },
  modulo: {
    loading: "Abrindo o módulo…",
    notFoundTitle: "Este módulo não está disponível para o seu perfil",
    notFoundBody: "O menu ao lado mostra só o que o seu papel pode abrir. Volte à visão geral ou escolha outro módulo.",
  },
  demoStamp: "Demonstração",
  exampleDocsNotice:
    "Nesta fase, o conteúdo dos documentos emitidos é montado da base sintética de exemplo da Onda 1. As contagens refletem os registros reais desta organização; os grupos e sinais dentro dos documentos não são de pessoas reais.",
  demoNotice: "Modo demonstração: dados sintéticos montados pelos mesmos motores e pelo mesmo contrato do caminho real. Nenhuma pessoa real.",
  disclaimer:
    "Painel educativo de gestão do GRO psicossocial. Não substitui o PGR nem a avaliação de profissional habilitado; questionário é rastreio, e risco do inventário exige triangulação e assinatura do responsável técnico.",
} as const;

/** Roteiro instrucional (bloco 2) com a janela "i" de cada passo. */
export const PAINEL_LEARNING_PATH = [
  {
    n: "01",
    title: "Entender",
    body: "Leia o estado do ciclo, a cobertura e os limites de cada sinal coletivo.",
    guide: {
      title: "Seu painel, em três decisões",
      meaning:
        "Comece pela prioridade do dia. Depois leia os indicadores e a jornada. Cada número descreve a operação coletiva do GRO, nunca a saúde de uma pessoa.",
      next: "Confira a ficha de abertura e os grupos expostos antes de interpretar qualquer sinal.",
      limit: "Questionário é rastreio. Um fator só entra como risco do inventário depois de triangulado e assinado pelo responsável técnico.",
    },
  },
  {
    n: "02",
    title: "Decidir",
    body: "Escolha o próximo passo e as medidas que mudam a organização do trabalho.",
    guide: {
      title: "Como priorizar",
      meaning:
        "A prioridade do dia segue uma regra única: primeiro o registro que falta na jornada; depois a exigência ainda aberta no mapa GRO. Medida boa age na fonte (organização do trabalho), não na pessoa.",
      next: "Confirme responsável, prazo e data de revisão de eficácia de cada medida.",
      limit: "Cumprir prazo não basta: a eficácia é verificada no ciclo seguinte, com os trabalhadores.",
    },
  },
  {
    n: "03",
    title: "Acompanhar",
    body: "Registre execução, assinaturas e a devolutiva para quem trabalha.",
    guide: {
      title: "Da execução à evidência",
      meaning: "Documentos versionados, datados e assinados, com link de leitura para trabalhadores, sindicato e inspeção.",
      next: "Verifique a assinatura do responsável técnico e o canal de resposta antes de publicar a transparência.",
      limit: "O registro digital organiza a evidência; a validade técnica depende do profissional habilitado.",
    },
  },
] as const;

/** Atalhos (bloco 3): ids de módulos. */
export const PAINEL_SHORTCUTS = ["ciclos", "plano", "documentos", "copiloto"] as const;

export const PAINEL_KPI_COPY = {
  sectionLabel: "Indicadores do ciclo",
  ciclo: { label: "Ciclo de escuta", hint: "Estado da coleta neste ciclo", module: "ciclos" },
  adesao: { label: "Adesão", hint: "Em faixa até o encerramento", module: "unidades" },
  fatores: { label: "Fatores alto ou crítico", hint: "Inventário assinado pelo RT", module: "riscos" },
  medidas: { label: "Medidas com responsável", hint: "Do plano emitido", module: "plano" },
  documentos: { label: "Documentos assinados", hint: "Versões com assinatura da organização", module: "documentos" },
  estados: {
    coleta_bloqueada: "Coleta real bloqueada até o aceite",
    sem_coleta: "Sem coleta real",
    protegido: "Protegido",
    aguardando_rt: "Aguardando assinatura do RT",
    criterio_desconhecido: "Critério da versão não reconhecido",
    nao_emitido: "Ainda não emitido",
  },
  de: (a: number, b: number) => `${a} de ${b}`,
  coleta: { bloqueada: "Coleta real bloqueada até o aceite", aberta: "Coleta aberta", encerrada: "Coleta encerrada" },
  protegidoHint: "Total retido para não revelar recorte protegido",
  faixa: (min: number, max: number) => `${min}–${max}%`,
} as const;

export const PAINEL_PRIORITY_COPY = {
  eyebrow: "Prioridade do dia",
  help: "Como priorizar?",
  resolver: "Resolver agora",
  ruleNote: "Regra única: o primeiro registro que falta na jornada; depois, a exigência aberta do mapa GRO.",
  leafAction: (folha: string, fatias: readonly string[]) => `Folha ${folha} · fecha com ${fatias.join(", ")}`,
  safeguardsTitle: "Salvaguardas ativas",
  safeguardsFooter: "Documentos do ciclo para a direção e o SST",
  safeguardsCta: "Abrir documentos",
} as const;

export type PainelSafeguardId = "k_anonimato" | "dominios_separados" | "sentinela_sem_numero" | "rt_assina_risco";

export const PAINEL_SAFEGUARD_COPY: Record<PainelSafeguardId, { title: string; body: (k: number) => string }> = {
  k_anonimato: { title: "Anonimato coletivo", body: (k) => `recortes com menos de ${k} pessoas ficam protegidos, sem valor nem cor.` },
  dominios_separados: { title: "Domínios separados", body: () => "dados de risco (NR-1) e de florescimento não se misturam." },
  sentinela_sem_numero: { title: "Evento sentinela", body: () => "sinal grave vira triagem protegida, nunca número no painel." },
  rt_assina_risco: { title: "Responsável técnico", body: () => "fator só conta como risco depois de assinado pelo RT." },
};

/** Jornada em 7 etapas (bloco 8): cada etapa liga um registro da organização a folhas G9. */
export type PainelJourneyRecord =
  | "ficha"
  | "coleta"
  | "aep"
  | "inventario"
  | "plano"
  | "inventario_assinado"
  | "link_trabalhadores";

export interface PainelJourneyStepDef {
  id: string;
  code: string;
  label: string;
  record: PainelJourneyRecord;
  leaves: readonly string[];
  module: string;
  action: string;
}

export const PAINEL_JOURNEY: readonly PainelJourneyStepDef[] = [
  { id: "preparar", code: "ETAPA 01", label: "Preparar e designar", record: "ficha", leaves: ["1.1", "1.2", "1.3"], module: "empresa", action: "Salvar a ficha de abertura do GRO" },
  { id: "comunicar", code: "ETAPA 02", label: "Comunicar e escutar", record: "coleta", leaves: ["2.2", "2.3"], module: "ciclos", action: "Abrir a coleta do ciclo com o comunicado aos trabalhadores" },
  { id: "trabalho_real", code: "ETAPA 03", label: "Conhecer o trabalho real", record: "aep", leaves: ["3.1", "3.2", "5.1"], module: "aep", action: "Registrar a análise do trabalho real (AEP)" },
  { id: "avaliar", code: "ETAPA 04", label: "Avaliar e classificar", record: "inventario", leaves: ["4.1", "4.3", "4.5", "4.6"], module: "documentos", action: "Emitir o inventário de riscos (Fig. 39)" },
  { id: "planejar", code: "ETAPA 05", label: "Planejar controles", record: "plano", leaves: ["6.1", "6.2"], module: "documentos", action: "Emitir o plano de ação com responsáveis" },
  { id: "documentar", code: "ETAPA 06", label: "Documentar e assinar", record: "inventario_assinado", leaves: ["8.1", "8.3"], module: "documentos", action: "Colher as assinaturas da organização e do RT no inventário" },
  { id: "acompanhar", code: "ETAPA 07", label: "Devolver e acompanhar", record: "link_trabalhadores", leaves: ["2.4", "6.4", "8.2"], module: "documentos", action: "Abrir o link de leitura para os trabalhadores" },
];

export const PAINEL_JOURNEY_COPY = {
  title: "Jornada do ciclo GRO (7 etapas)",
  help: "Como ler a jornada",
  registro: { feito: "Registro feito", pendente: "Registro pendente", a_fazer: "Ainda não registrável" },
  cobertura: "Cobertura da plataforma",
  situacao: { diferencial: "Diferencial", ja_fazemos: "Coberta", parcial: "Parcial", lacuna: "Lacuna" },
  guide: {
    title: "Duas leituras em cada etapa",
    meaning:
      "“Registro” diz o que a sua organização já fez neste ciclo. “Cobertura da plataforma” diz o quanto a VitalOS já apoia aquela exigência, segundo o mapa GRO versionado.",
    next: "Ataque primeiro o registro pendente mais à esquerda.",
    limit: "Cobertura não é conformidade: o mapa mostra evidência e lacuna, nunca “conforme”.",
  },
} as const;

/** Blocos que ficam no lugar em "a fazer" (6, 7, 9–12), cada um com a folha que o libera. */
export const PAINEL_PENDING_BLOCKS = [
  { id: "heatmap", n: 10, title: "Mapa de calor e tendência", leaf: { folha: "4.7", fatias: ["G3", "M8"] }, why: "Tendência exige revisão periódica e mais de um ciclo publicado." },
  { id: "alertas", n: 12, title: "Alertas", leaf: { folha: "3.4", fatias: ["G6"] }, why: "Indicadores de apoio (PCMSO, afastamentos) ainda são lacuna; evento sentinela nunca aparece como número." },
] as const;

export const PAINEL_PENDING_COPY = {
  stamp: "A fazer",
  unlocks: (folha: string, fatias: readonly string[]) => `Libera com a folha ${folha} (${fatias.join(", ")})`,
} as const;

/** Palavras vedadas na copy do painel (I6). */
export const PAINEL_FORBIDDEN_WORDS = ["blindagem", "conforme mte", "em conformidade", "garantido", "laudo"] as const;

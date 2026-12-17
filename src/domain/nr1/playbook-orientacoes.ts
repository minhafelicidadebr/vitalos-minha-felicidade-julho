// Drivers canônicos (12, crosswalk NR-1) × temas do Playbook 2.0 (16) — orientações de AÇÃO.
//
// Decisão D0.2 (revisável): a régua de risco são os 12 drivers do crosswalk. Os 16 temas do
// Playbook entram só como ORIENTAÇÃO, sem pontuação. Os ids abaixo são apenas rótulos de
// correspondência; o texto das orientações é próprio da VitalOS (o Playbook não foi lido nem
// copiado nesta tarefa — licença CC BY-NC-ND, GOV-01). Toda orientação mira a organização do
// trabalho (I8), nunca a pessoa exposta.

export interface OrientacaoDriver {
  /** Temas do Playbook 2.0 que correspondem ao driver canônico (vazio = sem equivalente). */
  playbook: readonly string[];
  /** Primeira mudança na organização do trabalho (texto próprio). */
  acao: string;
}

export const PLAYBOOK_ORIENTACOES: Readonly<Record<string, OrientacaoDriver>> = {
  carga: { playbook: ["workload_pressures", "stress", "energy"], acao: "Redimensionar demanda e prazos com a equipe e garantir pausas de recuperação nos picos." },
  autonomia: { playbook: ["autonomy", "flexibility"], acao: "Ampliar a margem de decisão sobre ordem, ritmo e forma de executar as tarefas." },
  clareza: { playbook: [], acao: "Explicitar papéis, prioridades e critérios de entrega; anunciar mudanças com antecedência." },
  lideranca: { playbook: ["management"], acao: "Dar à chefia tempo e rotina para organizar, apoiar e remover obstáculos do trabalho." },
  apoio: { playbook: ["support"], acao: "Criar espaços regulares de cooperação e ajuda mútua dentro do horário de trabalho." },
  confianca: { playbook: ["trust", "employee_voice"], acao: "Abrir canal seguro de escuta com devolutiva do que foi feito a partir dele." },
  justica: { playbook: ["appreciation", "compensation"], acao: "Tornar públicos e coerentes os critérios de reconhecimento e distribuição de esforço." },
  inclusao: { playbook: ["inclusion_belonging"], acao: "Revisar práticas e regras que excluem ou expõem grupos; garantir resposta a violência." },
  proposito: { playbook: ["purpose"], acao: "Ligar cada atividade a quem ela beneficia e retirar tarefas sem sentido." },
  aprendizagem: { playbook: ["learning"], acao: "Reservar tempo de trabalho para aprender e usar novas capacidades." },
  realizacao: { playbook: ["achievement"], acao: "Ajustar metas para que sejam claras, factíveis e celebradas em conjunto." },
  futuro: { playbook: ["job_security"], acao: "Comunicar cedo e com transparência mudanças que afetem a continuidade do trabalho." },
};

/** Jornada do driver prioritário (bloco 11). */
export const DRIVER_JOURNEY = ["Mensurar", "Compreender", "Priorizar", "Transformar", "Comprovar", "Reavaliar"] as const;

export const PAINEL_P3_COPY = {
  /** Rótulos acessíveis dos blocos (região, listas e botão de guia). */
  rotulos: {
    maturidade: "Pulso de maturidade",
    escada: "Escada de maturidade",
    comoLer: "Como ler",
    referencia: "Referência e trilha de auditoria",
    auditoria: "Trilha de auditoria",
    frentes: "Frentes prioritárias × drivers",
    driver: "Driver prioritário",
    jornadaDriver: "Jornada do driver",
  },
  maturidade: {
    title: "Pulso de maturidade · mapa GRO",
    radarLabel: "Percentual de exigências com evidência por ramo do mapa GRO",
    nivel: (n: number) => `Nível ${n} de 5`,
    percentual: (p: number) => `${p}% das exigências com evidência`,
    niveis: ["Inicial", "Estruturando", "Operando", "Integrando", "Sustentando"] as const,
    comece: "Comece por aqui",
    guide: {
      title: "Como ler o pulso de maturidade",
      meaning:
        "Cada eixo é um ramo do mapa GRO (arvore-gro-q1.v1). O valor é a parte das exigências daquele ramo que já tem evidência apoiada pela plataforma. A escada segue a regra escada-gro.v1: abaixo de 20% nível 1; 20% nível 2; 40% nível 3; 60% nível 4; 80% ou mais nível 5.",
      next: "Comece pela exigência indicada: é a folha em lacuna do ramo mais básico.",
      limit: "Mostra evidência disponível, não conformidade. Parcial não conta como evidência.",
    },
  },
  referencia: {
    title: "Referência por ramo",
    meta: "Meta: todas as exigências do ramo com evidência (Guia MTE)",
    benchmarkTitle: "Comparação setorial",
    benchmarkTodo: "A fazer: só entra com base real de outras organizações, anonimizada e com amostra suficiente.",
  },
  auditoria: {
    title: "Trilha de auditoria",
    vazio: "Nenhuma versão emitida neste ciclo.",
    semHash: "sem hash gravado",
    assinaturas: "Assinaturas",
    semAssinatura: "sem assinatura",
  },
  frentes: {
    title: "Do risco à ação · 3 frentes prioritárias",
    sub: "Maiores riscos do inventário assinado pelo responsável técnico, cada um ligado ao driver canônico e a uma mudança na organização do trabalho.",
    driver: "Driver",
    orientacao: "Orientação",
    semPlaybook: "sem tema equivalente no Playbook 2.0",
    playbook: "Temas do Playbook 2.0",
    abrirPlano: "Ver no plano de ação",
    criarAcao: "Criar ação",
    verRascunho: "Ver rascunho de ação",
    acoesRegistradas: (n: number) => `${n} ${n === 1 ? "medida registrada" : "medidas registradas"} para este risco`,
    vazio: "O inventário assinado não tem risco classificado em recorte visível.",
  },
  // W6 · ciclo fechado. Associação no tempo entre a medida registrada e a exposição publicada no
  // ciclo seguinte — nunca causa, e nunca sobre recorte com menos de 5 pessoas.
  eficacia: {
    titulo: "Reavaliação do ciclo seguinte",
    marca: { eficaz: "Eficaz", sem_efeito: "Sem efeito", inconclusiva: "Inconclusiva" },
    delta: (d: number) => (d < 0 ? `a exposição caiu ${-d} pontos` : d > 0 ? `a exposição subiu ${d} pontos` : "a exposição ficou igual"),
    motivo: {
      sem_ciclo_posterior: "ainda não há ciclo publicado depois da medida",
      sem_linha_de_base: "não há ciclo publicado antes da medida para comparar",
      dimensao_protegida: "a dimensão ficou protegida (menos de 5 pessoas) em um dos ciclos",
    },
    nota: "Associação no tempo, não prova de causa: outras mudanças da organização também contam. A leitura técnica é do responsável técnico.",
  },
  driver: {
    title: "Driver prioritário",
    porque: "Por que agora",
    porqueTexto: (dim: string, prioritario: boolean) =>
      `A exposição publicada mais pesada para este driver está em “${dim}”.${prioritario ? " Há par prioritário com exposição elevada." : ""}`,
    proxima: "Próxima etapa",
    proximaTexto: "Priorizar: escolher com a equipe a primeira mudança na organização do trabalho e registrar no plano.",
    aviso: (v: string) => `Recomendação orientativa da matriz de drivers versão ${v}. Não é diagnóstico; a decisão é do RH com o responsável técnico e os trabalhadores.`,
    atual: 2,
  },
  semLastro: {
    nao_emitido: "Inventário ainda não emitido neste ciclo.",
    aguardando_rt: "Aguardando a assinatura do responsável técnico no inventário.",
    criterio_desconhecido: "O critério da versão não é reconhecido; nada foi classificado.",
    sem_exposicao: "Sem exposição publicada nos planos para ordenar os drivers.",
  },
  nivelRisco: { baixo: "Baixo", moderado: "Moderado", alto: "Alto", critico: "Crítico" },
  acao: {
    title: "Rascunho de ação",
    sub: "Pré-preenchido a partir da frente de risco. A hierarquia começa pela fonte: a organização do trabalho.",
    prazo: { imediato: "Ação imediata", teto_meses: (m: number) => `Prazo-teto: ${m} meses`, continuo: "Acompanhamento contínuo" },
    tier: { eliminacao: "Eliminação na fonte", organizacao: "Organização do trabalho", administrativa: "Administrativa", monitoramento: "Monitoramento" },
    responsavel: "Responsável sugerido",
    campos: { fator: "Fator", nivel: "Nível", prazo: "Prazo", medidas: "Medidas na hierarquia de controle" },
    semMedida: "Nenhuma medida de catálogo para este driver; descreva a medida com a equipe.",
    salvar: "Salvar no plano",
    salvando: "Gravando…",
    salvarDemo: "Na demonstração nada é gravado. No ambiente real, o RH ou o SST designado grava estas medidas ligadas à versão do inventário assinada pelo RT.",
    salvarLeitura: "Leitura executiva: você vê o rascunho, mas quem grava é o RH ou o SST designado no ciclo.",
    salvarNota: "Grava as medidas acima ligadas à versão do inventário assinada pelo RT, com o nível, o prazo e a versão da matriz. O banco confere tudo de novo.",
    salvo: (created: number, total: number) =>
      created === 0 ? `Estas medidas já estavam registradas (${total} no total para este risco).` : `${created} ${created === 1 ? "medida gravada" : "medidas gravadas"} (${total} no total para este risco).`,
    fechar: "Fechar",
  },
} as const;

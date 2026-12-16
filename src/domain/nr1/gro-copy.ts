// Vocabulário da tela GRO (RH/SST) e da leitura pública por link. Domínio B: educativo, mostra
// evidência e pendência — nunca afirma conformidade.

export const GRO_KIND_LABEL = {
  inventario: "Inventário de riscos (Fig. 39)",
  plano: "Plano de ação",
  transparencia: "Versão de transparência",
  criterios: "Critérios de classificação",
} as const;

export const GRO_AUDIENCE_LABEL = {
  trabalhadores: "Trabalhadores",
  sindicato: "Sindicato",
  inspecao: "Inspeção do trabalho",
} as const;

export const GRO_SIGN_ROLE_LABEL = {
  organizacao: "Organização",
  rt: "Responsável técnico (SST)",
} as const;

export const GRO_MODE_LABEL = {
  avaliacao: "Avaliação",
  ensaio_educativo: "Ensaio educativo",
} as const;

export const GRO_STRATEGY_LABEL = {
  questionario: "Questionário",
  oficina: "Oficina",
  observacao: "Observação",
  combinada: "Combinada",
} as const;

export const GRO_INSTRUMENT_STATUS_LABEL = {
  validado_com_respaldo: "Validado, com respaldo",
  demonstrativo: "Demonstrativo",
  nenhum: "Nenhum",
} as const;

export const GRO_FOLHA_LABEL = {
  "1.1": "1.1 · Decisão e escopo",
  "1.2": "1.2 · Responsáveis",
  "1.3": "1.3 · Estratégia e porte",
  "1.4": "1.4 · Instrumento",
} as const;

export const GRO_COPY = {
  title: "GRO · registros do inventário psicossocial",
  intro:
    "Ficha de abertura, versões dos documentos, assinaturas e links de leitura. Cada versão emitida fica guardada com data e resumo criptográfico (sha-256); nada é apagado.",
  disclaimer:
    "Conteúdo educativo de apoio ao GRO. Não substitui o PGR nem a avaliação de profissional habilitado, e não atesta conformidade.",
  sealSigned: "Assinado",
  sealDraft: "RASCUNHO",
  linkOnce: "Copie agora: por segurança, este endereço aparece uma única vez. Depois só é possível revogá-lo.",
  publicInvalid: "Este link de leitura não está disponível.",
  publicTitle: "Documentos do GRO · leitura",
  publicIntro:
    "Página de leitura sem login. Mostra a versão vigente de cada documento, o histórico e a situação das assinaturas.",
  pendente: "pendente",
  protegido: "protegido",
  protegidoHint: "Grupo com menos de 5 pessoas: o dado fica protegido para preservar o anonimato.",
} as const;

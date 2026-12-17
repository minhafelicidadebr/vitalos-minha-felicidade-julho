// Textos da tela de rascunho NR-1 · Onda 1 (Domínio B). Nunca concluem representatividade,
// conformidade ou diagnóstico; dizem a origem de cada informação.

import type { PublishedCell, PublishedDisclosure } from "@/engine/nr1/publication-projection";
import { Q1_PROTECTED_COPY_REAL_PROPOSAL as REAL } from "./q1-protected-copy.real-proposal";

export const ONDA1_COPY = {
  title: "Inventário psicossocial · rascunho",
  intro:
    "Cenário sintético para revisar o método antes da coleta real, que segue bloqueada. Material educativo de apoio ao SST: não substitui o PGR nem a avaliação de profissional habilitado.",
  coverageTitle: "Adesão por grupo",
  coverageNote: (refPct: number) =>
    `Adesão = respostas válidas ÷ quadro informado pela empresa. A referência de ${refPct}% é um parâmetro demonstrativo para aviso; não indica se o grupo está representado e nunca bloqueia a leitura.`,
  inventoryTitle: "Inventário (três elementos por linha)",
  inventoryNote:
    "Cada linha mostra de onde vem a informação. Só o que o SST validou é perigo identificado; sinal, hipótese e evidência observada orientam a conferência.",
  factorsTitle: "Quadro de fatores psicossociais",
  factorsSource:
    "Fatores conferidos com a listagem exemplificativa do guia do MTE sobre fatores de riscos psicossociais (2025, p. 7). A lista não esgota os perigos da organização, e o vínculo com as dimensões do questionário é hipótese a validar pelo SST.",
  listeningTitle: "Tarefas de escuta abertas",
  sentinelTitle: "Triagem protegida (itens de comportamentos ofensivos)",
  sentinelSynthetic:
    "Ensaio sintético: qualquer resposta \"sim\" nos itens 20 a 23 aciona a triagem protegida, sem regra de frequência. Nada é contado nem somado; grupo com menos de 5 respostas não diz se houve relato.",
  /** Triagem indisponível por qualquer causa: mesma frase neutra das células. */
  sentinelNotPublished: REAL.cell,
  sentinelRealOff:
    "Na coleta real o recurso segue desligado até aprovação metodológica. Situações de violência ou assédio seguem pelos canais da empresa.",
  criteriaTitle: "Critérios de avaliação",
  criteriaNote: (id: string) =>
    `Classificação calculada pelo contrato ${id} (matriz 4×4, severidade estrutural pelo crosswalk). O documento de critérios é gerado do mesmo contrato.`,
  loading: "Montando o rascunho sintético…",
  denied: "Este rascunho não está disponível para a sua conta.",
  error: "Não foi possível montar o rascunho. Tente novamente.",
  retry: "Tentar novamente",
  empty: "Nenhum grupo declarado ainda. Cadastre os grupos de trabalho na preparação Q1 para começar o rascunho.",
  /** Uma só frase para o ciclo inteiro: nenhum grupo é marcado individualmente (S2). */
  groupReadingRetained:
    "Neste ciclo, a leitura por grupo está retida para proteger o anonimato: nenhum grupo mostra adesão, carga ou triagem própria. Trabalhe com as evidências observadas, o quadro de fatores e a escuta coletiva.",
  /** Mensagem CONSTANTE: aparece sempre, com 0, 1 ou vários recortes suprimidos. */
  anonymityNotice: REAL.anyCutHidden,
  perigoPending: "A descrever pelo SST",
  fontesHypothesis: "Hipótese (crosswalk)",
  fontesEvidence: "Evidência observada na preparação",
  fontesNone: "Sem dados",
} as const;

export function coverageCellText(cell: PublishedCell, scope: "recorte" | "geral" = "recorte"): string {
  switch (cell.state) {
    case "indisponivel":
      return scope === "geral" ? REAL.overall : REAL.cell;
    case "no_headcount":
      return "Quadro não informado — informe o número de pessoas do grupo";
    case "inconsistent":
      return "Aviso: o quadro informado é menor que as respostas — confira o cadastro";
    case "visible":
      return cell.warning === "below_reference"
        ? `${cell.ratePct}% de adesão · aviso: abaixo da referência demonstrativa; reforce o convite e a escuta`
        : `${cell.ratePct}% de adesão`;
  }
}

export function sentinelDisclosureText(d: PublishedDisclosure): string {
  switch (d.state) {
    case "indisponivel":
      return REAL.cell;
    case "triage_required":
      return "Há relato a acolher pela triagem protegida (sem contagem)";
    case "no_triage_signal":
      return "Sem relato para triagem nesta coleta sintética";
  }
}

// ─── Onda 2 · RH, registro de perigos, recusas ───────────────────────────────
export const ONDA2_COPY = {
  cycleTitle: "Ciclo do Q1",
  cycleReference: (cycle: string, date: string) =>
    `Ciclo ${cycle}. Marcos e comunicado são do cenário de demonstração, com data de referência ${date}; a designação do SST e os perigos vêm do registro da organização.`,
  currentStage: "Etapa atual",
  deadlinesTitle: "Prazos",
  pendingTitle: "Pendências",
  noPending: "Nenhuma pendência neste ciclo.",
  hrNever:
    "O RH acompanha o processo. Não vê respostas individuais, contagens por grupo, a triagem protegida, quem relatou nem grupos com menos de 5 respostas.",
  hazardsTitle: "Perigos da organização (fora da lista do guia)",
  hazardsNote:
    "Perigos próprios da organização, revisados pelo SST designado. Só os que ele validar poderão entrar no inventário. Sem autor e sem ranking.",
  hazardsEmpty: "Nenhum perigo proposto neste ciclo.",
  proposeTitle: "Propor um perigo",
  proposeHint: "Descreva a condição de trabalho, não pessoas. Não escreva nomes, e-mails, CPF, telefone ou matrícula.",
  submit: "Enviar proposta",
  sent: "Registro atualizado.",
  sstQueueTitle: "Revisão do SST designado",
  startReview: "Iniciar revisão",
  validate: "Validar",
  reject: "Recusar",
  archive: "Arquivar",
  rationale: "Justificativa (mínimo 10 caracteres)",
  evidence: "Evidência (referência à preparação ou ao registro)",
} as const;

export const STAGE_LABEL = {
  preparacao: "Preparação",
  revisao_tecnica: "Revisão técnica pelo SST",
  coleta: "Coleta",
  inventario: "Inventário",
  plano_acao: "Plano de ação",
  devolutiva: "Devolutiva",
  concluido: "Ciclo concluído",
} as const;

export const MILESTONE_STATUS_LABEL = {
  concluido: "Concluído",
  no_prazo: "No prazo",
  vence_em_breve: "Vence em breve",
  atrasado: "Atrasado",
} as const;

export function pendingText(p: { id: string; count: number | null; stage: string | null }): string {
  switch (p.id) {
    case "designar_sst":
      return "Designar o SST que fará a revisão técnica deste ciclo (pedido à plataforma).";
    case "publicar_comunicado":
      return "Publicar o comunicado do ciclo aos trabalhadores.";
    case "etapa_atrasada":
      return `${STAGE_LABEL[p.stage as keyof typeof STAGE_LABEL] ?? p.stage}: prazo vencido há ${p.count} dia(s).`;
    case "perigos_aguardando_revisao":
      return `${p.count} perigo(s) proposto(s) aguardando o SST designado iniciar a revisão.`;
    case "perigos_em_revisao":
      return `${p.count} perigo(s) em revisão pelo SST designado.`;
    case "coleta_real_bloqueada":
      return "Coleta real do Q1 bloqueada até aceite separado. Este ciclo é de demonstração.";
    default:
      return p.id;
  }
}

export const HAZARD_STATE_LABEL = {
  proposto: "Proposto",
  em_revisao: "Em revisão",
  validado: "Validado pelo SST",
  recusado: "Recusado pelo SST",
  arquivado: "Arquivado",
} as const;

export const HAZARD_ORIGIN_LABEL = {
  observacao_trabalho: "Observação do trabalho",
  escuta_coletiva: "Escuta coletiva",
  documento: "Documento",
  relato_canal: "Relato pelo canal",
} as const;

export const HAZARD_ACTOR_LABEL = {
  rh: "RH",
  lideranca: "Liderança",
  sst_designado: "SST designado",
  sst_nao_designado: "SST",
  trabalhador: "Trabalhador",
  escuta_coletiva: "Escuta coletiva (sem autor)",
} as const;

export const HAZARD_REFUSAL_TEXT: Record<string, string> = {
  role_not_allowed: "O seu papel não pode fazer isso neste registro.",
  not_designated: "Só o SST designado para este ciclo pode fazer isso.",
  origin_not_allowed: "Essa origem não está disponível para o seu papel.",
  duplicate_catalog: "Esse perigo já está na lista do guia do MTE; use o quadro de fatores.",
  duplicate_hazard: "Já existe um perigo ativo com esse nome neste ciclo.",
  personal_data: "Retire nomes, e-mails, CPF, telefone ou matrícula do texto.",
  invalid_content: "Confira os campos: nome de 3 a 120 caracteres, descrição de 10 a 1500 e ao menos um grupo.",
  unknown_group: "Escolha grupos declarados na preparação.",
  unknown_hazard: "Perigo não encontrado neste ciclo.",
  invalid_transition: "Essa mudança de estado não é permitida agora.",
  stale_version: "O registro mudou enquanto você editava. Recarregue e tente de novo.",
  stale: "O registro mudou enquanto você editava. Recarregue e tente de novo.",
  evidence_required: "Para validar, registre a evidência na proposta.",
  rationale_required: "Escreva uma justificativa de 10 a 1500 caracteres.",
  corrupted: "O registro está inconsistente; nada foi gravado.",
  forbidden: "Ação não permitida.",
  backend: "Não foi possível gravar agora. Tente novamente.",
  unavailable: "Não há backend autenticado neste ambiente.",
  unauthenticated: "Entre novamente.",
  module_disabled: "O módulo Q1 não está habilitado.",
};

// ─── Rodada N · pendência protegida do SST designado (só ensaio) ──────────────
export const PENDING_COPY = {
  title: "Pendência protegida do ciclo",
  body: "Verifique a caixa protegida de acolhimento e encaminhe pelo fluxo protegido. Esta pendência aparece em todo ciclo e não indica se houve relato nem em qual grupo.",
  destinationLabel: "Encaminhar para",
  submit: "Encaminhar",
  open: "Aberta",
  forwarded: (dest: string) => `Encaminhada para: ${dest}`,
  sent: "Encaminhamento registrado.",
  realOff: "Ensaio sintético: no uso real este fluxo segue desligado até aceite separado.",
} as const;

export const PENDING_DESTINATION_LABEL: Record<string, string> = {
  canal_acolhimento_empresa: "Canal de acolhimento da empresa",
  servico_saude_trabalho: "Serviço de saúde e segurança do trabalho",
  escuta_coletiva: "Escuta coletiva",
};

export const PENDING_REFUSAL_TEXT: Record<string, string> = {
  role_not_allowed: "Só o SST designado deste ciclo pode encaminhar esta pendência.",
  not_designated: "Só o SST designado deste ciclo pode encaminhar esta pendência.",
  fluxo_real_desativado: "O fluxo real está desligado até aceite separado.",
  already_forwarded: "Esta pendência já foi encaminhada neste ciclo.",
  invalid_destination: "Escolha um destino da lista.",
  backend: "Não foi possível registrar agora. Tente de novo.",
};

import { canPublish, publications } from "./publication";
// Response Templates — a única fonte de texto que o drawer da FlorêncIA pode
// mostrar. Determinístico: mesma entrada sempre produz a mesma saída
// estrutural (sem LLM, sem relógio, sem random, sem I/O). Reutiliza os tipos
// canônicos de context-envelope/cta-resolution/policy-gate — nenhum tipo de
// classificação, bloqueio, contexto ou CTA é duplicado aqui.
//
// Templates ativos (tabela TEMPLATES, um por intent; intent sem entrada na
// tabela bloqueia com unsupported_intent — nunca cai num texto genérico):
// - prepare_conversation (capacidade canônica prepare_safe_conversation,
//   ver docs/ai/florencia/CAPABILITY-MAP.md)
// - suggest_observation (momento Evoluir — claim CLAIM-LDR007-VOICE-002,
//   contexto observar-evoluir)
// - create_team_mission (momento da missão — claim CLAIM-LDR007-VOICE-001,
//   contexto missao-equipe)
// - organize_evidence (prévia ESG — claim CLAIM-EDMONDSON1999-VOICE-003,
//   contexto organizar-esg; o Policy Gate marca requiresHumanReview)
// explain_mechanism NÃO tem template: sua superfície é o Evidence Passport
// estático, não um drawer. Escopo de todos: Empresa × Liderança × Voz Segura.

import type { ResolvedFlorenciaContext, CtaResolution } from "./cta-resolution";
import type { PolicyGateResult } from "./policy-gate";
import type { ProductStatus } from "./context-envelope";

export interface FlorenciaResponseTemplateInput {
  context: ResolvedFlorenciaContext;
  cta: CtaResolution;
  policyGate: PolicyGateResult;
}

export type FlorenciaBlockReason =
  | "unsupported_intent"
  | "route_not_allowed"
  | "segment_not_allowed"
  | "profile_not_allowed"
  | "privacy_scope_not_aggregate"
  | "incomplete_contract"
  | "required_entity_missing"
  | "k_anonymity_not_satisfied"
  | "policy_gate_denied"
  | "claim_not_allowed"
  | "publication_unavailable";

export type FlorenciaTemplateId =
  | "prepare-safe-conversation-v1"
  | "suggest-observation-v1"
  | "create-team-mission-v1"
  | "organize-evidence-v1";

export interface FlorenciaResponseAllowed {
  status: "allowed";
  templateId: FlorenciaTemplateId;
  title: string;
  summary: string;
  guidance: readonly string[];
  limitations: readonly string[];
  nextActionLabel: string;
  usedClaimIds: readonly string[];
  classification: ProductStatus;
  /** Repassado do Policy Gate (caveat presente ou intent sensível como
   * organize_evidence) — a superfície DEVE exibir a nota de revisão humana. */
  requiresHumanReview: boolean;
}

export interface FlorenciaResponseBlocked {
  status: "blocked";
  reasonCode: FlorenciaBlockReason;
  safeMessage: string;
  usedClaimIds: readonly [];
}

export type FlorenciaResponseTemplateResult = FlorenciaResponseAllowed | FlorenciaResponseBlocked;

const REQUIRED_ROUTE = "/voz-segura";
const REQUIRED_SEGMENT = "enterprise";
const REQUIRED_PROFILE = "LEADERSHIP_FACILITATOR";
const REQUIRED_ENTITY_REF = "mechanism:MECH-VOICE-001";
const SAFE_ENTITY_REF_PATTERN = /^(mechanism|study):/;

// Não revela detalhes internos da política nem sugere contorno — mesma
// mensagem para qualquer motivo de bloqueio; o reasonCode carrega o detalhe
// para telemetria/depuração, nunca para a superfície.
const SAFE_BLOCK_MESSAGE = "Esta orientação não está disponível neste contexto.";

function blocked(reasonCode: FlorenciaBlockReason): FlorenciaResponseBlocked {
  return { status: "blocked", reasonCode, safeMessage: SAFE_BLOCK_MESSAGE, usedClaimIds: [] };
}

/**
 * Nunca inventa nem eleva — só repassa a classificação canônica já presente
 * no contexto resolvido (RawContextEnvelope.product_status, definida pelo
 * caller). Qualquer valor fora de REAL/PARCIAL/DEMO cai no fallback seguro
 * DEMO. O template nunca decide sozinho que uma capacidade é REAL.
 */
function resolveResponseClassification(context: ResolvedFlorenciaContext): ProductStatus {
  if (
    context.productStatus === "REAL" ||
    context.productStatus === "PARCIAL" ||
    context.productStatus === "DEMO"
  ) {
    return context.productStatus;
  }
  return "DEMO";
}

/**
 * Defesa em profundidade: nenhum entityRef pode referenciar granularidade
 * individual — só mechanism:/study: são agregados/institucionais por
 * desenho (mesma allowlist de cta-resolution.ts, re-verificada aqui). Este
 * template nunca exibe contagem de grupo — a checagem é sobre a FORMA do
 * contexto recebido, não sobre um número de participantes.
 */
function checkKAnonymitySafe(context: ResolvedFlorenciaContext): boolean {
  return context.entityRefs.every((ref) => SAFE_ENTITY_REF_PATTERN.test(ref));
}

interface TemplateSpec {
  templateId: FlorenciaTemplateId;
  /** Claim que DEVE sobreviver ao Policy Gate para o template renderizar. */
  requiredClaimId: string;
  /**
   * Mecanismo (mechanism-registry.json) que este template operacionaliza —
   * vínculo canônico e explícito, propriedade intrínseca e estável do
   * template (SAFE-VOICE-BRIDGE §5, checkpoint arquitetural da Fatia A:
   * decisão A, ver docs/ai/nascentes-atlas/
   * PLANO_SAFE_VOICE_BRIDGE_5_CONSUMIDOR_2026-07-22.md §18). Mesma
   * natureza de requiredClaimId — string de referência, nunca o registro
   * importado aqui (Engine ≠ Domínio).
   */
  mechanismId: string;
  summary: string;
  guidance: readonly string[];
  limitations: readonly string[];
  nextActionLabel: string;
}

// Todo texto abaixo é processo/procedimento — nunca afirma efeito além do
// safe_claim do claim requerido (usar textualmente ou mais fraco, nunca mais
// forte). Intent sem entrada aqui bloqueia com unsupported_intent.
const TEMPLATES: Record<string, TemplateSpec> = {
  prepare_conversation: {
    templateId: "prepare-safe-conversation-v1",
    requiredClaimId: "CLAIM-EDMONDSON1999-VOICE-002",
    mechanismId: "MECH-VOICE-001",
    summary:
      "Como preparar uma conversa para acolher o relato de um erro, risco ou preocupação, descrevendo fatos observáveis e evitando atribuição antecipada de culpa ou intenção.",
    guidance: [
      "Escolher um momento adequado e um ambiente com privacidade compatível com a conversa.",
      "Descrever o fato observável, sem atribuir intenção, culpa ou traço pessoal.",
      "Fazer uma pergunta aberta e oferecer tempo suficiente para a resposta.",
      "Confirmar o entendimento antes de responder, corrigir ou propor uma ação.",
      "Encerrar com um próximo passo claro, proporcional e acordado quando isso for possível.",
    ],
    limitations: [
      "Não substitui RH, SST, ouvidoria, canal de ética ou suporte especializado quando o caso exigir.",
      "Situações envolvendo assédio, violência, discriminação, risco relevante ou obrigação formal devem seguir os canais e protocolos competentes.",
      "A evidência científica utilizada é correlacional e não garante mudança de comportamento ou resultado organizacional.",
      "O roteiro não pode ser usado para avaliação de desempenho, promoção, punição, disciplina, seleção ou classificação individual.",
      "Este template não realiza diagnóstico clínico, jurídico ou individual.",
      "Nenhuma orientação pode revelar ou tentar inferir quem respondeu a uma pesquisa.",
    ],
    nextActionLabel: "Revisar o roteiro da conversa",
  },
  suggest_observation: {
    templateId: "suggest-observation-v1",
    requiredClaimId: "CLAIM-LDR007-VOICE-002",
    mechanismId: "MECH-VOICE-001",
    summary:
      "O que observar durante o piloto de rodadas: continuidade do ritual e indicadores de processo — sinais de funcionamento, sinais de alerta e o momento de parar.",
    guidance: [
      "Observar a continuidade do ritual (rodadas acontecendo semana após semana), não só a primeira ocorrência.",
      "Acompanhar apenas os indicadores de processo já registrados: rodadas realizadas, participação média, riscos levantados e decisões geradas.",
      "Tratar queda de participação como sinal para revisar o desenho com o time — nunca como falha de uma pessoa.",
      "Comparar o observado com a stop rule registrada no projeto e interrompê-lo quando ela for atingida.",
      "Levar a decisão de continuar, ajustar ou interromper para o registro do ciclo — a decisão é humana, nunca automática.",
    ],
    limitations: [
      "Indicadores de processo não medem saúde nem bem-estar — nenhuma conclusão clínica ou de adoecimento pode ser derivada deles.",
      "O efeito de intervenções de apoio do líder depende de adesão e contexto de implementação — observar adesão é extrapolação prudente do estudo original, não um indicador validado.",
      "Ausência de adesão não prova que a prática não funciona — é sinal de revisão do desenho, não veredito.",
      "Números de grupos pequenos não podem ser usados para identificar quem participou ou deixou de participar.",
      "Os indicadores nunca alimentam avaliação de desempenho, promoção, punição ou remuneração.",
      "Este template não realiza diagnóstico clínico, jurídico ou individual.",
    ],
    nextActionLabel: "Rever os indicadores desta seção",
  },
  create_team_mission: {
    templateId: "create-team-mission-v1",
    requiredClaimId: "CLAIM-LDR007-VOICE-001",
    mechanismId: "MECH-VOICE-001",
    summary:
      "Como transformar a missão dos cinco minutos num compromisso de equipe: co-desenho, adesão voluntária e critério de feita combinado antes — sem promessa de resultado.",
    guidance: [
      "Apresentar a missão ao time como experimento com prazo definido, não como nova obrigação permanente.",
      "Co-desenhar o formato com o time (quando acontece, como funciona, o que se anota) antes da primeira rodada.",
      "Garantir participação voluntária — ninguém precisa se expor para a rodada contar como feita.",
      "Combinar o critério de feita observável antes de começar, não depois.",
      "Marcar desde o início o ponto de avaliação honesta com o time: continuar, ajustar ou interromper é decisão conjunta.",
    ],
    limitations: [
      "Treinar ou engajar o líder não garante bem-estar da equipe — o efeito observado na evidência depende de adesão e contexto de implementação.",
      "A intervenção estudada mediu desfechos de sono/bem-estar em contexto distinto — o mecanismo de apoio do supervisor é análogo, não idêntico ao desta missão.",
      "A missão não pode virar instrumento de cobrança individual nem alimentar avaliação de desempenho, promoção ou remuneração.",
      "Não substitui RH, SST, ouvidoria ou canais formais quando o caso exigir.",
      "Este template não realiza diagnóstico clínico, jurídico ou individual.",
    ],
    nextActionLabel: "Rever a missão com o time",
  },
  organize_evidence: {
    templateId: "organize-evidence-v1",
    requiredClaimId: "CLAIM-EDMONDSON1999-VOICE-003",
    mechanismId: "MECH-VOICE-001",
    summary:
      "Como organizar o que a prévia ESG pode e não pode afirmar: o que a evidência fundamenta, o que só a execução real demonstra e quais limitações declarar.",
    guidance: [
      "Separar três camadas ao montar o relato: evidência científica (mecanismo), execução registrada (ActionLog) e interpretação — nunca misturá-las numa afirmação só.",
      "Usar a evidência de base apenas para fundamentar o mecanismo, nunca como prova de impacto do piloto atual.",
      "Relatar mudança observada com indicadores de processo, deixando explícito o que não foi medido.",
      "Declarar as limitações junto do resultado, no mesmo documento — não em anexo separado.",
      "Submeter o relato a uma pessoa responsável pela revisão antes de qualquer uso externo (relatório, ESG, comunicação).",
    ],
    limitations: [
      "Este piloto não prova redução de adoecimento nem aumento de produtividade — nenhum claim de impacto é autorizado.",
      "A evidência de base é correlacional e de amostra específica (equipes de manufatura) — fundamenta o mecanismo, não o resultado do piloto atual.",
      "Indicadores de processo não são indicadores de saúde; a linguagem autorizada é mudança observada, nunca impacto garantido.",
      "Esta organização de evidências exige revisão humana antes de uso real — a prévia é demonstrativa.",
      "Não substitui auditoria, parecer jurídico ou avaliação profissional de riscos.",
    ],
    nextActionLabel: "Rever a prévia de rastreabilidade",
  },
};

// Deep-freeze — TEMPLATES é a definição canônica (inclui o vínculo
// mechanismId); nenhum caller pode mutar spec em runtime. Mesma disciplina
// de imutabilidade dos demais registries/projeções desta onda.
function deepFreezeTemplates(
  templates: Record<string, TemplateSpec>,
): Record<string, TemplateSpec> {
  for (const spec of Object.values(templates)) {
    Object.freeze(spec.guidance);
    Object.freeze(spec.limitations);
    Object.freeze(spec);
  }
  return Object.freeze(templates);
}
deepFreezeTemplates(TEMPLATES);

/** As duas âncoras canônicas de um template — vínculo explícito e testável
 * (SAFE-VOICE-BRIDGE §5, decisão A do checkpoint da Fatia A). `null` quando
 * o templateId não corresponde a nenhum template ativo (fail-closed para
 * quem consome esta função, ex.: orientation-rationale-engine). */
export function getTemplateAnchors(
  templateId: string,
): { mechanismId: string; requiredClaimId: string } | null {
  const spec = Object.values(TEMPLATES).find((t) => t.templateId === templateId);
  if (!spec) return null;
  return { mechanismId: spec.mechanismId, requiredClaimId: spec.requiredClaimId };
}

/**
 * Ordem dos guards é a ordem de checagem — cada um cobre exatamente um dos
 * cenários de bloqueio mapeados no contrato. Guards de rota/segmento/perfil/
 * privacidade/k-anon são comuns a todos os templates; claim requerido e
 * textos vêm da entrada do intent na tabela.
 */
export function buildResponseTemplate(
  input: FlorenciaResponseTemplateInput,
): FlorenciaResponseTemplateResult {
  const { context, cta, policyGate } = input;

  const spec = TEMPLATES[context.intent];
  if (!spec || cta.intent !== context.intent) {
    return blocked("unsupported_intent");
  }
  if (context.route !== REQUIRED_ROUTE) return blocked("route_not_allowed");
  if (context.segment !== REQUIRED_SEGMENT) return blocked("segment_not_allowed");
  if (context.profile !== REQUIRED_PROFILE) return blocked("profile_not_allowed");
  if (context.privacyScope !== "aggregate_only") return blocked("privacy_scope_not_aggregate");
  if (cta.requestedClaimIds.length === 0 || context.suggestedQuestions.length === 0) {
    return blocked("incomplete_contract");
  }
  if (!context.entityRefs.includes(REQUIRED_ENTITY_REF)) return blocked("required_entity_missing");
  if (!checkKAnonymitySafe(context)) return blocked("k_anonymity_not_satisfied");
  if (!policyGate.allowed) return blocked("policy_gate_denied");

  const usedClaimIds = cta.requestedClaimIds.filter((id) =>
    policyGate.allowedClaimIds.includes(id),
  );
  if (!usedClaimIds.includes(spec.requiredClaimId)) return blocked("claim_not_allowed");
  if (
    !canPublish(
      publications[spec.templateId],
      policyGate.allowedSkillIds,
      context.candidateSkillIds,
    )
  ) {
    return blocked("publication_unavailable");
  }

  return {
    status: "allowed",
    templateId: spec.templateId,
    title: cta.label,
    summary: spec.summary,
    guidance: spec.guidance,
    limitations: spec.limitations,
    nextActionLabel: spec.nextActionLabel,
    usedClaimIds,
    classification: resolveResponseClassification(context),
    requiresHumanReview: policyGate.requiresHumanReview,
  };
}

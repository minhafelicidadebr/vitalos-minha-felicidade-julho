// Policy engine de promoção (VQ1.9) — puro, fail-closed.
//
// Responde a UMA pergunta: dado um serviço e um contexto, o que pode ser dito
// e qual CTA pode aparecer? Toda superfície comercial deve perguntar aqui em
// vez de decidir sozinha — foi a ausência disso que permitiu, na H2.1, copy
// prometendo o que o produto não entrega.
//
// Fail-closed por construção: serviço desconhecido, status desconhecido ou
// qualquer dúvida => tudo bloqueado, com motivo nomeado.

import { findService } from "./service-registry";
import {
  BLOCKED_CTAS,
  PROMOTIONAL_CTAS,
  type ServiceCta,
  type ServiceDisclaimer,
  type ServiceEntry,
  type ServiceStatus,
} from "./service-types";

export interface PromotionContext {
  /** "production" | "staging" | "demo" | "local" */
  environment: string;
  route?: string;
  audience?: string;
  /** P0 de produção remediado e verificado? Default: false (fail-closed). */
  productionRemediated?: boolean;
  /** Piloto formalmente autorizado pelo founder? Default: false. */
  pilotAuthorized?: boolean;
  /** Há profissional habilitado revisando as saídas? Default: false. */
  professionalReviewAvailable?: boolean;
  /** Validação (psicométrica/metodológica) disponível? Default: false. */
  validationAvailable?: boolean;
}

export interface PromotionDecision {
  serviceId: string;
  canPromote: boolean;
  canRequestDemo: boolean;
  canStartPilot: boolean;
  canActivateOrganization: boolean;
  allowedClaimIds: readonly string[];
  allowedCtas: readonly ServiceCta[];
  requiredDisclaimers: readonly ServiceDisclaimer[];
  blockingReasons: readonly string[];
  /** Status real, para a UI rotular honestamente. */
  status: ServiceStatus | "UNKNOWN";
  /** true => a tela mistura mock e dado real; exige marcação de demonstração. */
  requiresDemoLabel: boolean;
}

/** Decisão totalmente fechada — usada para serviço desconhecido. */
function denyAll(serviceId: string, reason: string): PromotionDecision {
  return {
    serviceId,
    canPromote: false,
    canRequestDemo: false,
    canStartPilot: false,
    canActivateOrganization: false,
    allowedClaimIds: [],
    allowedCtas: [],
    requiredDisclaimers: [],
    blockingReasons: [reason],
    status: "UNKNOWN",
    requiresDemoLabel: true,
  };
}

/** Status que sustentam promoção institucional (falar do serviço publicamente). */
const PROMOTABLE_STATUS: readonly ServiceStatus[] = [
  "OPERATIONAL_LOCAL_PROVEN",
  "STAGING_PROVEN",
  "DEMO_PROVEN",
  "IMPLEMENTED_NOT_PROVEN",
];

/** Status que exigem rótulo de demonstração na interface. */
const DEMO_LABEL_STATUS: readonly ServiceStatus[] = [
  "DEMO_PROVEN",
  "IMPLEMENTED_NOT_PROVEN",
  "PREPARED",
  "DOCUMENTED_ONLY",
];

export function resolveServicePromotionPolicy(
  serviceId: string,
  context: PromotionContext,
): PromotionDecision {
  const service: ServiceEntry | undefined = findService(serviceId);

  // Regra 1 — serviço desconhecido é bloqueado.
  if (!service) {
    return denyAll(serviceId, `serviço não registrado: "${serviceId}".`);
  }

  const reasons: string[] = [];

  // Regra 2 — status fora do conjunto promovível bloqueia promoção.
  const statusPermitePromocao = PROMOTABLE_STATUS.includes(service.status);
  if (!statusPermitePromocao) {
    reasons.push(`status "${service.status}" não permite promoção institucional.`);
  }

  // Regra 3 — dependência de produção + produção não remediada => sem ativação.
  const producaoOk = context.productionRemediated === true;
  if (service.requires_production && !producaoOk) {
    reasons.push("depende de produção, que não está remediada.");
  }

  // Regra 4 — P0 pendente => sem piloto.
  const p0Ok = !service.requires_p0_remediation || producaoOk;
  if (service.requires_p0_remediation && !producaoOk) {
    reasons.push("depende de remediação de P0 ainda pendente em produção.");
  }

  // Regra 5 — revisão profissional exigida sem disponibilidade => disclaimer
  // obrigatório (não bloqueia promoção institucional, mas é inegociável).
  if (service.requires_professional_review && context.professionalReviewAvailable !== true) {
    reasons.push("exige revisão de profissional habilitado (disclaimer obrigatório).");
  }

  // Regra 6 — validação exigida e ausente.
  if (service.requires_validation && context.validationAvailable !== true) {
    reasons.push("exige validação ainda inexistente.");
  }

  // Regra 7 — CTAs: interseção entre o declarado e o permitido nesta fase.
  // Qualquer CTA bloqueado é removido, mesmo que o registry o liste por engano.
  const ctasPermitidos = service.allowed_ctas.filter(
    (c) => PROMOTIONAL_CTAS.includes(c) && !BLOCKED_CTAS.includes(c),
  );

  // Regra 8 — piloto só com autorização explícita E P0 resolvido.
  const canStartPilot = context.pilotAuthorized === true && p0Ok && producaoOk;
  if (!canStartPilot && service.requires_production) {
    reasons.push("piloto não autorizado nesta fase.");
  }

  // Regra 9 — ativação de organização exige produção remediada.
  const canActivateOrganization = producaoOk && p0Ok && context.pilotAuthorized === true;

  // Regra 10 — promoção institucional segue possível quando o status permite,
  // mesmo com produção bloqueada: falar do serviço não é ativá-lo.
  const canPromote = statusPermitePromocao;
  const canRequestDemo = canPromote && ctasPermitidos.includes("solicitar_demonstracao");

  const requiresDemoLabel =
    DEMO_LABEL_STATUS.includes(service.status) || service.hybrid_mock_and_real === true;

  const disclaimers: ServiceDisclaimer[] = [...service.required_disclaimers];
  if (requiresDemoLabel && !disclaimers.includes("dados_de_demonstracao")) {
    disclaimers.push("dados_de_demonstracao");
  }

  return {
    serviceId,
    canPromote,
    canRequestDemo,
    canStartPilot,
    canActivateOrganization,
    allowedClaimIds: service.allowed_claim_ids,
    allowedCtas: canPromote ? ctasPermitidos : [],
    requiredDisclaimers: disclaimers,
    blockingReasons: reasons,
    status: service.status,
    requiresDemoLabel,
  };
}

/** Conveniência para a UI: um CTA específico pode aparecer? */
export function isCtaAllowed(
  serviceId: string,
  cta: ServiceCta,
  context: PromotionContext,
): boolean {
  if (BLOCKED_CTAS.includes(cta)) return false;
  return resolveServicePromotionPolicy(serviceId, context).allowedCtas.includes(cta);
}

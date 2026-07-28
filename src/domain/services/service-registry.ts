// Loader do Service Registry (VQ1.9) — fail-closed, readonly, deep-frozen.
// Espelha a doutrina do commercial-claims-registry.ts: validação estrutural em
// RUNTIME, não só em teste. Dado malformado nunca chega ao policy engine.
//
// Invariantes verificados na carga (qualquer violação joga o módulo fora):
//  - service_id único e não vazio;
//  - status e categoria dentro das enumerações canônicas;
//  - ai_mode EXTERNAL_LLM é REJEITADO no estado atual do produto (não existe
//    chamada real de LLM — declarar isso seria claim falso, e este registry é
//    justamente quem impede claim falso);
//  - token_usage_state coerente com ai_mode;
//  - CTA bloqueado não pode estar em allowed_ctas;
//  - claim proibido não pode aparecer entre os allowed_claim_ids.

import registryJson from "./service-registry.json";
import {
  BLOCKED_CTAS,
  FORBIDDEN_CLAIM_PHRASES,
  type ServiceAiMode,
  type ServiceCategory,
  type ServiceCta,
  type ServiceEntry,
  type ServiceRegistryFile,
  type ServiceStatus,
  type ServiceTokenUsageState,
} from "./service-types";

const VALID_STATUS: readonly ServiceStatus[] = [
  "OPERATIONAL_LOCAL_PROVEN",
  "STAGING_PROVEN",
  "DEMO_PROVEN",
  "IMPLEMENTED_NOT_PROVEN",
  "PREPARED",
  "PILOT_BLOCKED",
  "PRODUCTION_BLOCKED",
  "DOCUMENTED_ONLY",
  "ABSENT",
];

const VALID_CATEGORY: readonly ServiceCategory[] = [
  "listening",
  "prevention",
  "voice_learning",
  "governance",
  "management_intelligence",
  "platform",
];

const VALID_AI_MODE: readonly ServiceAiMode[] = ["NONE", "DETERMINISTIC", "EXTERNAL_LLM"];

const VALID_TOKEN_STATE: readonly ServiceTokenUsageState[] = [
  "AI_TOKEN_USAGE_NOT_APPLICABLE_CURRENT_STATE",
  "AI_TOKEN_USAGE_NOT_INSTRUMENTED",
  "AI_TOKEN_USAGE_PARTIAL",
  "AI_TOKEN_USAGE_PROVEN",
];

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === "object") {
    for (const key of Object.keys(value as Record<string, unknown>)) {
      deepFreeze((value as Record<string, unknown>)[key]);
    }
    Object.freeze(value);
  }
  return value;
}

function fail(serviceId: string, message: string): never {
  throw new Error(`[service-registry] ${serviceId}: ${message}`);
}

/** Valida um registry cru e devolve o mesmo objeto, sem side effects. */
export function validateServiceRegistry(raw: unknown): ServiceRegistryFile {
  const registry = raw as ServiceRegistryFile;

  if (!registry || !Array.isArray(registry.services)) {
    throw new Error("[service-registry] arquivo inválido: `services` ausente ou não é lista.");
  }
  if (registry.services.length === 0) {
    throw new Error("[service-registry] registry vazio — fail-closed exige ao menos um serviço.");
  }

  const seen = new Set<string>();
  for (const s of registry.services) {
    const id = s.service_id;
    if (!id || id.trim().length === 0) {
      throw new Error("[service-registry] serviço sem service_id.");
    }
    if (seen.has(id)) fail(id, "service_id duplicado.");
    seen.add(id);

    if (!VALID_STATUS.includes(s.status)) fail(id, `status inválido: "${s.status}".`);
    if (!VALID_CATEGORY.includes(s.category)) fail(id, `category inválida: "${s.category}".`);
    if (!VALID_AI_MODE.includes(s.ai_mode)) fail(id, `ai_mode inválido: "${s.ai_mode}".`);
    if (!VALID_TOKEN_STATE.includes(s.token_usage_state)) {
      fail(id, `token_usage_state inválido: "${s.token_usage_state}".`);
    }

    // Invariante central desta onda: o produto NÃO tem LLM. Declarar
    // EXTERNAL_LLM sem integração real seria exatamente o claim que este
    // registry existe para impedir.
    if (s.ai_mode === "EXTERNAL_LLM") {
      fail(
        id,
        "ai_mode EXTERNAL_LLM não é permitido no estado atual — não existe chamada real a provedor de IA no produto. " +
          "Reclassifique para DETERMINISTIC ou NONE, ou traga a integração real junto com o ledger de uso.",
      );
    }

    // Sem IA => não há token a medir. Dizer "não instrumentado" sugeriria uma
    // lacuna de telemetria que não existe; o correto é "não aplicável".
    if (s.ai_mode !== "EXTERNAL_LLM" && s.token_usage_state !== "AI_TOKEN_USAGE_NOT_APPLICABLE_CURRENT_STATE") {
      fail(
        id,
        `ai_mode "${s.ai_mode}" exige token_usage_state AI_TOKEN_USAGE_NOT_APPLICABLE_CURRENT_STATE ` +
          `(recebido "${s.token_usage_state}") — sem LLM não há token de modelo a medir.`,
      );
    }

    // CTA bloqueado nunca pode estar entre os permitidos.
    const ctaConflito = s.allowed_ctas.filter((c: ServiceCta) => BLOCKED_CTAS.includes(c));
    if (ctaConflito.length > 0) {
      fail(id, `CTA bloqueado listado como permitido: ${ctaConflito.join(", ")}.`);
    }

    // Claim proibido não pode ser referenciado como permitido.
    for (const claimId of s.allowed_claim_ids) {
      const lower = claimId.toLowerCase();
      const proibido = FORBIDDEN_CLAIM_PHRASES.find((p) => lower.includes(p));
      if (proibido) fail(id, `allowed_claim_ids contém expressão proibida: "${proibido}".`);
    }

    if (!s.commercial_name || s.commercial_name.trim().length === 0) {
      fail(id, "commercial_name vazio.");
    }
    if (s.evidence_refs.length === 0 && s.status !== "ABSENT" && s.status !== "DOCUMENTED_ONLY") {
      fail(id, `status "${s.status}" exige ao menos uma evidence_ref.`);
    }
  }

  return registry;
}

const REGISTRY: ServiceRegistryFile = deepFreeze(
  validateServiceRegistry(structuredClone(registryJson)),
);

/** O registry congelado — única porta de leitura. */
export function getServiceRegistry(): ServiceRegistryFile {
  return REGISTRY;
}

export function findService(serviceId: string): ServiceEntry | undefined {
  return REGISTRY.services.find((s) => s.service_id === serviceId);
}

export function listServiceIds(): readonly string[] {
  return REGISTRY.services.map((s) => s.service_id);
}

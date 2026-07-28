// Registry canônico de eventos de valor (VQ1.9) — fail-closed, readonly.
//
// ESCOPO DESTA ONDA: catálogo apenas. Nenhuma tabela remota, nenhuma escrita,
// nenhuma migration. O objetivo é ter a definição estável ANTES de persistir —
// a lição de `ops_events` é que instrumentar sem contrato produz 12 eventos
// operacionais que ninguém consegue transformar em métrica de valor.
//
// Invariantes: id único; service_id existente no Service Registry; chave de
// idempotência natural obrigatória; conteúdo sensível proibido por padrão;
// evento agregado precisa declarar política de k-anonimato.

import registryJson from "./value-event-registry.json";
import { findService } from "../services/service-registry";

export type ValueEventUserPolicy = "never" | "allowed_admin_only" | "allowed_with_consent";

export type ValueEventAggregation = "none" | "count_only" | "k_anonymity_min_5";

export type ValueEventImplementationStatus = "IMPLEMENTED" | "PARTIAL" | "ABSENT";

export interface ValueEventEntry {
  value_event_id: string;
  service_id: string;
  name: string;
  description: string;
  trigger: string;
  evidence_type: string;
  natural_idempotency_key: string;
  organization_required: boolean;
  user_id_policy: ValueEventUserPolicy;
  sensitive_content_allowed: boolean;
  aggregation_policy: ValueEventAggregation;
  current_implementation_status: ValueEventImplementationStatus;
  /** Evento de ops_events que hoje mais se aproxima — null quando não há. */
  existing_ops_event_mapping: string | null;
  future_persistence_required: boolean;
}

export interface ValueEventRegistryFile {
  schema_version: string;
  generated_for: string;
  events: readonly ValueEventEntry[];
}

const VALID_USER_POLICY: readonly ValueEventUserPolicy[] = [
  "never",
  "allowed_admin_only",
  "allowed_with_consent",
];

const VALID_AGGREGATION: readonly ValueEventAggregation[] = [
  "none",
  "count_only",
  "k_anonymity_min_5",
];

const VALID_IMPL: readonly ValueEventImplementationStatus[] = ["IMPLEMENTED", "PARTIAL", "ABSENT"];

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === "object") {
    for (const key of Object.keys(value as Record<string, unknown>)) {
      deepFreeze((value as Record<string, unknown>)[key]);
    }
    Object.freeze(value);
  }
  return value;
}

function fail(id: string, message: string): never {
  throw new Error(`[value-event-registry] ${id}: ${message}`);
}

export function validateValueEventRegistry(raw: unknown): ValueEventRegistryFile {
  const registry = raw as ValueEventRegistryFile;

  if (!registry || !Array.isArray(registry.events)) {
    throw new Error("[value-event-registry] arquivo inválido: `events` ausente.");
  }
  if (registry.events.length === 0) {
    throw new Error("[value-event-registry] registry vazio — fail-closed exige ao menos um evento.");
  }

  const seen = new Set<string>();
  for (const e of registry.events) {
    const id = e.value_event_id;
    if (!id || id.trim().length === 0) {
      throw new Error("[value-event-registry] evento sem value_event_id.");
    }
    if (seen.has(id)) fail(id, "value_event_id duplicado.");
    seen.add(id);

    // service_id precisa existir no catálogo de serviços — evita evento órfão.
    if (!findService(e.service_id)) {
      fail(id, `service_id inexistente no Service Registry: "${e.service_id}".`);
    }

    if (!e.natural_idempotency_key || e.natural_idempotency_key.trim().length === 0) {
      fail(id, "natural_idempotency_key obrigatória — sem ela não há como detectar duplicata.");
    }

    if (!VALID_USER_POLICY.includes(e.user_id_policy)) {
      fail(id, `user_id_policy inválida: "${e.user_id_policy}".`);
    }
    if (!VALID_AGGREGATION.includes(e.aggregation_policy)) {
      fail(id, `aggregation_policy inválida: "${e.aggregation_policy}".`);
    }
    if (!VALID_IMPL.includes(e.current_implementation_status)) {
      fail(id, `current_implementation_status inválido: "${e.current_implementation_status}".`);
    }

    // Invariante de privacidade: o ledger de valor NUNCA carrega conteúdo.
    // Resposta individual de pesquisa psicossocial jamais entra aqui.
    if (e.sensitive_content_allowed !== false) {
      fail(
        id,
        "sensitive_content_allowed deve ser false — o ledger de valor registra que algo aconteceu, nunca o conteúdo.",
      );
    }

    if (e.organization_required !== true) {
      fail(id, "organization_required deve ser true — todo evento de valor pertence a uma organização.");
    }
  }

  return registry;
}

const REGISTRY: ValueEventRegistryFile = deepFreeze(
  validateValueEventRegistry(structuredClone(registryJson)),
);

export function getValueEventRegistry(): ValueEventRegistryFile {
  return REGISTRY;
}

export function findValueEvent(id: string): ValueEventEntry | undefined {
  return REGISTRY.events.find((e) => e.value_event_id === id);
}

/** Fail-closed: evento desconhecido é recusado explicitamente. */
export function assertKnownValueEvent(id: string): ValueEventEntry {
  const found = findValueEvent(id);
  if (!found) {
    throw new Error(`[value-event-registry] evento de valor desconhecido: "${id}".`);
  }
  return found;
}

/** Matriz de lacunas: o que já existe em ops_events e o que falta instrumentar. */
export function valueEventInstrumentationGaps(): readonly ValueEventEntry[] {
  return REGISTRY.events.filter((e) => e.current_implementation_status !== "IMPLEMENTED");
}

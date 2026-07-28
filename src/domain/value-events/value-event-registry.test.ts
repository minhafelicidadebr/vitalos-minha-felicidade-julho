// Integridade do Value Event Registry (VQ1.9).
//
// O invariante mais importante aqui é de privacidade: o ledger de valor
// registra QUE algo aconteceu, nunca O QUE foi dito. Resposta individual de
// pesquisa psicossocial jamais pode entrar — e o loader recusa por construção.

import { describe, expect, test } from "bun:test";
import {
  getValueEventRegistry,
  findValueEvent,
  assertKnownValueEvent,
  validateValueEventRegistry,
  valueEventInstrumentationGaps,
} from "./value-event-registry";
import { findService } from "../services/service-registry";

const registry = getValueEventRegistry();

describe("value event registry — integridade estrutural", () => {
  test("carrega os eventos canônicos", () => {
    expect(registry.events.length).toBeGreaterThanOrEqual(12);
  });

  test("value_event_id é único", () => {
    const ids = registry.events.map((e) => e.value_event_id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("todo evento aponta para um service_id que existe no Service Registry", () => {
    const orfaos = registry.events
      .filter((e) => !findService(e.service_id))
      .map((e) => `${e.value_event_id} -> ${e.service_id}`);
    expect(orfaos).toEqual([]);
  });

  test("todo evento define chave natural de idempotência", () => {
    const semChave = registry.events
      .filter((e) => !e.natural_idempotency_key.trim())
      .map((e) => e.value_event_id);
    expect(semChave).toEqual([]);
  });

  test("os 12 eventos canônicos da VQ1.8 estão registrados", () => {
    const esperados = [
      "organization_onboarded",
      "assessment_started",
      "assessment_completed",
      "aggregated_result_available",
      "psychosocial_risk_prioritized",
      "action_plan_created",
      "action_owner_assigned",
      "action_completed",
      "safe_conversation_prepared",
      "evidence_reviewed",
      "report_generated",
      "first_value_reached",
    ];
    const faltando = esperados.filter((id) => !findValueEvent(id));
    expect(faltando).toEqual([]);
  });
});

describe("value event registry — invariantes de privacidade", () => {
  test("NENHUM evento permite conteúdo sensível", () => {
    const permissivos = registry.events
      .filter((e) => e.sensitive_content_allowed !== false)
      .map((e) => e.value_event_id);
    expect(permissivos).toEqual([]);
  });

  test("o loader REJEITA evento que permita conteúdo sensível", () => {
    const fixture = {
      schema_version: "1.0.0",
      generated_for: "teste",
      events: [{ ...registry.events[0]!, value_event_id: "teste_sensivel", sensitive_content_allowed: true }],
    };
    expect(() => validateValueEventRegistry(fixture)).toThrow(/nunca o conteúdo/);
  });

  test("todo evento exige organização — nenhum evento órfão de tenant", () => {
    const semOrg = registry.events
      .filter((e) => e.organization_required !== true)
      .map((e) => e.value_event_id);
    expect(semOrg).toEqual([]);
  });

  test("eventos de escuta agregada nunca vinculam user_id", () => {
    for (const id of ["assessment_started", "aggregated_result_available", "first_value_reached"]) {
      expect(findValueEvent(id)?.user_id_policy).toBe("never");
    }
  });

  test("eventos com agregação de grupo declaram k-anonimato", () => {
    const agregados = registry.events.filter((e) => e.aggregation_policy === "k_anonymity_min_5");
    expect(agregados.length).toBeGreaterThan(0);
    for (const e of agregados) {
      expect(e.user_id_policy).toBe("never");
    }
  });

  test("o loader REJEITA evento sem organização", () => {
    const fixture = {
      schema_version: "1.0.0",
      generated_for: "teste",
      events: [{ ...registry.events[0]!, value_event_id: "teste_sem_org", organization_required: false }],
    };
    expect(() => validateValueEventRegistry(fixture)).toThrow(/organization_required/);
  });
});

describe("value event registry — fail-closed", () => {
  test("evento desconhecido é recusado explicitamente", () => {
    expect(() => assertKnownValueEvent("evento_inventado")).toThrow(/desconhecido/);
  });

  test("evento conhecido é aceito", () => {
    expect(assertKnownValueEvent("assessment_completed").service_id).toBe("svc.listening.wave");
  });

  test("o loader REJEITA service_id inexistente", () => {
    const fixture = {
      schema_version: "1.0.0",
      generated_for: "teste",
      events: [{ ...registry.events[0]!, value_event_id: "teste_orfao", service_id: "svc.nao.existe" }],
    };
    expect(() => validateValueEventRegistry(fixture)).toThrow(/service_id inexistente/);
  });
});

describe("value event registry — mapeamento com ops_events (Fase 7)", () => {
  test("os 2 eventos já implementados mapeiam para ops_events reais", () => {
    expect(findValueEvent("assessment_completed")?.existing_ops_event_mapping).toBe("wave_closed");
    expect(findValueEvent("aggregated_result_available")?.existing_ops_event_mapping).toBe(
      "capsule_published",
    );
  });

  test("a matriz de lacunas expõe o que ainda falta instrumentar", () => {
    const gaps = valueEventInstrumentationGaps();
    // Honestidade: a maioria dos eventos de valor ainda NÃO existe.
    expect(gaps.length).toBeGreaterThan(5);
    expect(gaps.every((e) => e.current_implementation_status !== "IMPLEMENTED")).toBe(true);
  });

  test("eventos ainda ausentes declaram que exigirão persistência futura", () => {
    const ausentes = registry.events.filter((e) => e.current_implementation_status === "ABSENT");
    expect(ausentes.every((e) => e.future_persistence_required === true)).toBe(true);
  });
});

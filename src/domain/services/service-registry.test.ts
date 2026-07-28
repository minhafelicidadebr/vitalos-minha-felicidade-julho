// Integridade do Service Registry (VQ1.9) + policy engine de promoção.
//
// O teste mais importante deste arquivo é o de LLM: se alguém marcar um
// serviço como EXTERNAL_LLM sem que exista integração real, o build quebra.
// É a tradução em código do achado central da VQ1.8 — o produto não tem IA
// generativa, e nenhuma superfície pode afirmar que tem.

import { describe, expect, test } from "bun:test";
import {
  getServiceRegistry,
  findService,
  listServiceIds,
  validateServiceRegistry,
} from "./service-registry";
import {
  resolveServicePromotionPolicy,
  isCtaAllowed,
  type PromotionContext,
} from "./service-promotion-policy";
import { BLOCKED_CTAS, PROMOTIONAL_CTAS } from "./service-types";
import { getCommercialClaimsRegistry } from "../commercial-claims/commercial-claims-registry";

const registry = getServiceRegistry();

/** Contexto padrão desta fase: produção bloqueada, piloto não autorizado. */
const CONTEXTO_ATUAL: PromotionContext = {
  environment: "demo",
  productionRemediated: false,
  pilotAuthorized: false,
  professionalReviewAvailable: false,
  validationAvailable: false,
};

describe("service registry — integridade estrutural", () => {
  test("carrega e tem serviços registrados", () => {
    expect(registry.services.length).toBeGreaterThanOrEqual(18);
  });

  test("service_id é único", () => {
    const ids = listServiceIds();
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("todo serviço tem nome comercial e descrição", () => {
    const vazios = registry.services
      .filter((s) => !s.commercial_name.trim() || !s.description.trim())
      .map((s) => s.service_id);
    expect(vazios).toEqual([]);
  });

  test("todo serviço não-ABSENT tem ao menos uma evidência", () => {
    const semEvidencia = registry.services
      .filter((s) => s.status !== "ABSENT" && s.status !== "DOCUMENTED_ONLY")
      .filter((s) => s.evidence_refs.length === 0)
      .map((s) => s.service_id);
    expect(semEvidencia).toEqual([]);
  });
});

describe("service registry — invariante de IA (achado central da VQ1.8)", () => {
  test("NENHUM serviço declara EXTERNAL_LLM — o produto não tem LLM real", () => {
    const comLlm = registry.services
      .filter((s) => s.ai_mode === "EXTERNAL_LLM")
      .map((s) => s.service_id);
    expect(comLlm).toEqual([]);
  });

  test("o loader REJEITA um serviço marcado como EXTERNAL_LLM", () => {
    const fixture = {
      schema_version: "1.0.0",
      generated_for: "teste",
      services: [
        {
          ...registry.services[0]!,
          service_id: "svc.teste.llm",
          ai_mode: "EXTERNAL_LLM",
        },
      ],
    };
    expect(() => validateServiceRegistry(fixture)).toThrow(/EXTERNAL_LLM não é permitido/);
  });

  test("serviço sem LLM usa token_usage_state NOT_APPLICABLE, nunca NOT_INSTRUMENTED", () => {
    const errados = registry.services
      .filter((s) => s.token_usage_state !== "AI_TOKEN_USAGE_NOT_APPLICABLE_CURRENT_STATE")
      .map((s) => s.service_id);
    expect(errados).toEqual([]);
  });

  test("o loader REJEITA token_usage_state incoerente com ai_mode", () => {
    const fixture = {
      schema_version: "1.0.0",
      generated_for: "teste",
      services: [
        {
          ...registry.services[0]!,
          service_id: "svc.teste.token",
          ai_mode: "DETERMINISTIC",
          token_usage_state: "AI_TOKEN_USAGE_NOT_INSTRUMENTED",
        },
      ],
    };
    expect(() => validateServiceRegistry(fixture)).toThrow(/sem LLM não há token/);
  });

  test("Copiloto e FlorêncIA são DETERMINISTIC, não NONE nem EXTERNAL_LLM", () => {
    expect(findService("svc.copilot.sector")?.ai_mode).toBe("DETERMINISTIC");
    expect(findService("svc.florencia.voice")?.ai_mode).toBe("DETERMINISTIC");
  });

  test("serviços determinísticos proíbem explicitamente claim de IA generativa", () => {
    for (const id of ["svc.copilot.sector", "svc.florencia.voice"]) {
      const s = findService(id)!;
      const proibicoes = s.forbidden_claims.join(" ").toLowerCase();
      expect(proibicoes).toContain("ia generativa");
    }
  });
});

describe("service registry — claims referenciados existem e estão aprovados", () => {
  const claims = getCommercialClaimsRegistry();
  const aprovados = new Set(
    claims.claims.filter((c) => c.status === "approved").map((c) => c.claim_id),
  );

  test("todo allowed_claim_id existe no Commercial Claims Registry e está approved", () => {
    const orfaos: string[] = [];
    for (const s of registry.services) {
      for (const id of s.allowed_claim_ids) {
        if (!aprovados.has(id)) orfaos.push(`${s.service_id} -> ${id}`);
      }
    }
    expect(orfaos).toEqual([]);
  });
});

describe("service registry — CTAs governados", () => {
  test("nenhum serviço lista CTA bloqueado como permitido", () => {
    const conflitos: string[] = [];
    for (const s of registry.services) {
      for (const c of s.allowed_ctas) {
        if (BLOCKED_CTAS.includes(c)) conflitos.push(`${s.service_id} -> ${c}`);
      }
    }
    expect(conflitos).toEqual([]);
  });

  test("todo CTA permitido pertence ao conjunto promocional desta fase", () => {
    const fora: string[] = [];
    for (const s of registry.services) {
      for (const c of s.allowed_ctas) {
        if (!PROMOTIONAL_CTAS.includes(c)) fora.push(`${s.service_id} -> ${c}`);
      }
    }
    expect(fora).toEqual([]);
  });
});

describe("policy engine — fail-closed", () => {
  test("serviço desconhecido bloqueia tudo", () => {
    const d = resolveServicePromotionPolicy("svc.nao.existe", CONTEXTO_ATUAL);
    expect(d.canPromote).toBe(false);
    expect(d.canRequestDemo).toBe(false);
    expect(d.canStartPilot).toBe(false);
    expect(d.canActivateOrganization).toBe(false);
    expect(d.allowedCtas).toEqual([]);
    expect(d.status).toBe("UNKNOWN");
    expect(d.blockingReasons[0]).toMatch(/não registrado/);
  });

  test("nenhum serviço permite ativação de organização no contexto atual", () => {
    const ativaveis = registry.services
      .map((s) => resolveServicePromotionPolicy(s.service_id, CONTEXTO_ATUAL))
      .filter((d) => d.canActivateOrganization)
      .map((d) => d.serviceId);
    expect(ativaveis).toEqual([]);
  });

  test("nenhum serviço permite iniciar piloto no contexto atual", () => {
    const pilotaveis = registry.services
      .map((s) => resolveServicePromotionPolicy(s.service_id, CONTEXTO_ATUAL))
      .filter((d) => d.canStartPilot)
      .map((d) => d.serviceId);
    expect(pilotaveis).toEqual([]);
  });

  test("CTA 'comecar_agora' é recusado para TODOS os serviços", () => {
    for (const s of registry.services) {
      expect(isCtaAllowed(s.service_id, "comecar_agora", CONTEXTO_ATUAL)).toBe(false);
    }
  });

  test("CTA 'ativar_organizacao' é recusado para TODOS os serviços", () => {
    for (const s of registry.services) {
      expect(isCtaAllowed(s.service_id, "ativar_organizacao", CONTEXTO_ATUAL)).toBe(false);
    }
  });

  test("P0 pendente bloqueia piloto mesmo com pilotAuthorized=true", () => {
    const d = resolveServicePromotionPolicy("svc.onboarding.org", {
      ...CONTEXTO_ATUAL,
      pilotAuthorized: true,
      productionRemediated: false,
    });
    expect(d.canStartPilot).toBe(false);
    expect(d.blockingReasons.join(" ")).toMatch(/P0/);
  });

  test("serviço DEMO_PROVEN permite solicitar demonstração", () => {
    const d = resolveServicePromotionPolicy("svc.copilot.sector", CONTEXTO_ATUAL);
    expect(d.canPromote).toBe(true);
    expect(d.canRequestDemo).toBe(true);
    expect(d.canActivateOrganization).toBe(false);
  });

  test("serviço que exige revisão profissional carrega o disclaimer", () => {
    const d = resolveServicePromotionPolicy("svc.nr1.plan", CONTEXTO_ATUAL);
    expect(d.requiredDisclaimers).toContain("nao_substitui_profissional_habilitado");
    expect(d.blockingReasons.join(" ")).toMatch(/profissional habilitado/);
  });

  test("serviço híbrido (mock + real) exige rótulo de demonstração", () => {
    const d = resolveServicePromotionPolicy("svc.copilot.sector", CONTEXTO_ATUAL);
    expect(d.requiresDemoLabel).toBe(true);
    expect(d.requiredDisclaimers).toContain("dados_de_demonstracao");
  });

  test("serviço PILOT_BLOCKED não é promovível institucionalmente", () => {
    const d = resolveServicePromotionPolicy("svc.onboarding.org", CONTEXTO_ATUAL);
    expect(d.canPromote).toBe(false);
    expect(d.allowedCtas).toEqual([]);
  });

  test("k-anon: leitura coletiva carrega disclaimer de limiar mínimo", () => {
    const d = resolveServicePromotionPolicy("svc.listening.aggregate", CONTEXTO_ATUAL);
    expect(d.requiredDisclaimers).toContain("agregacao_com_limiar_minimo_de_grupo");
    expect(d.requiredDisclaimers).toContain("sem_garantia_absoluta_de_anonimato");
  });
});

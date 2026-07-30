// Fail-closed na EXPERIÊNCIA (VQ1.9B, Fase 4).
//
// Os testes do policy engine provam a regra; estes provam que a interface
// obedece à regra. São coisas diferentes: um policy engine correto com uma UI
// que ignora seu resultado continua exibindo CTA proibido.

import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import {
  ServiceStatusBadge,
  ServiceDisclaimers,
  GovernedServiceCtas,
  DemoModeNotice,
  ServicePromotionBoundary,
  safeResolvePolicy,
  CURRENT_PROMOTION_CONTEXT,
} from "./ServicePromotionBoundary";

describe("fail-closed — serviço desconhecido", () => {
  test("service_id desconhecido não renderiza nenhum CTA", () => {
    render(<GovernedServiceCtas serviceId="svc.nao.existe" />);
    expect(screen.queryByTestId("service-ctas-svc.nao.existe")).toBeNull();
  });

  test("service_id desconhecido não renderiza disclaimers", () => {
    render(<ServiceDisclaimers serviceId="svc.nao.existe" />);
    expect(screen.queryByTestId("service-disclaimers-svc.nao.existe")).toBeNull();
  });

  test("service_id desconhecido bloqueia a fronteira de promoção", () => {
    render(
      <ServicePromotionBoundary serviceId="svc.nao.existe">
        <p>bloco comercial</p>
      </ServicePromotionBoundary>,
    );
    expect(screen.queryByText("bloco comercial")).toBeNull();
  });

  test("service_id desconhecido exibe status 'Não disponível', nunca vazio", () => {
    render(<ServiceStatusBadge serviceId="svc.nao.existe" />);
    expect(screen.getByTestId("service-status-svc.nao.existe").textContent).toBe("Não disponível");
  });

  test("safeResolvePolicy nunca libera promoção por fallback otimista", () => {
    const d = safeResolvePolicy("svc.nao.existe");
    expect(d.canPromote).toBe(false);
    expect(d.canActivateOrganization).toBe(false);
    expect(d.allowedCtas).toEqual([]);
  });
});

describe("CTAs governados em runtime", () => {
  test("nenhum serviço renderiza CTA 'Começar agora'", () => {
    for (const id of ["svc.copilot.sector", "svc.florencia.voice", "svc.listening.wave"]) {
      const { unmount } = render(<GovernedServiceCtas serviceId={id} />);
      expect(screen.queryByTestId("service-cta-comecar_agora")).toBeNull();
      unmount();
    }
  });

  test("nenhum serviço renderiza CTA 'Ativar organização'", () => {
    for (const id of ["svc.onboarding.org", "svc.listening.wave"]) {
      const { unmount } = render(<GovernedServiceCtas serviceId={id} />);
      expect(screen.queryByTestId("service-cta-ativar_organizacao")).toBeNull();
      unmount();
    }
  });

  test("nenhum serviço renderiza CTA 'Iniciar piloto'", () => {
    const { unmount } = render(<GovernedServiceCtas serviceId="svc.listening.wave" />);
    expect(screen.queryByTestId("service-cta-iniciar_piloto")).toBeNull();
    unmount();
  });

  test("serviço promovível renderiza os CTAs permitidos", () => {
    render(<GovernedServiceCtas serviceId="svc.copilot.sector" />);
    expect(screen.getByTestId("service-cta-solicitar_demonstracao")).toBeTruthy();
  });
});

describe("ativação de organização — bloqueio derivado do estado, não de texto fixo", () => {
  test("svc.onboarding.org (PILOT_BLOCKED) não renderiza CTA algum", () => {
    render(<GovernedServiceCtas serviceId="svc.onboarding.org" />);
    expect(screen.queryByTestId("service-ctas-svc.onboarding.org")).toBeNull();
  });

  test("a fronteira de promoção esconde o bloco comercial de ativação", () => {
    render(
      <ServicePromotionBoundary serviceId="svc.onboarding.org">
        <p>ative sua organização</p>
      </ServicePromotionBoundary>,
    );
    expect(screen.queryByText("ative sua organização")).toBeNull();
  });

  test("o bloqueio persiste mesmo se o piloto for autorizado, enquanto o P0 estiver aberto", () => {
    const d = safeResolvePolicy("svc.onboarding.org", {
      ...CURRENT_PROMOTION_CONTEXT,
      pilotAuthorized: true,
    });
    expect(d.canActivateOrganization).toBe(false);
    expect(d.canStartPilot).toBe(false);
  });
});

describe("Copiloto e FlorêncIA — rotulados como determinísticos", () => {
  test("Copiloto exibe o disclaimer de demonstração determinística", () => {
    render(<ServiceDisclaimers serviceId="svc.copilot.sector" />);
    const texto = screen.getByTestId("service-disclaimers-svc.copilot.sector").textContent ?? "";
    expect(texto).toContain("determinística");
    expect(texto).toContain("não há geração por modelo de linguagem");
  });

  test("FlorêncIA exibe determinismo E não substituição de profissional", () => {
    render(<ServiceDisclaimers serviceId="svc.florencia.voice" />);
    const texto = screen.getByTestId("service-disclaimers-svc.florencia.voice").textContent ?? "";
    expect(texto).toContain("determinística");
    expect(texto).toContain("profissional habilitado");
  });

  test("NENHUM disclaimer renderizado contém claim de IA generativa", () => {
    for (const id of ["svc.copilot.sector", "svc.florencia.voice"]) {
      const { unmount } = render(<ServiceDisclaimers serviceId={id} />);
      const texto = (screen.getByTestId(`service-disclaimers-${id}`).textContent ?? "").toLowerCase();
      expect(texto).not.toContain("ia generativa");
      expect(texto).not.toContain("llm");
      expect(texto).not.toContain("análise por ia");
      unmount();
    }
  });

  test("status exibido é 'Demonstração', não 'Operacional'", () => {
    render(<ServiceStatusBadge serviceId="svc.copilot.sector" />);
    expect(screen.getByTestId("service-status-svc.copilot.sector").textContent).toBe("Demonstração");
  });
});

describe("disclaimers obrigatórios não podem ser omitidos", () => {
  test("leitura coletiva carrega limiar mínimo e ressalva de anonimato", () => {
    render(<ServiceDisclaimers serviceId="svc.listening.aggregate" />);
    const texto = screen.getByTestId("service-disclaimers-svc.listening.aggregate").textContent ?? "";
    expect(texto).toContain("limiar mínimo");
    expect(texto).toContain("não constitui garantia absoluta de anonimato");
  });

  test("plano NR-1 carrega não-substituição e ausência de conformidade automática", () => {
    render(<ServiceDisclaimers serviceId="svc.nr1.plan" />);
    const texto = screen.getByTestId("service-disclaimers-svc.nr1.plan").textContent ?? "";
    expect(texto).toContain("profissional habilitado");
    expect(texto).toContain("Não gera conformidade automática");
  });
});

describe("rota híbrida rotulada", () => {
  test("serviço híbrido exibe aviso de demonstração", () => {
    render(<DemoModeNotice serviceId="svc.learning.academy" />);
    expect(screen.getByTestId("demo-notice-svc.learning.academy")).toBeTruthy();
  });

  test("o aviso diz explicitamente que os dados são simulados", () => {
    render(<DemoModeNotice serviceId="svc.learning.academy" />);
    const texto = screen.getByTestId("demo-notice-svc.learning.academy").textContent ?? "";
    expect(texto).toContain("dados simulados");
  });

  test("serviço não-híbrido e provado NÃO exibe aviso de demonstração", () => {
    render(<DemoModeNotice serviceId="svc.governance.claims" />);
    expect(screen.queryByTestId("demo-notice-svc.governance.claims")).toBeNull();
  });
});

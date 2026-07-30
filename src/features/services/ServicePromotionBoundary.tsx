// Apresentação governada de serviço (VQ1.9B).
//
// REGRA ARQUITETURAL: estes componentes NÃO decidem nada. Toda decisão vem de
// resolveServicePromotionPolicy. Se a UI reimplementasse a regra, teríamos duas
// fontes de verdade divergindo com o tempo — foi exatamente assim que a H2.1
// acabou com copy prometendo o que o produto não entrega.
//
// Fail-closed: serviço desconhecido, status desconhecido ou qualquer erro do
// loader resulta em NADA renderizado de promoção. Nunca há fallback otimista
// do tipo "se falhar, mostra os CTAs anteriores".

import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  resolveServicePromotionPolicy,
  type PromotionContext,
  type PromotionDecision,
} from "@/domain/services/service-promotion-policy";
import type { ServiceCta, ServiceDisclaimer, ServiceStatus } from "@/domain/services/service-types";

/** Contexto desta fase: produção bloqueada, piloto não autorizado. */
export const CURRENT_PROMOTION_CONTEXT: PromotionContext = {
  environment: "demo",
  productionRemediated: false,
  pilotAuthorized: false,
  professionalReviewAvailable: false,
  validationAvailable: false,
};

/**
 * Resolve a política com fail-closed real: se o registry lançar (arquivo
 * malformado, serviço fora do catálogo), devolvemos uma decisão que nega tudo
 * em vez de deixar a exceção derrubar a página — ou, pior, de assumir permissão.
 */
export function safeResolvePolicy(
  serviceId: string,
  context: PromotionContext = CURRENT_PROMOTION_CONTEXT,
): PromotionDecision {
  try {
    return resolveServicePromotionPolicy(serviceId, context);
  } catch {
    return {
      serviceId,
      canPromote: false,
      canRequestDemo: false,
      canStartPilot: false,
      canActivateOrganization: false,
      allowedClaimIds: [],
      allowedCtas: [],
      requiredDisclaimers: [],
      blockingReasons: ["falha ao resolver a política do serviço"],
      status: "UNKNOWN",
      requiresDemoLabel: true,
    };
  }
}

// ─── Rótulos humanos ─────────────────────────────────────────────────────────

const STATUS_LABEL: Record<ServiceStatus | "UNKNOWN", string> = {
  OPERATIONAL_LOCAL_PROVEN: "Operacional",
  STAGING_PROVEN: "Validado em ambiente de teste",
  DEMO_PROVEN: "Demonstração",
  IMPLEMENTED_NOT_PROVEN: "Em preparação",
  PREPARED: "Arquitetura preparada",
  PILOT_BLOCKED: "Indisponível nesta fase",
  PRODUCTION_BLOCKED: "Indisponível nesta fase",
  DOCUMENTED_ONLY: "Em desenho",
  ABSENT: "Não disponível",
  UNKNOWN: "Não disponível",
};

const DISCLAIMER_TEXT: Record<ServiceDisclaimer, string> = {
  demonstracao_deterministica:
    "Demonstração determinística: as respostas seguem regras, modelos de texto e evidências registradas — não há geração por modelo de linguagem.",
  apoio_a_decisao_humana: "Apoio à decisão humana. A decisão final é sempre de uma pessoa.",
  nao_substitui_profissional_habilitado:
    "Não substitui avaliação de profissional habilitado nem documento técnico oficial.",
  protocolo_autoral_demonstrativo:
    "Protocolo autoral em caráter demonstrativo, sem validação psicométrica independente.",
  agregacao_com_limiar_minimo_de_grupo:
    "Resultados são exibidos apenas de forma agregada, com limiar mínimo de participantes por recorte.",
  sem_garantia_absoluta_de_anonimato:
    "A agregação reduz o risco de reidentificação, mas não constitui garantia absoluta de anonimato.",
  sem_conformidade_automatica:
    "Apoio à gestão psicossocial. Não gera conformidade automática com normas nem dispensa análise técnica.",
  indice_experimental: "Índice em caráter experimental.",
  instrumento_exploratorio: "Instrumento em uso exploratório.",
  dados_de_demonstracao: "Os dados exibidos nesta tela são simulados, para demonstração.",
};

const CTA_LABEL: Record<ServiceCta, string> = {
  conhecer_o_servico: "Conhecer o serviço",
  solicitar_demonstracao: "Solicitar demonstração",
  falar_com_a_equipe: "Falar com a equipe",
  entrar_na_lista_de_interesse: "Entrar na lista de interesse",
  agendar_apresentacao: "Agendar apresentação",
  // Bloqueados nesta fase — presentes só para tipagem exaustiva. O policy
  // engine nunca os devolve, então estes rótulos não são alcançáveis hoje.
  comecar_agora: "Começar agora",
  ativar_organizacao: "Ativar organização",
  iniciar_piloto: "Iniciar piloto",
  comprar_e_usar: "Comprar e usar",
  enviar_dados_reais: "Enviar dados reais",
  convidar_colaboradores_reais: "Convidar colaboradores",
};

// ─── Componentes ─────────────────────────────────────────────────────────────

export function ServiceStatusBadge({ serviceId }: { serviceId: string }) {
  const decision = safeResolvePolicy(serviceId);
  const label = STATUS_LABEL[decision.status];
  const variant =
    decision.status === "STAGING_PROVEN" || decision.status === "OPERATIONAL_LOCAL_PROVEN"
      ? "default"
      : "secondary";

  return (
    <Badge variant={variant} data-testid={`service-status-${serviceId}`}>
      {label}
    </Badge>
  );
}

export function ServiceDisclaimers({ serviceId }: { serviceId: string }) {
  const decision = safeResolvePolicy(serviceId);
  if (decision.requiredDisclaimers.length === 0) return null;

  return (
    <Alert data-testid={`service-disclaimers-${serviceId}`} className="mt-4">
      <AlertDescription>
        <ul className="list-disc space-y-1 pl-4 text-xs">
          {decision.requiredDisclaimers.map((d) => (
            <li key={d}>{DISCLAIMER_TEXT[d]}</li>
          ))}
        </ul>
      </AlertDescription>
    </Alert>
  );
}

/**
 * Só renderiza CTA que o policy engine devolveu. Não há prop para "forçar" um
 * CTA — por desenho: a única forma de um CTA aparecer é o registry permitir e
 * a política aprovar.
 */
export function GovernedServiceCtas({
  serviceId,
  onSelect,
}: {
  serviceId: string;
  onSelect?: (cta: ServiceCta) => void;
}) {
  const decision = safeResolvePolicy(serviceId);
  if (!decision.canPromote || decision.allowedCtas.length === 0) return null;

  return (
    <div className="mt-4 flex flex-wrap gap-2" data-testid={`service-ctas-${serviceId}`}>
      {decision.allowedCtas.map((cta) => (
        <button
          key={cta}
          type="button"
          data-testid={`service-cta-${cta}`}
          onClick={() => onSelect?.(cta)}
          className="rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted"
        >
          {CTA_LABEL[cta]}
        </button>
      ))}
    </div>
  );
}

/** Aviso de que a tela mistura dados simulados com dados reais. */
export function DemoModeNotice({ serviceId }: { serviceId: string }) {
  const decision = safeResolvePolicy(serviceId);
  if (!decision.requiresDemoLabel) return null;

  return (
    <Alert data-testid={`demo-notice-${serviceId}`} className="mb-4">
      <AlertDescription className="text-xs">
        <strong>Demonstração.</strong> Esta tela usa dados simulados. Parte da jornada ainda não
        está operacional em ambiente real.
      </AlertDescription>
    </Alert>
  );
}

/**
 * Fronteira de promoção: quando o serviço não pode ser promovido, não renderiza
 * os filhos. Usado para envolver blocos comerciais inteiros.
 */
export function ServicePromotionBoundary({
  serviceId,
  children,
}: {
  serviceId: string;
  children: React.ReactNode;
}) {
  const decision = safeResolvePolicy(serviceId);
  if (!decision.canPromote) return null;
  return <>{children}</>;
}

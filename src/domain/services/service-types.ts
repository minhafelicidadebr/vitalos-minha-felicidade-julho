// Tipos do Service Registry canônico (VQ1.9) — espelha a doutrina do
// Commercial Claims Registry: congelado, readonly, fail-closed.
//
// POR QUE ESTE REGISTRY EXISTE: a VQ1.8 mostrou que o nome de uma rota não
// diz nada sobre o que está pronto. 83 rotas, 62 consumindo @/mocks, 23 com
// backend real, 16 misturando os dois na MESMA tela. Sem um catálogo com
// status explícito, qualquer superfície comercial pode prometer o que não
// existe — e o produto não tem como saber que está mentindo.
//
// Este registry é a fonte única de: o que existe, em que estado, o que pode
// ser dito, e qual CTA pode aparecer. Ele NÃO duplica o Claims Registry —
// referencia claims aprovados por ID.

/** Estados canônicos. Não criar sinônimos: cada um significa uma coisa só. */
export type ServiceStatus =
  /** Puro, testado e provado localmente. Sem dependência de backend. */
  | "OPERATIONAL_LOCAL_PROVEN"
  /** Provado dinamicamente contra Postgres real em staging isolado. */
  | "STAGING_PROVEN"
  /** Funciona de ponta a ponta, mas sobre mocks — é demonstração honesta. */
  | "DEMO_PROVEN"
  /** Código e backend existem; falta prova dinâmica. */
  | "IMPLEMENTED_NOT_PROVEN"
  /** Arquitetura pronta, integração ausente (ex.: ponte para LLM da Fase 2). */
  | "PREPARED"
  /** Bloqueado para piloto por pendência de segurança/remediação. */
  | "PILOT_BLOCKED"
  /** Bloqueado por dependência de produção (drift, backup, governança). */
  | "PRODUCTION_BLOCKED"
  /** Existe só em documento/plano. */
  | "DOCUMENTED_ONLY"
  /** Registrado por completude; não existe no código. */
  | "ABSENT";

export type ServiceCategory =
  | "listening"
  | "prevention"
  | "voice_learning"
  | "governance"
  | "management_intelligence"
  | "platform";

/**
 * Modo de IA. EXTERNAL_LLM significa chamada real a provedor externo — hoje
 * NENHUM serviço é assim, e o teste do registry falha se algum declarar.
 * DETERMINISTIC = motor assistivo governado (regras, templates, retrieval
 * sobre base local), sem modelo generativo.
 */
export type ServiceAiMode = "NONE" | "DETERMINISTIC" | "EXTERNAL_LLM";

/**
 * Estado de medição de tokens de IA.
 *
 * DISTINÇÃO IMPORTANTE (VQ1.9): `NOT_APPLICABLE_CURRENT_STATE` é o correto
 * quando não existe chamada de LLM — não há token a medir, então "falta
 * instrumentação" seria uma afirmação enganosa. `NOT_INSTRUMENTED` fica
 * reservado ao cenário futuro em que exista chamada real SEM telemetria.
 */
export type ServiceTokenUsageState =
  | "AI_TOKEN_USAGE_NOT_APPLICABLE_CURRENT_STATE"
  | "AI_TOKEN_USAGE_NOT_INSTRUMENTED"
  | "AI_TOKEN_USAGE_PARTIAL"
  | "AI_TOKEN_USAGE_PROVEN";

/** CTAs permitidos enquanto produção está bloqueada. */
export type ServiceCta =
  | "conhecer_o_servico"
  | "solicitar_demonstracao"
  | "falar_com_a_equipe"
  | "entrar_na_lista_de_interesse"
  | "agendar_apresentacao"
  // ── Abaixo: bloqueados nesta fase. Registrados para que o policy engine
  //    possa recusá-los explicitamente, em vez de falhar por string solta.
  | "comecar_agora"
  | "ativar_organizacao"
  | "iniciar_piloto"
  | "comprar_e_usar"
  | "enviar_dados_reais"
  | "convidar_colaboradores_reais";

/** CTAs que NUNCA podem aparecer enquanto produção estiver bloqueada. */
export const BLOCKED_CTAS: readonly ServiceCta[] = [
  "comecar_agora",
  "ativar_organizacao",
  "iniciar_piloto",
  "comprar_e_usar",
  "enviar_dados_reais",
  "convidar_colaboradores_reais",
] as const;

export const PROMOTIONAL_CTAS: readonly ServiceCta[] = [
  "conhecer_o_servico",
  "solicitar_demonstracao",
  "falar_com_a_equipe",
  "entrar_na_lista_de_interesse",
  "agendar_apresentacao",
] as const;

export type ServiceDisclaimer =
  | "demonstracao_deterministica"
  | "apoio_a_decisao_humana"
  | "nao_substitui_profissional_habilitado"
  | "protocolo_autoral_demonstrativo"
  | "agregacao_com_limiar_minimo_de_grupo"
  | "sem_garantia_absoluta_de_anonimato"
  | "sem_conformidade_automatica"
  | "indice_experimental"
  | "instrumento_exploratorio"
  | "dados_de_demonstracao";

/**
 * Claims que NENHUM serviço pode declarar. O policy engine recusa qualquer
 * um destes, mesmo que alguém adicione ao registry por engano.
 */
export const FORBIDDEN_CLAIM_PHRASES: readonly string[] = [
  "ia generativa",
  "análise por ia",
  "analise por ia",
  "copiloto com llm",
  "inteligência artificial avançada",
  "inteligencia artificial avancada",
  "conformidade automática",
  "conformidade automatica",
  "anonimato garantido",
  "laudo",
  "diagnóstico clínico",
  "diagnostico clinico",
  "validado psicometricamente",
  "auditoria automática",
  "auditoria automatica",
] as const;

export interface ServiceEntry {
  service_id: string;
  technical_name: string;
  commercial_name: string;
  category: ServiceCategory;
  description: string;
  audience: readonly string[];
  status: ServiceStatus;
  routes: readonly string[];
  dependencies: readonly string[];
  /** IDs do Commercial Claims Registry — nunca texto de claim aqui. */
  allowed_claim_ids: readonly string[];
  forbidden_claims: readonly string[];
  allowed_ctas: readonly ServiceCta[];
  blocked_ctas: readonly ServiceCta[];
  required_disclaimers: readonly ServiceDisclaimer[];
  requires_production: boolean;
  requires_p0_remediation: boolean;
  requires_professional_review: boolean;
  requires_validation: boolean;
  evidence_refs: readonly string[];
  value_event_ids: readonly string[];
  ai_mode: ServiceAiMode;
  token_usage_state: ServiceTokenUsageState;
  /** Rota que mistura mock e backend real — exige marcação de demonstração. */
  hybrid_mock_and_real: boolean;
  notes: string;
}

export interface ServiceRegistryFile {
  schema_version: string;
  generated_for: string;
  services: readonly ServiceEntry[];
}

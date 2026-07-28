# Fundação canônica de serviços, promoção e eventos de valor (VQ1.9)

> Base: `main@d4eb400`. Onda local, sem acesso a produção ou staging, sem SQL
> remoto, sem deploy. Nenhuma tabela criada.
>
> Precedente: a VQ1.8 mostrou que 83 rotas não correspondem a 83 serviços —
> 62 consomem `@/mocks`, 23 tocam backend, 16 misturam os dois na mesma tela.
> Sem catálogo com status explícito, qualquer superfície comercial pode
> prometer o que não existe.

## 1. O que esta onda entrega

Três artefatos, todos **fail-closed**, todos locais:

1. **Service Registry** (`src/domain/services/`) — catálogo de 18 serviços com
   status real, claims permitidos, CTAs governados e disclaimers obrigatórios.
2. **Policy Engine de promoção** (`service-promotion-policy.ts`) — responde
   "o que pode ser dito e qual CTA pode aparecer", dado um serviço e um contexto.
3. **Value Event Registry** (`src/domain/value-events/`) — catálogo de 12
   eventos de valor, com chave natural de idempotência e política de privacidade.

Nenhum deles persiste nada. São contratos, não infraestrutura.

## 2. Estados canônicos

| Estado | Significado |
|---|---|
| `OPERATIONAL_LOCAL_PROVEN` | Puro, testado, provado localmente |
| `STAGING_PROVEN` | Provado contra Postgres real em staging isolado |
| `DEMO_PROVEN` | Funciona ponta a ponta sobre mocks — demonstração honesta |
| `IMPLEMENTED_NOT_PROVEN` | Código e backend existem; falta prova dinâmica |
| `PREPARED` | Arquitetura pronta, integração ausente |
| `PILOT_BLOCKED` | Bloqueado por pendência de segurança |
| `PRODUCTION_BLOCKED` | Bloqueado por dependência de produção |
| `DOCUMENTED_ONLY` | Existe só em documento |
| `ABSENT` | Não existe no código |

**Distribuição atual:** 2 `STAGING_PROVEN`, 2 `OPERATIONAL_LOCAL_PROVEN`,
3 `DEMO_PROVEN`, 10 `IMPLEMENTED_NOT_PROVEN`, 1 `PILOT_BLOCKED`.

## 3. Separação entre IA determinística e LLM

**O produto não tem IA generativa.** Zero SDKs, zero dependências de provedor,
zero chamadas de rede em `engine/ai/` e `engine/florencia/`. Copiloto e
FlorêncIA são motores assistivos determinísticos: retrieval sobre base local,
templates governados, policy gate com escalonamento humano.

`copilot-prompt.ts` monta o envelope `{system, context, user}` que um LLM
*consumiria* na Fase 2 — arquitetura preparada, modelo ausente.

Por isso:

- `ai_mode = DETERMINISTIC` para Copiloto e FlorêncIA;
- `ai_mode = NONE` para todo o resto;
- **`ai_mode = EXTERNAL_LLM` é rejeitado pelo loader** — o build quebra se
  alguém declarar sem que a integração exista;
- `token_usage_state = AI_TOKEN_USAGE_NOT_APPLICABLE_CURRENT_STATE` em todos.

### Sobre a nomenclatura de tokens

`AI_TOKEN_USAGE_NOT_INSTRUMENTED` seria enganoso hoje: sugere lacuna de
telemetria, quando na verdade **não há token de modelo a medir**. Aquela
classificação fica reservada ao cenário futuro em que exista chamada real a
provedor sem registro de uso.

### Privacidade — formulação correta

Não foi identificada transferência de dados para provedor externo de IA, pois
não existem chamadas reais a LLM. **Isso não elimina os riscos gerais de
privacidade** dos fluxos locais e do backend — que continuam governados por
RLS, k≥5 e consentimento.

## 4. CTAs governados

**Permitidos enquanto produção estiver bloqueada:** conhecer o serviço ·
solicitar demonstração · falar com a equipe · entrar na lista de interesse ·
agendar apresentação.

**Bloqueados:** começar agora · ativar organização · iniciar piloto ·
comprar e usar · enviar dados reais · convidar colaboradores reais.

O policy engine remove CTA bloqueado mesmo que o registry o liste por engano —
defesa em profundidade contra erro de edição.

## 5. Regras do policy engine

1. Serviço desconhecido → tudo bloqueado.
2. Status fora do conjunto promovível → sem promoção.
3. `requires_production` + produção não remediada → sem ativação.
4. `requires_p0_remediation` + P0 pendente → sem piloto.
5. `requires_professional_review` → disclaimer obrigatório.
6. `DETERMINISTIC` → claim de LLM proibido.
7. Claim não aprovado → bloqueado.
8. CTA não registrado → bloqueado.
9. "Começar agora" → bloqueado nesta fase, sem exceção.
10. Promoção institucional segue possível quando status e claims permitem —
    falar de um serviço não é ativá-lo.

## 6. Eventos de valor

12 eventos canônicos, com invariantes:

- `organization_id` obrigatório em todos;
- `sensitive_content_allowed = false` em todos — **o ledger registra que algo
  aconteceu, nunca o conteúdo**;
- eventos de escuta agregada nunca vinculam `user_id`;
- eventos com agregação de grupo declaram k≥5;
- chave natural de idempotência obrigatória.

**Estado real:** apenas 2 dos 12 já existem como telemetria
(`assessment_completed` → `wave_closed`, `aggregated_result_available` →
`capsule_published`). Os outros 10 são lacuna declarada.

## 7. Mapeamento com `ops_events`

| Evento de valor | ops_events atual | Correspondência |
|---|---|---|
| `assessment_completed` | `wave_closed` | **Direta** |
| `aggregated_result_available` | `capsule_published` | **Direta** |
| `assessment_started` | `response_submit_accepted` | Parcial — dispara em toda resposta, não só na primeira |
| `first_value_reached` | `capsule_published` | Parcial — derivável, mas não distingue a primeira |
| `organization_onboarded` | — | Inexistente |
| `psychosocial_risk_prioritized` | — | Inexistente |
| `action_plan_created` | — | Inexistente |
| `action_owner_assigned` | — | Inexistente |
| `action_completed` | — | Inexistente |
| `safe_conversation_prepared` | — | Inexistente |
| `evidence_reviewed` | — | Inexistente |
| `report_generated` | — | Inexistente |

**Ressalva importante:** a tabela `ops_events` está entre as provavelmente
ausentes em produção (`PLATFORM_DRIFT` registrado na auditoria). Mesmo os 2
eventos "diretos" podem não existir lá.

## 8. Unidade comercial atual

**Assentos administrativos + ciclos de escuta + limites operacionais.**

É o que `plan-engine.ts` já implementa (`maxAdminSeats`, `maxWavesPerMonth`,
`maxInvitesPerWave`, `allowedInstruments`), e é a única unidade com lastro real.

**Não vender tokens nem créditos de IA nesta fase** — não existe custo de IA
por trás, e vender capacidade inexistente seria exatamente o claim que este
registry existe para impedir.

## 9. Limites desta onda

- Nenhuma tabela remota criada; o Value Event Registry é catálogo, não ledger.
- Nenhuma integração de LLM.
- Nenhum billing, nenhum preço.
- Nenhuma migração visual ampla — a integração com a experiência é mínima.
- `plan-engine` segue sem enforcement de assentos.
- Produção e staging intocados.

## 10. Gaps que permanecem

**RELEASE_BLOCKER_P0** — backup não comprovado, restauração não testada,
responsável operacional indefinido.

**SECURITY_P0** — `provision_organization_from_invite` corrigido no repositório
e em staging, **ainda aberto em produção**.

**PLATFORM_DRIFT** — schema remoto divergente; `ops_events` e `leads`
provavelmente ausentes em produção.

**P1** — 10 dos 12 eventos de valor sem instrumentação; 16 rotas híbridas sem
marcação visual de demonstração; sem métricas de adoção.

## 11. Próximos passos sugeridos

1. Integrar o policy engine às superfícies comerciais restantes.
2. Instrumentar os eventos de valor que já têm backend (`action_plan_created`,
   `action_completed`).
3. Marcar visualmente as 16 rotas híbridas.
4. Ledger de IA — **somente** junto com a primeira integração real de LLM.

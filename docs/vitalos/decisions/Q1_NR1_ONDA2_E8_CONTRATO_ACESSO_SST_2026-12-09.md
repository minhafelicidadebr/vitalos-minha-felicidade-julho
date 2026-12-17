# Q1 · NR-1 · Onda 2 · E8 Contrato de acesso do SST designado · 09/12/2026

Substitui "SST vê tudo" pela lista exata do que cada papel recebe e pelas provas de recusa.

## 1. Regra de acesso

O acesso é decidido no servidor, nesta ordem (`src/lib/nr1/q1-access.server.ts`):

1. Backend autenticado (identidade "cloud"), senão `unavailable`.
2. Sessão válida, senão `unauthenticated`.
3. Organização vem do perfil da sessão (`resolveOrgMembership`), nunca do cliente.
4. Módulo Q1 habilitado para a organização (`readModules`, campo `enabled`), senão `module_disabled`.
5. Papel do perfil: COLABORADOR → trabalhador · LIDER_EQUIPE → liderança · RH_ADMIN → RH · SST_PROFISSIONAL → SST. Qualquer outro perfil (inclusive CIPA) → `forbidden`, sem permissão nova.
6. SST só vira **SST designado** se for o revisor da última atribuição em `q1_technical_review_events` para **a mesma organização e o mesmo ciclo pedido** (RPC `q1_technical_review`, operação `inspect`). Sem designação, designação de outro ciclo ou revogada → `not_designated`.

## 2. Lista exata por papel

Seções (`ONDA1_SECTIONS`):

| Papel | Seções |
|---|---|
| Trabalhador | devolutiva |
| Liderança | devolutiva, adesão, perigos (gestão) |
| RH | ciclo, adesão, perigos (gestão) |
| SST designado | devolutiva, adesão, inventário, fatores, perigos (SST), triagem sintética, critérios |

Dados permitidos ao **SST designado**, em campos (lista completa em `Q1_PAYLOAD_KEYS.sst_designado`):

- Devolutiva formativa do papel SST (sintética).
- Adesão por recorte já suprimida: taxa só onde publicável; protegido direto (n < 5) e por diferença sem número.
- Rascunho do inventário por grupo: três elementos, probabilidade pela carga, hipóteses, evidências observadas e revisões; visibilidade do grupo.
- Quadro dos 13 fatores do guia por grupo e tarefas de escuta.
- Registro de perigos fora do catálogo: conteúdo, origem, evidência, papel de quem propôs, histórico com justificativas (sem id de pessoa).
- Triagem protegida **somente sintética** (`q1-sentinel.v1-sintetico`), com supressão direta e por diferença.
- Identificador dos critérios (`q1-criteria.v1`), com os cortes classificados como critério interno pendente.

Nunca, para nenhum papel (`Q1_FORBIDDEN_KEYS`): `answers`, `respondents`, `responses`, `headcount`, `rawResponses`, `userId`, `actorId`, `reviewerId`, `email`, `orgId`.

A barreira `payloadViolations` roda na saída do servidor: chave proibida ou fora da lista do papel bloqueia a resposta inteira.

## 3. Provas de recusa

| Recusa | Teste de unidade | Navegador 320 px |
|---|---|---|
| Papel errado (trabalhador propõe; RH ou liderança revisam) | `hazard-register.server.test.ts` | P3, P7 |
| Outra empresa | `q1-access.server.test.ts`, `hazard-register.server.test.ts` | B1, B2 |
| Outro ciclo | `q1-access.server.test.ts`, `hazard-register.server.test.ts` | C1 |
| SST sem designação | `q1-access.server.test.ts` | N1 |
| Designação revogada | `q1-access.server.test.ts`, `hazard-register-engine.test.ts` | V1, V2, V3 |
| Q1 desabilitado | `q1-access.server.test.ts` | M0–M2 |
| Papel, organização ou designação enviados pelo navegador | `q1-access.server.test.ts`, `onda1-role-view.server.test.ts` | P8 |
| Respostas brutas (pedido e resposta) | `q1-access.server.test.ts` | P9, P10 |
| Recorte protegido direto e por diferença | `q1-access.server.test.ts`, `onda1-role-view.server.test.ts` | R4, E3 |
| CIPA e perfis sem visão | `q1-access.server.test.ts`, `onda1-role-view.server.test.ts` | — |

## 4. Banca — objeção mais forte

- **SST:** "Designação depende da plataforma; o RH não designa sozinho." Mantido: a atribuição já existente exige administrador da plataforma. O RH vê "Designar o SST" como pendência que bloqueia.
- **Encarregado LGPD:** "O SST designado vê o papel de quem propôs." Aceito: papel, não pessoa. Escuta coletiva não tem autor.
- **CIPA:** sem permissão nova nesta onda (P-E1-3 continua pendente).

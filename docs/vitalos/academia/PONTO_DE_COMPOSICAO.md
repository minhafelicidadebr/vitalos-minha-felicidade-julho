# Ponto de composição Academia × eixo empresarial (candidato local, 02/12/2026)

Para a revisão conjunta, antes de mexer em rotas, dashboards ou na árvore gerada. O catálogo de drivers, os casos Q1/Q2, a recomendação explicável, o Estúdio e a Bem-Estar TV são do Codex; contexto autorizado, papéis, Agir e a composição empresarial são do eixo institucional.

## O que o eixo institucional entrega

| Chamada                      | O que faz                                                                                  | Persistência                     |
| ---------------------------- | ------------------------------------------------------------------------------------------ | -------------------------------- |
| `loadAcademiaContextFn`      | Contexto autorizado da sessão (contrato em `CONTRATO_CONTEXTO_EMPRESARIAL_ACADEMIA.md`)    | só leitura                       |
| `validateAcademiaProposalFn` | Confere uma minuta confirmada pela pessoa e devolve a `PlanProposal` e o destino por papel | **nenhuma** (`persisted: false`) |

Exemplos sintéticos, conferidos por teste: `exemplos-integracao.json`.

## Como o componente do Codex se liga

| Do lado da Academia                                                                                     | Do lado institucional                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LabRecommendation` com `origin` `curated`, `self-selected` ou `trail`                                  | `origemDaPratica` `curadoria`, `escolha_livre` ou `trilha`. Não confundir com `origem: "escolha_da_pessoa"`, que diz que a pessoa escolheu **encaminhar** |
| `DemoAgirDraft`: condição, alternativas, teste, quem acompanha, quando revisar, indicador, sinal, fonte | Mesmos oito campos em `academiaCandidateSchema`                                                                                                           |
| Botão de confirmação (ainda não existe na prévia)                                                       | `confirmadaPelaPessoa: true`, obrigatório                                                                                                                 |
| `recommendationAvailability`                                                                            | `origem: "nenhuma"` ⇒ exploração geral. Falha de leitura devolve indisponível, nunca "sem leitura"                                                        |

`responsavel` é rótulo de papel. Reflexões, respostas de aula, FT, papel, organização e plano são recusados pelo esquema.

## Duas coisas diferentes que não se misturam

- **Curadoria editorial** (por perfil ou escolha livre): pode aparecer sempre, identificada como tal.
- **Recomendação por leitura institucional:** só com leitura publicável, papel autorizado **e** vínculo fator–tema validado. A tabela de vínculos está **vazia**: `signalFromContext` devolve `null` para qualquer fator hoje.

## Lacunas a resolver na revisão conjunta

1. O contexto só produz as etapas `Q2` e `Q5`. A lente `q1` dos casos não tem origem institucional: no Q1 vale a curadoria editorial, até existir leitura Q1 publicável.
2. `fatorOuDimensaoPublicavel` traz o rótulo do fator FIB-T, não o ID de driver do Playbook. Não há conversão automática.
3. A validação da proposta exige o módulo Q2 (Agir). Empresa só com Q1 recebe `module_disabled`.
4. A revisão e a confirmação existem na composição (ver `ENTREGA_COMPOSICAO_2026-12-02.md`); a gravação continua inexistente: decisão de produto, e persistir exigiria migration (autorização própria).
5. O pacote educacional do Codex está sem commit (árvore sobre `69935f0`, base comum com a pilha em `6e9c8aa`). Antes de compor: commits na ordem do guia dele, depois conferência de `LabRecommendation`, `Q2LearningCase`, `academia.tsx`, dashboards e `routeTree.gen.ts`, que os dois lados tocam.

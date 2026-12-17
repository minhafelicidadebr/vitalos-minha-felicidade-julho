# Decisão · Árvore GRO do Q1 e Onda 1 · 16/12/2026

> Status: **ADOTADAS, REVISÁVEIS.** Registradas com a aprovação da Onda 1 do "Plano em árvore NR-1 no Q1"
> pela fundadora em 16/12/2026 (chat do projeto). Qualquer uma pode ser reaberta por decisão da fundadora
> ou por parecer do responsável técnico, sem retrabalho de código: nenhuma delas muda cálculo de risco.
> Fonte do plano: https://claude.ai/artifact/BKM7sFykSCJ8povDQ9fCsS
> Catálogo: `src/domain/nr1/gro-tree/arvore-gro-q1.v1.json` · Documento gerado: `docs/vitalos/nr1/ARVORE_GRO_Q1.md`

## 1. Contexto

Os relatórios de benchmark do POP IFT-DRPS (v1.4 em 11/12 e v2.1 em 14/12) mostraram onde a VitalOS já
produz evidência para o GRO psicossocial e onde faltam peças. A árvore organiza isso em 8 ramos e 34
folhas, cada uma com a exigência, a situação atual (4 diferenciais, 3 já fazemos, 14 parciais, 13 lacunas)
e a fatia que a fecha. A Onda 1 entrega o catálogo (G9), a ficha de abertura (G1), o inventário no formato
da Fig. 39a/b do Guia (G2) e a versão de transparência (G5), todos como motor puro, sem persistência,
sem migration e sem UI nova.

## 2. Decisões

| # | Decisão | O que muda | O que NÃO muda |
|---|---|---|---|
| D1 | **Quem coleta e calcula:** importar o NCOPSII como instrumento de diagnóstico. A bateria própria da VitalOS fica **educativa/devolutiva** e nunca é apresentada como "diagnóstico validado". | A ficha de abertura (G1) exige declarar o instrumento: `validado_com_respaldo` abre a onda; `demonstrativo` abre só como ensaio/educativo, com o aviso "não é diagnóstico validado (Guia 17.1.1)". | Cortes e números de `q1-criteria.v1`, bateria servida, sentinela, pré-teste Q1–Q2. |
| D2 | **Quem assina:** a organização aprova e assina o inventário e o plano; o responsável técnico (RT) assina a elaboração. | A versão de transparência (G5) sai marcada "RASCUNHO – não assinado" enquanto não houver assinatura da organização; a falta da assinatura do RT aparece como pendência. | Permissões, papéis do RBAC e RLS. |
| D3 | **Sindicato e Inspeção:** acesso de leitura à versão vigente e ao histórico de versões, **sem dado de resposta**. | G5 gera a mesma versão segura para os públicos trabalhadores, sindicato e inspeção (metadado `publico`). | Nenhum dado de resposta, individual ou de grupo com n < 5, sai para qualquer público. |
| D4 | **Indicadores reativos** (afastamentos, ocorrências, sinais do PCMSO): entrada por **digitação agregada**, aceita só com n ≥ 5. | Fica definido para a fatia G6 (próxima onda). | Nenhum dado clínico ou individual entra no sistema. |

## 3. Regras que valem para toda a Onda

- Nenhuma fatia altera cálculo de risco; `q1-criteria.v1`, `sentinel-triage-engine`, `ivo-integral.*`,
  as guardas anti-individualização e k = 5 ficam intocados.
- O produto mostra evidência, não conformidade: nunca escrever "conforme NR-1".
- Campo que a VitalOS não conhece vira "pendente" explícito; nada é inventado para completar o inventário.
- Domínio B educativo: a interpretação para GRO/PGR é do profissional legalmente habilitado.

## 4. Próximas fatias que exigem decisão ou infraestrutura (fora desta Onda)

- Persistir a ficha de abertura, as assinaturas e o histórico de versões exige migration (autorização explícita).
- Link de leitura para sindicato e Inspeção (folha 8.2) exige rota e controle de acesso novos.
- G6 (indicadores reativos) segue D4; G3 (relógio de revisão) e G4 (acompanhamento participativo) dependem
  de persistência.

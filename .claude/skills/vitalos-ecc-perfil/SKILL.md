---
name: vitalos-ecc-perfil
description: Perfil VitalOS para as 8 skills ECC instaladas neste repo. Use ao iniciar uma tarefa de desenvolvimento da VitalOS para escolher qual skill ECC aplicar (compactação, busca, contrato, capacidade, cliques, evals, testes, tour) e para lembrar as regras e o vocabulário Q1–Q5, Matriz IFT/METE, FIB-T e IVO.
metadata:
  origin: VitalOS
  related: strategic-compact, iterative-retrieval, contract-first, product-capability, click-path-audit, eval-harness, test-collaboration, code-tour
---

# Perfil VitalOS × ECC

Configuração própria da VitalOS para a integração enxuta do ECC
(`affaan-m/ECC`, 8 skills, sem hooks, sem agentes, sem MCP). Relatório da
integração e como desfazer: `docs/vitalos/ecc/INTEGRACAO_ECC_ENXUTA.md`.

Esta skill **não substitui** `CLAUDE.md`, `docs/SKILL_MESTRA_FABLE5.md` nem as
skills de guarda do projeto (`nr1-copsoq-defensibility-guard`,
`supabase-rls-security-definer-auditor`, `ai-governance-edge-wrapper`,
`ux-ix-premium-accessibility-guard`). Em conflito, valem elas.

## Qual skill ECC usar

| Situação na VitalOS | Skill | Saída esperada |
| --- | --- | --- |
| Sessão longa, troca de fase (análise → plano → código) | `strategic-compact` | Nota de estado gravada antes de compactar |
| Não sei onde algo vive no código | `iterative-retrieval` | ≤3 ciclos de busca, lista curta de arquivos |
| Mudança na fronteira cliente↔servidor, RPC, schema JSON | `contract-first` | Contrato alterado antes do código, verificado dos dois lados |
| Pedido da fundadora, proposta comercial ou guia vira funcionalidade | `product-capability` | Capacidade em `docs/vitalos/decisions/` com claims do registro |
| "O botão não faz nada", CTA de próximo passo, Central, menus por papel | `click-path-audit` | Relatório CLICK-PATH-NNN por toque |
| Definir "pronto" de uma rodada antes de codar | `eval-harness` | `.claude/evals/<tema>.md` + contagem do gate |
| Inventário de testes, bug virando regressão, evidência de entrega | `test-collaboration` | TEST-IDs e evidência (comando + saída) |
| Passar o bastão, onboarding, revisão de PR | `code-tour` | `.tours/<persona>-<foco>.tour` |

Carregue **uma** skill ECC por vez, mais no máximo uma de guarda do projeto.
Não carregue todas: cada skill aberta custa de 1,5 mil a 3 mil tokens.

## Regras que valem para todas

1. **Branch por tarefa** (`feat/*`, `fix/*`, `chore/*`, `codex/*`). Nunca push na
   `main`, nunca merge, migration, seed ou deploy sem pedido explícito da fundadora.
   Não misture tarefas numa mesma branch.
2. **Servidor é a autoridade.** Regra de negócio, permissão, plano e "próximo
   passo" são decididos no servidor (`*.server.ts`, RPC, RLS). O cliente exibe.
3. **Nada de dados reais.** Fixtures, evals, tours e provas usam dados sintéticos
   ou fictícios. Não ler nem copiar `.env`; o `.env` local pode apontar para produção.
4. **Privacidade e k-anonimato.** Recorte com n<5 fica oculto; respostas
   individuais nunca chegam ao cliente; sem ranking individual; XP/IVO nunca
   ligados a desempenho, promoção ou remuneração.
5. **Evidência antes de "pronto".** `bun run gate` verde com a contagem registrada
   (ex.: "5151 testes, 0 falhas"). O que não rodou (Docker, PostgREST, navegador)
   é declarado como "não provado", nunca omitido.
6. **Claims.** Ciência só via `safe_claim` do Evidence Registry; comercial só via
   `commercial-claims-registry.json`. Nunca inventar DOI, efeito ou percentual.

## Vocabulário

- **Q1–Q5**: etapas/lentes do ano. Q1 COPSOQ (risco psicossocial, Domínio B, NR-1,
  educativo, não substitui PGR); Q2 FIB-T (bem-estar coletivo, Furtado 2020);
  Q3 PERMA+V (florescimento); Q4 VIA-T (forças, exploratório); Q5 síntese anual.
- **Matriz IFT**: rótulo público do ciclo Mensurar · Educar · Transformar · Evoluir.
  **METE / `mete`** é o nome técnico legado: aparece em código e chaves, nunca em
  texto visível ao usuário (guarda: `src/features/proposal/matriz-ift-label.test.ts`).
- **FIB-T**: instrumento do Q2; identificadores `fibt`. Exige plano que libere Q2.
- **IVO**: Índice de Vitalidade Organizacional; sempre com o aviso "experimental".
- **Domínio A × Domínio B**: florescimento × risco. Nunca misturar dados, telas ou fluxos.

## Codex

O Codex lê `AGENTS.md` e as skills em `.agents/skills/` (cópia idêntica de
`.claude/skills/` para as 9 skills desta integração; o teste
`scripts/ecc-skills-integrity.test.ts` falha se as cópias divergirem).

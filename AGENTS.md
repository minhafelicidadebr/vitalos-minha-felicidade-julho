# AGENTS.md — VitalOS (Codex e outros agentes)

Fonte completa das regras: `CLAUDE.md` (leia antes de alterar código) e
`docs/SKILL_MESTRA_FABLE5.md`. Este arquivo é o resumo que o Codex carrega sempre;
mantenha-o curto.

## Regras de sessão

- Uma branch por tarefa (`feat/*`, `fix/*`, `chore/*`, `codex/*`). Não misturar tarefas.
- Nunca push na `main`, merge, migration, seed ou deploy sem pedido explícito da fundadora.
- Gate antes de commit: `bun run gate` (bun test src scripts + parity + tsc + secret-scan).
  Registre a contagem de testes; declare o que não foi provado.
- Sempre `bun`, nunca npm/yarn. Não ler nem copiar `.env` (pode apontar para produção).

## Invariantes do produto

- Servidor é a autoridade (`*.server.ts`, RPC, RLS); o cliente só exibe.
- Nada de dados reais em testes, fixtures, evals ou provas: só sintéticos/fictícios.
- k-anonimato ≥ 5; respostas individuais nunca no cliente; sem ranking individual.
- `src/engine` nunca importa de `src/domain`. Domínio A (florescimento) e B (risco) separados.
- Claims só do Evidence Registry (`safe_claim`) e do `commercial-claims-registry.json`.

## Vocabulário

Q1 COPSOQ/NR-1 (educativo, não substitui PGR) · Q2 FIB-T · Q3 PERMA+V · Q4 VIA-T ·
Q5 síntese anual · "Matriz IFT" é o rótulo público de Mensurar·Educar·Transformar·Evoluir
(`mete` só em código) · IVO = Índice de Vitalidade Organizacional (experimental).

## Skills

`.agents/skills/` tem 8 skills do ECC adaptadas + `vitalos-ecc-perfil` (qual usar e quando).
São cópias idênticas de `.claude/skills/`; edite as duas ou o gate falha.
Nenhum hook do ECC está ativo. Detalhes: `docs/vitalos/ecc/INTEGRACAO_ECC_ENXUTA.md`.

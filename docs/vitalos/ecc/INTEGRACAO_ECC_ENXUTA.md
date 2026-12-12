# Integração enxuta do ECC na VitalOS — 12/12/2026

Branch: `chore/ecc-integracao-enxuta` (base `main` @ `78ed5d5`). Sem migration, sem deploy,
sem push na `main`. Não toca a branch de homologação `codex/revisao-acao-central-mete`.

## O que entrou

Origem: `github.com/affaan-m/ECC` @ `4adeee6732a12d1540f49a4d50a38ce8c97f9a53` (v2.2.3, MIT).
Das 328 skills, 72 agentes e 56 hooks do ECC, entraram **só 8 skills**, como Markdown,
cada uma lida por inteiro antes de entrar e adaptada à VitalOS (bloco "VitalOS (leia
primeiro)" no topo; trechos que apontavam para scripts, comandos ou hooks não instalados
foram retirados ou trocados). A origem e o hash do arquivo original ficam no frontmatter.

| Pedido da fundadora | Skill ECC (nome exato) | Existe no ECC? | Adaptação principal |
| --- | --- | --- | --- |
| Strategic Compact | `strategic-compact` | sim | **sem o hook** `suggest-compact.js`; modo manual + nota de estado antes de compactar |
| Iterative Retrieval | `iterative-retrieval` | sim | vocabulário do repo para a 1ª busca; uso na sessão principal |
| Contract First | `contract-first` | sim | contratos = JSON Schema/Zod + `bun run parity`; servidor como autoridade |
| Product Capability | `product-capability` | sim | claims só dos registros; lente Q1–Q5, plano, demonstrativo × real; `template.md` incluído |
| Click Path Audit | `click-path-audit` | sim (origem "community") | lojas Zustand reais; checagem de papel, plano, k≥5 e 4 estados |
| Eval Harness | `eval-harness` | sim | só a disciplina; **sem** `scripts/eval-harness.js` nem `/eval`; grader = `bun run gate` |
| Test Collaboration | `test-collaboration` | sim | entrada = `bun run gate`; template `TESTS.example.md` incluído, `TESTS.md` não criado |
| Code Tour | `code-tour` | sim | tours em `.tours/`, em português, personas do projeto |

Configuração própria: skill `vitalos-ecc-perfil` (qual skill usar em cada situação, regras
e vocabulário Q1–Q5, Matriz IFT/METE, FIB-T, IVO) e `AGENTS.md` na raiz (resumo para o Codex).
`CLAUDE.md` ganhou uma linha na tabela de skills.

Arquivos: `.claude/skills/<9 skills>/`, `.agents/skills/<mesmas 9>/` (cópia idêntica),
`ECC_LICENSE.txt` nas duas pastas, `AGENTS.md`, `scripts/ecc-skills-integrity.test.ts`, este documento.

## O que ficou de fora, de propósito

- Instalação nativa (`install.sh`, plugin ou marketplace): instala hooks e centenas de skills.
- Todos os hooks. O do Strategic Compact roda em cada Edit/Write um `node -e` que procura a
  raiz do ECC por variáveis de ambiente e pastas de plugin e executa o código que achar lá;
  grava contadores no diretório temporário e apaga contadores antigos. Não é malicioso, mas
  executa código fora do repo sem revisão a cada edição. Não ativado.
- Agentes, comandos `/eval`, servidores MCP, `token-optimizer`, utilitários `scripts/` do ECC.

## Verificações pedidas

| Ponto | Resultado |
| --- | --- |
| Claude Code | Lê `.claude/skills/*/SKILL.md` (mesmo formato das 4 skills que o repo já tinha). Carrega só nome e descrição; o corpo entra quando a tarefa bate. |
| Codex | Lê `AGENTS.md` e as skills de `.agents/skills/` (local documentado pela OpenAI e usado pelo próprio ECC para o Codex). Mesmo formato `SKILL.md`. |
| Permissões | Nenhuma nova. `.claude/settings.json` não mudou; nenhum comando foi liberado. |
| Segurança de hooks e scripts | Zero hooks, zero scripts executáveis do ECC. O teste falha se aparecer `hooks` no settings, `.claude/hooks/`, `.codex/hooks.json` ou arquivo que não seja `.md`/`.txt` nas skills. |
| Tokens | Custo fixo por sessão: descrições das 9 skills ≈ 3,1 mil caracteres (~0,8 mil tokens) + linha nova no `CLAUDE.md` (~0,1 mil). Codex: `AGENTS.md` ≈ 1,7 mil caracteres (~0,45 mil tokens). Sob demanda: 1,2 mil a 3,2 mil tokens por skill aberta. Estimativa por contagem de caracteres, não medição em sessão. |
| Persistência entre sessões | Tudo versionado no repo: vale para qualquer sessão, máquina ou ferramenta que faça checkout da branch. Nada em `~/.claude` nem em pasta temporária. |
| Fluxo atual (`bun run gate`) | O teste novo roda dentro de `bun test src scripts`. 29/29 verdes isoladamente; com cópia divergente ele falha (conferido). O gate completo não rodou no container (registro privado do Lovable bloqueado no `bun install`): **rodar localmente antes do merge**. |

## Como medir antes de expandir

1. Escolher 2 tarefas parecidas (ex.: duas rodadas de correção no Q1).
2. Registrar por tarefa: tokens da sessão (painel do Claude Code/Codex), nº de voltas até o
   gate verde, retrabalho apontado na revisão.
3. Uma tarefa com o perfil (`vitalos-ecc-perfil` + a skill indicada), outra sem.
4. Só expandir (outra skill, ou o hook do compact em modo revisado) se houver ganho claro.

## Como desfazer

Reverter o commit desta branch, ou apagar: `.agents/`, `AGENTS.md`, as 9 pastas e o
`ECC_LICENSE.txt` em `.claude/skills/`, `scripts/ecc-skills-integrity.test.ts`, esta pasta
`docs/vitalos/ecc/`, e a linha "vitalos-ecc-perfil" no `CLAUDE.md`. Nada mais depende delas.

## Atualizar a partir do ECC

Não há sincronização automática. Para atualizar: ler o diff do arquivo no ECC, aplicar à
cópia em `.claude/skills/`, copiar para `.agents/skills/`, atualizar o `upstream:` no
frontmatter e rodar `bun run gate`.

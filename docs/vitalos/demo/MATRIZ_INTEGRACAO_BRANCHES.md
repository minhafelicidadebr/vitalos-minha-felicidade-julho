# Matriz de integração das branches · demonstração de 15/12/2026

Este documento classifica as branches do repositório e cada frente de trabalho para montar a demonstração empresarial. A classificação usa ancestralidade (`git rev-list`), equivalência de patch (`git cherry`) e as listas de arquivos alterados.

- **Base da candidata:** `claude/mvp-demo-2026-12-15`.
- **Main:** `68a5b63`.
- **Lovable (projeto "VitalOS - Minha Felicidade - 13.07.2026"):** conectado a `codex/vitalos-experiencias-lovable`, commit `4aeb901`.

## 1. Linhas principais

| Branch | Último commit | Situação |
| --- | --- | --- |
| `main` | `68a5b63` (12/12) | Base de 27/11 com a integração enxuta das skills ECC (PR #89). Ficou 180 commits atrás da linha de trabalho. |
| `codex/vitalos-experiencias-lovable` (PR #88) | `4aeb901` (08/12) | **É a branch que o Lovable usa hoje.** Main de 27/11 mais um commit de 148 arquivos: Academia, CriativaMENTE, Game, Vitrine do Bem Comum, Bem-Estar TV e benefícios para famílias. Não tem migration. |
| `codex/evidencias-transversais` | 14/12 | Linha mais recente. Contém os 176 commits não-AFT da `codex/aft-onda53`. Passa nos 5046 testes, e o typecheck está limpo. Sem PR. |
| `codex/aft-onda53` (PR #90) | `7a3d086` | Igual a `evidencias-transversais` mais os 7 commits da AFT. Tem conflito com a main em `AGENTS.md` e `.agents/skills`. |
| `claude/aft-curadoria` (PR #91, rascunho) | `4a64fe6` | Só a AFT, sobre a main. Inclui a migration `20261215120000_aft_curation.sql`. |
| `claude/mvp-demo-2026-12-15` | ver PR | **Candidata.** Linha mais recente, main e prévia do Game e da CriativaMENTE, **sem nenhuma migration**. |

A pilha `codex/*` de 11–12/12 é uma sequência linear, e cada branch contém a anterior. Os nomes são `central-florencia`, `governanca-florencia`, `biblioteca-florencia`, `mete-tutoria`, `prontidao-ivo`, `cobertura-guias`, `prova-quatro-perfis` e outros. Todas estão contidas em `evidencias-transversais`, que é a ponta da pilha.

## 2. Inventário por funcionalidade (os 183 commits de `codex/aft-onda53` que não estão na main)

| Frente | Commits representativos | Classificação | Decisão para a demo |
| --- | --- | --- | --- |
| Papel efetivo e RBAC empresarial (Onda 0) | `968c63c`…`87628e8`, `3fd4e0d`, `ef3e3bb`, `ea16037`, `a770874` | Na cadeia; PRs #85 e #86 abertos e contidos nela | **A** · incorporado |
| Convites: cancelar e reenviar | `347f6e0`, `3a505ad`, `360f8a1`, `1d6de18`, `42fe5e3`, `7b274c8` | Depende da migration `20261128120000` | **B** · retirado da candidata |
| Correção de segurança do aceite (falha fechada sem JWT) | `360f8a1` | Só existe dentro da migration `20261128120000` | **B** · fica para a migration autorizada |
| Criação atômica de onda com convites | `a8203fe` | Depende da migration `20261209120000` | **B** · retirado; vale o fluxo da main |
| `/ondas` autorizado no servidor | `8ff580d` | Na cadeia | **A** |
| Q5 · síntese do ciclo | `aeff64f`, `ba0aae8`, `0db151a`, `c86ad10`, `8d74255` | Na cadeia | **A** |
| Academia: trilhas Q1–Q5, revisões, Ciência em prática (Radar de Atenção, Plano Se-Então), Meu aprendizado, contexto empresarial, proposta para Agir, práticas rápidas, desafios, mapa de descobertas | `f329e18`…`3b917b1` | Na cadeia | **A** |
| Liderança com visão real | `bc301a9`, `519c3ae`, `66a5e64` | Na cadeia | **A** |
| Devolutiva da equipe (C2) | `6d2ff04` | Na cadeia | **A** |
| Visão geral e mapa da Matriz IFT | `05ab863` | Na cadeia | **A** |
| Central de Implementação | `3d7db96`…`4f95b56`, `bb9c5fd`, `ff5fc2b`, `3e16ecd`, `c0f7900`, `ff881d0`, `1828c78` | Na cadeia | **A**, mas só abre com sessão institucional (ver riscos) |
| FlorêncIA: tutoria, biblioteca editorial, competências, ensaios por perfil, interpretação do Q2 | `915736f`…`f55d37f` | Na cadeia | **A** |
| IVO: cobertura parcial, limites de comparação, passaporte FIB-T | `68fdc31`, `36ed187`, `dfc8554`, `f6029f8`, `4ca78d4` | Na cadeia | **A** |
| Evidência transversal (ESG, copiloto, sinais) | `ec48211`, `937b4a3` | Na cadeia | **A** |
| Q3/Q4 (PERMA+V, VIA-T) | `1ec0af3`, `f129f82`, `ad8f6ed` | Na cadeia; a criação atômica foi retirada | **A** (demo Q3 sintética) |
| Colaborador: práticas de 1, 2 e 5 minutos, ensaio de Kudo, sincronização pessoal | `8b609c6`, `802fdd4` | Na cadeia | **A** |
| Infraestrutura de testes e2e e `scripts/integ-local` | `01aeb0b`, `78366a5`, `b9e5d21`… | Na cadeia | **A** (só ferramenta) |
| Skills ECC (versão Codex) | `428ac11` | **Substituída** pela versão da main (PR #89), que chegou 90 s depois | Mantida a versão da main |
| Documentação de processo, piloto e manual | vários `docs(...)` | Na cadeia | **A** |
| AFT · curadoria da Academia | `ea866cf`…`7a3d086` | No PR #91 | **B** (tem migration); fora da candidata |

## 3. Frentes fora da cadeia e fora da main

| Branch | O que tem | Decisão |
| --- | --- | --- |
| `codex/vitalos-experiencias-lovable` (`4aeb901`) | CriativaMENTE, Game da Felicidade, Vitrine, Bem-Estar TV, benefícios para famílias | **Game e CriativaMENTE** entram numa prévia isolada (`/previa/experiencias`), sem famílias. O restante fica para depois: os 11 arquivos da Academia conflitam com a linha mais recente. |
| `codex/handoff-2026-12-11/workspace-360`, `codex/rede-ift-revisao` | Bem-Estar TV, prévia da Rede IFT | **C** · revisar depois da reunião |
| `feat/q1-nr1-onda2*`, `codex/handoff-2026-12-11/feat-q1-licenca-instrumentos-livre` | Q1 NR-1, ondas 1 e 2 e licença de instrumentos (com migrations) | **B** · fora da demo |
| `feat/game-felicidade`, `codex/handoff-2026-12-11/feat-game-felicidade` | Versões anteriores do Game (com migration) | Substituídas pela versão de `4aeb901` |
| `codex/proposta-isg-v4` (PR #74) | Refino da proposta: IVO, NR-1 e cenas de Brasília | **A** · incorporado (`fa1f02d`) |
| `codex/handoff-2026-12-11/codex-proposta-identidade-institucional` | Identidade institucional da proposta | **A** · incorporado (`f2c802f`) |
| `codex/handoff-2026-12-11/feat-proposta-v3` | Logos de terceiros (Heineken, Oxford, World Wellbeing Movement) | **C** · não incorporado: uso de marca de terceiros exige autorização |
| `codex/handoff-2026-12-11/feat-fibt-*`, `chore-fibt-prod-migration-*` | Controle FIB-T e migrations de produção | **B** · fora da demo |

**Legenda:**
- **A:** sem migration; entra na candidata.
- **B:** depende de migration ou de autorização; fica fora.
- **C:** revisar depois da reunião.

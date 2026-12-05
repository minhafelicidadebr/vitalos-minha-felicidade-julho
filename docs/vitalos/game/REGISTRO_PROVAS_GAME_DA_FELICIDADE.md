# Game da Felicidade — registro de provas (onda 1, local)

Data: 2026-12-04 · Branch: `feat/game-felicidade` (a partir de cce671c) · Sem push.
Todos os números são **demonstrativos**. Nenhum saldo real, publicação ou mudança de banco.

## Percurso comprovado em navegador (app local, Supabase em porta morta)

Academia → Radar de Educar → Lojinha filtrada → volta à Academia.

| Prova | 1024 px | 375 px | 320 px |
| --- | --- | --- | --- |
| Radar mostra "240 de 300 FT coletivos · 80%" e "Faltam 60 FT" | ✅ | ✅ | ✅ |
| "Entender o Game da Felicidade" abre o diálogo | ✅ clique e Enter | ✅ toque | — |
| Diálogo fecha (Esc, X) e devolve foco ao gatilho | ✅ | ✅ fecha pelo X | — |
| CTA leva a `/vitrine?etapa=educar&missao=oficina-musica&de=academia` | ✅ | — | ✅ |
| Lojinha chega com Educar + missão, foco em "Benefícios desta missão", 3 ofertas | ✅ | — | ✅ |
| Campanha familiar "76 de 100 participações" preservada e separada | ✅ | — | ✅ |
| "← Voltar à Academia" abre `/academia#game-radar` com o radar no topo | ✅ | — | — |
| Sem rolagem horizontal | ✅ | ✅ | ✅ |

## Testes

- `src/engine/game/game-radar.test.ts` (8) e `src/app/game/RadarFelicidade.test.tsx` (6): verdes.
- `bun test src` com bun no PATH: 4817 passam, 4 falham. As 4 falhas estão em
  `src/features/guide/Q2DemoWalkthrough.test.tsx`, que não foi tocado; o arquivo passa 8/8
  isolado. Falha por tempo-limite (~1 s) só sob a carga da suíte completa.
- `tsc --noEmit`: limpo.

## Ondas 2–6 (segundo commit)

- **Carrossel de destaques** (`src/app/game/DestaquesCarrossel.tsx`): "1 de 3", anterior/próximo,
  pausar/retomar; pausa com foco ou ponteiro; só aparece na Lojinha sem missão na URL.
  Navegador: em 768 px avança sozinho sem movimento reduzido; pausado, fica parado por 8,5 s;
  com movimento reduzido do A11yProvider começa pausado e não avança.
- **Filtro "Natureza"** (categoria) junto de etapa, missão, busca e destino (quem recebe).
- **Recompensa · simulação** no cadastro do gestor: FT concedido por participação, FT da meta
  coletiva e custo de resgate, validados por `checkRewardConfig` (puro). Nada é gravado.
- **Um caso por etapa** (Mensurar, Educar, Transformar, Evoluir), cada um com o seu limite, na
  explicação do Game. Casos demonstrativos.
- 768 e 1440 px: sem rolagem horizontal.
- Testes focados: 19 verdes. Suíte: 4822 passam; as mesmas 4 falhas por tempo-limite do Q2.

## Ainda não comprovado

Leitor de tela real (apenas papéis e nomes acessíveis verificados por teste); fichas
científicas além de Sailer et al. (2017) — não adicionadas para não inventar referências.

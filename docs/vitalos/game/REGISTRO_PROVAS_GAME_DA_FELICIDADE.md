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

## Fora desta entrega (ondas seguintes)

Carrossel com pausa; filtro por natureza; configuração de recompensa do gestor;
um caso por etapa (Mensurar/Transformar/Evoluir); fichas científicas adicionais;
prova em 768/1440 px, leitor de tela e movimento reduzido.

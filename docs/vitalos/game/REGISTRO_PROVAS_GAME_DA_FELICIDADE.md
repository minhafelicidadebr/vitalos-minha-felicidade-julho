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

## Rodada local de revisão (2026-12-05)

Base verificada: `feat/game-felicidade` em `c20ef3c`; delta desta rodada registrado em commit
local nesta branch, sem push. Os três commits anteriores do Game são `5e8e790`, `cdcc6ff` e
`c20ef3c`, em sequência sobre `cce671c`.

- Carrossel: foco e ponteiro agora são controlados separadamente. A rotação só fica livre
  quando ambos saem; o teste cobre a saída de cada um enquanto o outro permanece ativo.
- Radar: a frase acompanha meta em andamento, meta alcançada, oferta confirmada e entrega
  comprovada. Se a leitura numérica divergir do estado do compromisso, a mensagem declara a
  divergência em vez de afirmar que o alvo foi alcançado ou que falta alcançá-lo.
- FT por participação, FT da meta coletiva e custo de resgate continuam separados e
  demonstrativos. Nenhuma gravação ou saldo real é criado.
- Validação local: 22 testes focados e `tsc --noEmit` passaram. Os testes verificam foco,
  nomes e papéis acessíveis; teclado real e leitor de tela não foram testados nesta rodada.
- A tentativa de inspeção visual local redirecionou `/vitrine` para `/entrar`; sem uma sessão
  autorizada, 375 px e desktop permanecem pendentes nesta rodada. A inspeção anterior anotada
  acima é evidência da rodada anterior, não deve ser atribuída a esta revisão.

O candidato `bf53a2e` contém `cce671c` como ancestral. Seu delta após `cce671c` foi conferido:
8 arquivos de documentação e scripts de integração local (530 inserções e 4 remoções), sem
alterações nos arquivos focados do Game. É uma base candidata para revisão empilhada; requer
alinhamento entre as duas branches antes de qualquer PR. Não foi aberto PR nesta rodada.

### Coordenação de composição

Em 2026-12-05, a sessão responsável pelo CriativaMENTE confirmou que seu checkout está na
branch `codex/academia-hero-ux`, HEAD `69935f0`, e mantém alterações locais em
`src/routes/academia.tsx`, `src/routes/vitrine.tsx`, `src/app/academia/VitrineEditorial.tsx` e
`src/app/academia/family-campaign-demo.ts`. Os commits do Game não foram integrados nesses
arquivos. Próximo passo: aguardar a conclusão dessa frente ou preparar um candidato conjunto
após registrar os dois diffs e acordar a base comum. A branch `integ/academia-composicao-2026-12-02`
contém o candidato `bf53a2e`, ancestral de `cce671c`; permanece uma base plausível para revisão,
sem PR ou integração nesta rodada.

### Suíte completa e classificação das falhas

`bun test ./src`: 4.802 passaram e 27 falharam em 4.829 testes. As 27 falhas estão restritas
a dois arquivos não alterados nesta rodada:

- 4 testes de `src/features/guide/Q2DemoWalkthrough.test.tsx` expiram sob a carga da suíte,
  como relatado antes. O mesmo arquivo passou isolado (8/8) nesta rodada.
- 23 testes de `src/lib/env/environment-preflight.test.ts` falham inclusive isolados (23/34).
  São falhas reproduzíveis no contexto local dos comandos de build e não envolvem os arquivos
  do Game alterados aqui. São achados desta rodada, mas sem evidência de que tenham sido
  introduzidos por esta branch.

Nenhuma falha do Game apareceu na suíte. O typecheck encerrou sem erro. A composição visual a
375 px e desktop segue pendente devido ao redirecionamento da prévia para o login institucional.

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

## Macro-onda local e aceite demonstrativo (2026-12-05)

### Base e configuração da prévia

- HEAD inicial confirmado: `16aa0ae` na branch `feat/game-felicidade`; após esta atualização,
  a documentação registra o aceite desta onda em um commit local subsequente.
- O preflight inicialmente recusou a configuração versionada porque as URLs eram remotas e
  não havia `.env.local`. Foi criado um `.env.local` ignorado pelo Git, apenas para esta
  máquina: `VITALOS_DB_TARGET=local`, endpoints Supabase em `127.0.0.1`, e origem do portão
  demonstrativo limitada a `http://127.0.0.1:8097`. O verificador da sessão não foi registrado
  neste documento.
- `bun run preflight --runtime=local --db=local`: aprovado (`runtime=local`, `banco=local`,
  `projeto=(local)`). `bun run dev:checked -- --host 127.0.0.1 --port 8097` subiu a prévia.
  Não iniciei Supabase, não conectei a banco e não executei migrations nem seeds.
- A sessão foi aberta pelo portão oficial da demonstração com dados fictícios; não foi feito
  bypass da autenticação institucional. A aba local ficou aberta em `/vitrine#game-radar`.

### Provas de aceite

- Responsividade: navegador em 375 × 812 e 1440 × 900. O radar, o carrossel e os cards da
  Lojinha couberam na tela; `documentElement.scrollWidth`/`body.scrollWidth` ficaram abaixo da
  largura do viewport (sem rolagem horizontal).
- Carrossel: três destaques e navegação manual confirmados. Ao ligar “Reduzir movimento” na
  acessibilidade, o botão mudou para “Retomar destaques”; após 8,5 segundos o destaque permaneceu
  no mesmo item. A preferência foi restaurada ao estado desligado ao final.
- Teclado e foco: Enter ativou “Próximo destaque” e “Entender o Game”; o foco visível teve
  outline `solid`. Escape fechou o diálogo e devolveu o foco a “Entender o Game da Felicidade”.
- Leitura: a árvore de acessibilidade expôs estado demonstrativo, 240/300 FT coletivos (80%),
  unidade e mensagem “Faltam 60 FT”; a explicação preservou o limite da fonte Sailer et al.
  A recompensa simulada exibiu em itens separados 10 FT por participação, meta coletiva de
  300 FT e custo de resgate 0. A revisão gerou um rascunho visível nesta visita; nada foi salvo.
- Sem leitor de tela real nesta rodada. O console exibiu avisos de hidratação associados ao
  atributo `cz-shortcut-listen` injetado no `<body>` pelo navegador; essa observação não foi
  reproduzida em um navegador sem extensões e não foi atribuída aos componentes do Game.

### Delta e encaixe

O delta do Game nesta branch permanece: commits `5e8e790`, `cdcc6ff`, `c20ef3c`, `fe7d7b1`,
`16aa0ae` e `60836d2` (radar e Lojinha; correção de foco/ponteiro e microcopy; registros de
coordenação e aceite local).
Os pontos de encaixe são `src/routes/academia.tsx`, `src/routes/vitrine.tsx`,
`src/app/academia/VitrineEditorial.tsx` e `src/app/academia/family-campaign-demo.ts`; pertencem
à rodada conjunta do CriativaMENTE. Esta branch já contém a primeira composição do Game nesses
arquivos, derivada dos três commits originais; ela ainda não foi reconciliada com as alterações
locais da outra frente. A integração deve ocorrer após concluir a composição e registrar ambos
os diffs, tomando `cce671c` como ancestral comum e avaliando `bf53a2e` na branch
`integ/academia-composicao-2026-12-02` como base candidata.

Na devolutiva após esta onda, a sessão do CriativaMENTE confirmou o fechamento do Game em
`60836d2` e refinou os critérios de encaixe: a Academia preserva as entradas das jornadas Q1/Q2;
a Lojinha mantém o fluxo de rascunho de benefício do CriativaMENTE junto com o radar, os filtros
por missão e a campanha do Game. Os quatro arquivos continuam com alterações locais no checkout
do CriativaMENTE; nenhum merge foi feito. A validação no navegador da jornada Q1/Q2 dessa frente
segue pendente, assim como a composição conjunta dos dois diffs.

## Metodologia da Lojinha, rodada local de 2026-12-05

Base conferida: `feat/game-felicidade` em `f9f46ae`. A decisão foi combinar uma
explicação curta, três entradas por destino e uma janela sob demanda. Texto
isolado não oferece uma ação. Uma visita guiada adicionaria etapas. Materiais
externos funcionam como consulta. Economia persistente extrapola o piloto.

Arquivos da rodada:

- `src/app/game/LojinhaMetodologia.tsx`: entradas por destino, escolha de setor,
  janela de regras, princípios e exercício de interpretação da meta.
- `src/app/game/lojinha-experiencias.ts`: 14 opções fictícias, seis temas de
  bem-estar e dois exemplos de missão setorial.
- `src/app/game/LojinhaExperienciasDemo.tsx`: catálogo filtrável e estados de
  seleção e vazio, com contagem e foco no título.
- `lojinha-metodologia.local.html`, `lojinha-metodologia.vite.mts` e
  `src/app/game/lojinha-metodologia.local.tsx`: prévia independente do
  roteador institucional. Para iniciar no checkout, execute
  `node node_modules/vite/bin/vite.js --config lojinha-metodologia.vite.mts`
  e abra `http://127.0.0.1:8098/lojinha-metodologia.local.html`.

Provas: typecheck e 22 testes existentes do Game passaram. A prévia no
navegador do app mostrou 14 experiências. Enter ativou “Pra equipe”,
filtrou para quatro itens e focou o título. Operações exibiu a missão de
interrupções. Limpar restaurou os 14 itens. Enter abriu a janela, Espaço
respondeu à checagem e Escape devolveu o foco ao botão. Larguras reais
observadas de 500 e 1920 px sem rolagem horizontal. O navegador do app
aplicou um mínimo de 500 px ao pedido de 375 px. Os testes existentes
cobrem a redução de movimento no carrossel. O novo fluxo ainda requer
prova visual a 375 px, leitor de tela e checagem com participantes.

Encaixe do CriativaMENTE: montar `LojinhaMetodologia` logo após a faixa
de abertura em `VitrineEditorial.tsx`, antes do radar. Ligar
`onExplorar` ao catálogo com pessoa → Cuidar de mim, equipe → Cuidar de
nós e comunidade → Cuidar da sociedade. Preservar a opção existente
Cuidar de alguém no catálogo, os filtros existentes e o rascunho de
benefício. Manter setor separado do destino. Preservar a navegação e o
foco na composição com as rotas da Academia e da Lojinha. A prévia usa
filtros em memória. Navegação de volta com filtros e radar na nova
composição precisam de prova na rota integrada. Os quatro arquivos de
composição permanecem sob responsabilidade daquela frente.

Os materiais baixáveis ainda precisam ser produzidos e revisados.
A apresentação de 15 slides e a estrutura editorial do PDF estão
especificadas na conversa. Os estados operacionais, o resgate e as
recompensas reais exigem validação própria. A referência editorial de
Sailer et al. permanece limitada à mecânica e à motivação.

# Auditoria da Visão Geral e da navegação do Colaborador · 15/12/2026

**Base:** a candidata `claude/mvp-demo-2026-12-15`, comparada com a versão publicada no Lovable, `codex/vitalos-experiencias-lovable` (`4aeb901`).

**Ambiente da verificação:**
- servidor local inerte, sem banco e sem credenciais;
- entrada pelo CTA "Explorar demonstração" com uma senha de teste local;
- perfil Colaborador, pack Empresa.

**Capturas:** `capturas/colaborador/`, geradas com Chrome headless local em quatro tamanhos:
- `antes-*`: o layout antigo, igual ao que está publicado;
- `depois-*`: a versão consolidada, em 1366×768, 1920×1080, 768 e 360 px, mais a página inteira em 1366.

---

## Parte 1 · A Visão Geral do Colaborador

### 1. Que componente renderiza a tela

A rota é `src/routes/colaborador.tsx`, que monta `ColaboradorDashboard` (`src/app/dashboards/colaborador/ColaboradorDashboard.tsx`). O componente decide o que mostrar por meio de `DashboardSession`:

- **Sem conta institucional** (o caso da demonstração): renderiza `DemoColaboradorDashboard`. Esse é o layout antigo que a fundadora viu, com cartões empilhados em `max-w-3xl`:
  - check-in (Difícil, Ok, Bem, Ótimo, Incrível);
  - Pulse, dicas, Missões vivas, Kudos, Conquistas;
  - Temporada Fundação Segura;
  - cartão "FlorescerIA mockada · Bloco 12";
  - atalhos.
- **Com conta institucional real:** renderiza `RealColaboradorDashboard`, que usa os componentes novos:
  - `InstitutionalMap` (com `DashboardCycle` e `MeteMapCard`);
  - `LearningMoment` (práticas de 1, 2 e 5 minutos, com `PracticePair`);
  - `DiscoveryMap`;
  - `MeuAprendizadoCard`.

**Conclusão:** a demonstração nunca mostra os componentes novos. Isso vale para a versão publicada e também para a candidata antes desta correção.

### 2. Qual SHA está publicado

`4aeb901958f276e427b0f0f583e043e3c27ac452`, na branch `codex/vitalos-experiencias-lovable`. Confirmei pelo conector do Lovable (`latest_commit_sha`) e pelo `git ls-remote`.

### 3. O que falta na versão publicada

Os arquivos abaixo **não existem** em `4aeb901` nem na `main`. Existem só na linha mais recente, que é a base da candidata:
- `LearningMoment.tsx`;
- `DiscoveryMap.tsx`;
- `PracticePair.tsx`;
- `MeteMapCard.tsx`;
- `MeuAprendizadoCard`.

`AftHighlight.tsx` existe só em `claude/aft-curadoria` (PR #91). Ele depende de migration e fica atrás de uma capacidade desligada, por isso está fora da demonstração.

### 4. O que existe mas fica oculto

Na candidata, sem esta correção, o layout novo está implementado mas aparece só para conta real. A demonstração não tem conta real, então ele nunca aparece nela.

Também ficam ocultos para o Colaborador, por permissão, e isso está correto:
- Prioridades, Plano de Ação e Síntese;
- tudo em Provar;
- quase todo o Estratégico;
- Domínio B (SST, Matriz NR-1, Drivers).

### 5. O que precisava entrar na demonstração

Os quatro componentes locais:
- `LearningMoment`;
- `DiscoveryMap`, com conta fictícia e marcas salvas só no navegador;
- `MeuAprendizadoCard`;
- `MeteMapCard`, sem operação, mostrando as quatro etapas como "Disponível".

`DashboardCycle` e `InstitutionalMap` ficaram de fora: dependem da Central no servidor e de conta institucional.

### 6. O layout novo foi implementado ou é só proposta?

Estava implementado só para a conta real. Agora está **integrado à demonstração** no commit `5c89b41`:
- **Hero:** saudação e IVO coletivo, com a FlorêncIA ao lado como guia ("Três passos para hoje").
- **Mapa da Matriz IFT:** ocupa a largura toda.
- **Coluna principal:** a educação é a protagonista:
  - Quanto tempo você tem? (1, 2 e 5 minutos);
  - Sua Academia e Meu aprendizado;
  - Mapa de Descobertas (palestras TED, só como link);
  - Missões.
- **Coluna lateral:** check-in, Pulse, Conquistas, Kudos, dicas, Temporada e atalhos.
- **Sai** o cartão "FlorescerIA mockada · Bloco 12".
- **Rodapé:** "MVP mock-first em construção" virou "Instituto Felicidade para Todos".

**O que não mudou:**
- `RealColaboradorDashboard`, as autorizações e o portão da demonstração;
- nada é gravado no servidor: o check-in, os Kudos e a Academia na demo continuam locais.

**Verificação:** 5039 testes passam, `tsc` sem erros, build verde. Capturas em 1366, 1920, 768 e 360 px; no celular, a navegação de baixo e o empilhamento funcionam.

---

## Parte 2 · Inventário da navegação do Colaborador

**Fonte:**
- `NAV_GROUPS` e `NAV_ROUTES` em `src/app/shell/AppShell.tsx`;
- `navigation` em `src/domain/packs/enterprise/enterprise.pack.json`;
- o filtro por papel, `navForRole` em `src/engine/rbac/rbac.ts`.

Cada rota foi aberta no navegador com o perfil Colaborador. A coluna "Funciona na demo" registra o que a página mostrou.

| Menu | Item | Rota | Funciona na demo | Adequado ao Colaborador | Recomendação |
| --- | --- | --- | --- | --- | --- |
| — | Visão Geral | `/colaborador` | Sim (agora consolidada) | Sim | Manter |
| Medir | Onda Ativa | `/onda` | Sim, como participante | Sim | Manter |
| Medir | IVO | `/ivo` | **Mostra "Por que a pontuação está indisponível?"** (ver o risco R1) | Parcial: é um índice coletivo | Manter e corrigir R1 |
| Medir | Q3 PERMA+V · demonstração | `/q3-demo` | Sim (TechCorp fictícia) | Fraco: é uma demo técnica | Mudar: tirar do menu do Colaborador |
| Medir | Pulses | `/pulse` | Sim | Sim | Manter |
| Medir | Espelho Vivo | `/espelho` | Sim (trilho pessoal e privado) | Sim | Manter |
| Medir | Cronograma | `/temporada` | Sim | Médio: é visão de gestão | Mudar: levar para Evoluir |
| Agir | Devolutiva da Onda | `/devolutiva` | **Mostra a pontuação indisponível** (R1) | Sim | Manter e corrigir R1 |
| Agir | Missões | `/missoes` | Sim | Sim | Manter |
| Agir | Reconhecimento | `/reconhecimento` | Sim | Sim | Manter |
| Agir | Vitrine do Bem-Comum | `/vitrine` | Sim | Sim | Manter |
| Estratégico | Mapa de Forças | `/viat` | Sim | Sim, mas é o **único item** do menu para este perfil | Mudar: mover para Meu bem-estar |
| Comunidade | Academia do Florescimento | `/academia` | Sim | **Proposta de valor principal**, hoje escondida em Comunidade | Mudar: promover a menu próprio |
| Comunidade | Revisão Espaçada | `/revisar` | Sim | Sim | Mudar: levar para Aprender |
| Comunidade | Diário de Prática | `/diario` | Sim | Sim | Mudar: levar para Aprender |
| Comunidade | Loop Vivo da Semana | `/loop-vivo` | Sim | Sim | Mudar: levar para Aprender |
| Comunidade | Prioridades e medidas | `/expedicao` | Sim | Médio: o nome confunde com Prioridades da gestão | Mudar o rótulo para "Desafios da equipe" |
| Comunidade | Diploma Vivo | `/diploma` | Sim | Sim | Mudar: levar para Aprender ou Evoluir |
| Comunidade | Embaixadorias | `/embaixadorias` | Sim | Sim | Manter |
| Comunidade | FlorescerIA | `/copilota` | Sim (Flora, só agregados, fontes citadas) | Sim | Manter e renomear para FlorêncIA |
| Confiança | Metodologia | `/metodologia` | Sim | Sim | Manter |
| Confiança | Privacidade & IA | `/privacidade` | Sim | Sim | Manter |
| Confiança | Acesso & Escopos | `/acesso` | Sim | **Fraco:** é o contrato RBAC, conteúdo técnico e administrativo | Mudar: tirar do Colaborador |
| (fora de grupo) | Configurações | sem rota em `NAV_ROUTES` | Não é renderizado; `/configuracoes` dá 404 | — | Sem efeito visível; limpar o pack depois |

**Fora do menu, mas presente:**
- **Ciência em prática** (`/academia/ciencia`): só se chega pela Academia, pela Visão Geral ("Meu aprendizado") ou pelo mapa da Matriz IFT.
- **Prévia do Game e da CriativaMENTE** (`/previa/experiencias`): só pela URL, de propósito.

**Achados:**
- Nenhum item visível leva a erro.
- Nenhum recurso administrativo dá acesso a dados. O que existe é **Acesso & Escopos**, que expõe documentação técnica de RBAC a quem não precisa dela.
- O Q3 técnico também aparece no menu do Colaborador.
- **Estratégico** fica com um item só para este perfil.
- **Academia** está escondida dentro de Comunidade, apesar de ser a proposta de valor principal para o Colaborador.

### Riscos encontrados

**R1 · IVO com pontuação indisponível na demonstração.**
- **O que acontece:** a massa fictícia (`src/mocks/ivo-mock.ts`) tem um pilar da lente Organização com n=3. O k-anonimato o oculta, e a proteção de cobertura parcial (`36ed187`) então bloqueia a nota em `/ivo` e em `/devolutiva`.
- **Inconsistência:** a Visão Geral do Colaborador e o painel do RH continuam mostrando "618 · Organização Saudável", porque não passam por essa proteção.
- **Na reunião:** quem abrir o IVO verá a explicação de cobertura, não o radar.
- **Decisões possíveis, que cabem à fundadora:**
  1. **(a)** completar a massa fictícia com n≥5 nesse pilar. A nota passa a aparecer de forma legítima em todo lugar. O k-anonimato continua demonstrado no heatmap do RH, na linha "Sul · Turno Noturno".
  2. **(b)** aplicar a mesma proteção à Visão Geral e ao RH. Fica coerente, mas a demonstração perde a nota.
- **Recomendação:** (a). Não alterei porque a mudança mexe na proteção do IVO.

**R2 · A Central pede conta institucional** (já registrado em `AUDITORIA_DEMONSTRACAO_20261215.md`).

---

## Parte 3 · Comparação entre branches (foco no Colaborador)

| Recurso | Publicada `4aeb901` | `main` | Candidata | `codex/aft-onda53` | `claude/aft-curadoria` |
| --- | --- | --- | --- | --- | --- |
| Práticas de 1, 2 e 5 minutos (`LearningMoment`) | Não | Não | **Sim, e agora também na demo** | Sim (só conta real) | Não |
| Mapa de Descobertas | Não | Não | **Sim, na demo** | Sim (só conta real) | Não |
| Ciência em prática e Meu aprendizado | Não | Não | **Sim** | Sim | Não |
| Mapa da Matriz IFT na Visão Geral | Não | Não | **Sim, na demo** | Sim (só conta real) | Não |
| FlorêncIA (copiloto, tutoria e biblioteca) | Copiloto | Copiloto | **Copiloto, tutoria e biblioteca** | Sim | Não |
| Game da Felicidade | Dentro da Academia | Não | Prévia isolada | Não | Não |
| CriativaMENTE | Em `/lab` | Não | Prévia isolada | Não | Não |
| Kudos, conquistas e missões | Sim | Sim | Sim | Sim | Sim |
| Curadoria AFT (`AftHighlight`) | Não | Não | Não | Sim (com migration) | Sim (com migration, capacidade desligada) |

---

## Parte 4 · Arquitetura de navegação: parecer

| Critério | A (atual) | B (Matriz IFT literal) | C (orientada à pessoa) |
| --- | --- | --- | --- |
| Menus no topo | 6 | 7 | 7 |
| Itens do Colaborador | 23 | 23 | 23 |
| Clareza para o Colaborador | Baixa: "Estratégico" com um item, Academia escondida | Média: os verbos da Matriz são de gestão | **Alta:** fala a língua da pessoa |
| Compatível com a Matriz IFT | Fraca | **Literal** | Boa: Meu bem-estar ≈ Mensurar, Aprender ≈ Educar, Agir ≈ Transformar, Evoluir = Evoluir |
| Serve para os outros perfis | É a atual | Sim | Sim, com **rótulos por papel** |
| Celular | A barra de baixo já mostra Início, Medir, Agir e Menu | Igual | Igual |
| Risco antes da reunião | Nenhum | Médio | Médio |

**Parecer: C, implementado como um único conjunto de grupos com rótulo por papel.**
- Os ids dos grupos continuam os mesmos (`medir`, `agir`, `comunidade`…). As autorizações também: o filtro por papel continua sendo `navForRole` sobre `pack.navigation`.
- Muda só o **rótulo exibido** por papel. Para o Colaborador:
  - Medir → "Meu bem-estar";
  - Comunidade → "Aprender";
  - um grupo "Evoluir" reúne Diploma, Cronograma e Mapa de Forças.
- O mapa da Matriz IFT na Visão Geral continua mostrando a correspondência com Mensurar, Educar, Transformar e Evoluir. Assim B fica legível sem virar menu.
- A regra de autorização não é duplicada: um item continua tendo um único dono.

**Não recomendo mudar o menu antes da apresentação.** O ganho é real, mas mexe no `AppShell`, que é compartilhado por todos os perfis e editado também pelo Lovable. Para a reunião bastam a Visão Geral consolidada e o roteiro, que entra pela Academia.

---

## Parte 5 · Pedagogia: o que existe e o que falta

| Elemento | Situação |
| --- | --- |
| Aprendizagem de 1, 2 e 5 minutos | **Implementado** (`LearningMoment`, `quick-practices`), agora também na demo |
| Ciência em prática (Radar de Atenção, Plano Se-Então) | **Implementado** (`/academia/ciencia`) |
| Revisão espaçada, diário, loop da semana, diploma | **Implementado** |
| Mapa de Descobertas com palestras TED | **Implementado só com link.** Não há vídeo embutido nem licença. Embutir TED depende de autorização de licença. |
| Artigos vivos | **Parcial:** os estudos de Ciência em prática já funcionam assim. Um catálogo editorial de artigos é conceitual. |
| Tutoria da FlorêncIA | **Implementada** (biblioteca e tutoria por perfil, sem modelo externo na demo) |
| Missões e reconhecimento | **Implementado**, sem ligação com desempenho |
| Curadoria AFT | **Depende de integração:** PR #91 e uma migration autorizada |

---

## Parte 6 · O que fica para depois da reunião

1. Decidir sobre o R1, a cobertura do IVO na demonstração.
2. Rótulos de menu por papel (proposta C), numa branch própria, coordenada com o Lovable por causa do `AppShell`.
3. Tirar "Acesso & Escopos" e "Q3 · demonstração" do menu do Colaborador.
4. Renomear "FlorescerIA" para "FlorêncIA" na navegação.

---

## Parte 7 · Correções aprovadas pela fundadora (15/12) e jornada final

### IVO: massa fictícia completa

- **Como era:** o pilar "Inclusão & Equidade" do ciclo T1-2026 tinha n=3, abaixo do k-anonimato. O "618" **vinha do motor oficial**, mas com esse pilar imputado como neutro. Por isso `/ivo` e a Devolutiva bloqueavam a nota.
- **O que mudou:** o pilar agora tem n=40, coerente com os 38 do ciclo anterior, e a mesma média. A cobertura fica completa, 16 de 16 pilares.
- **Novo resultado pelo motor oficial:**
  - IVO: **627 · Organização Saudável**, +59 em relação a T4-2025 (568);
  - lente Organização: 615.
- **Valores fixos alinhados a 627 e +59:**
  - série da Direção e carteira da Holding (`executivo-mock.ts`);
  - Selo (`relatorios-mock.ts`);
  - mensagem da FlorescerIA (`floresceria-mock.ts`);
  - números ilustrativos da página inicial (`landing-copy.ts`).
- **Coerência conferida:**
  - mostram 627 e +59: a Visão Geral do Colaborador, `/ivo`, a Devolutiva, o RH, a Direção e o Selo;
  - a Liderança mostra o IVO **da própria equipe**, 645 com 7 de 8 respondentes. É outro escopo, como esperado.
- **Cobertura parcial preservada como cenário separado:**
  - `ivoCurrentCycleCoberturaParcial` repete o ciclo com o pilar em n=3;
  - os testes de cobertura insuficiente (`index-coverage.test.ts`, `SimulationLimit.test.tsx`) agora usam esse cenário;
  - um teste novo garante que a massa da demonstração é completa e comparável e que o cenário parcial continua bloqueado.

### Navegação (baixo risco, antes da reunião)

- **Academia:** o Colaborador ganhou um atalho "Academia" no topo e na barra do celular. É só destaque de um item que ele já podia ver: nenhuma permissão nova.
- **Itens técnicos removidos do Colaborador:**
  - "Acesso & Escopos" foi tirado dos papéis do Colaborador;
  - "Q3 · demonstração" também.
  - Isso só restringe acesso, nunca amplia.
- **Cabeçalho:** ficou mais compacto. Em 1366 px nenhum perfil tem mais rolagem horizontal; antes, o do RH transbordava 26 px.
- **Limite conhecido:** em 1280 px o cabeçalho do RH ainda passa 16 px da tela.

### Jornada final

- **Entrada:** pelo CTA, com a senha de teste. O diálogo foi conferido no navegador; nas capturas automáticas a sessão é aberta pela mesma API.
- **Telas:** 15 capturas em `capturas/jornada-final/`, com troca de perfil entre Colaborador, Líder, CHRO e C-Level.
- **Tamanhos:** 1366, 1920, 768 e 360 px, todos sem rolagem horizontal.
- **Verificação:** 5040 testes passam, `tsc` sem erros, build verde, `parity` OK.

---

## Parte 8 · Menu por papel e Cine TED (aprovados pela fundadora em 15/12)

### Menu do Colaborador (alternativa C)

- **Fonte:** a Parte 4 desta auditoria. Não encontrei no repositório orientações do Codex sobre os textos do menu.
- **Grupos do Colaborador:** Meu bem-estar · Agir · Aprender · Evoluir · Confiança. O atalho separado **Academia** saiu em 15/12, a pedido da fundadora: a Academia da Felicidade abre o grupo Aprender e, no celular, a aba Aprender leva direto a ela.
  - Evoluir reúne Cronograma, Diploma Vivo e Mapa de Forças.
  - Aprender abre pela Academia.
- **Rótulos de itens:** "Prioridades e medidas" passa a "Desafios da equipe", e "FlorescerIA" passa a "FlorêncIA". As duas mudanças valem só para o Colaborador.
- **Escopo:**
  - mudou só a apresentação, em `src/app/shell/nav-groups-by-role.ts`;
  - as rotas, `navForRole` e o pack continuam iguais;
  - os demais papéis mantêm o menu de gestão.
  - Testes: `nav-groups-by-role.test.ts`.

### Cine TED (protótipo)

- **O que tem:** no Mapa de Descobertas, cada palestra tem a capa oficial, tirada do oEmbed do TED, e abre o player oficial `embed.ted.com` numa janela própria.
- **Percurso:**
  1. pergunta para levar ao vídeo;
  2. o que observar;
  3. prática, com uma frase opcional que não é salva.
- Não há nota nem pontos por acerto.
- **Crédito ao TED** em cada janela, com o aviso de que é um protótipo de demonstração e de que o uso comercial exige licença do TED.
- **Sem internet:** fica o fundo da marca com o tema, e o link para o site do TED.

### Academia da Felicidade e faixa de abertura (15/12)

- **Novo nome:** "Academia do Florescimento" passou a se chamar **Academia da Felicidade** em todos os perfis. A mudança vale para o pack, o menu, a página, o Diploma Vivo, o consultor e a Voz Segura.
- **Título da página:** continua "Academia Viva 2.0" (a edição), com a linha "Programa VitalOS · Academia da Felicidade" acima.
- **Faixa de abertura:**
  - a imagem é a cena cinematográfica do acervo da marca, a mesma das inovações educacionais da landing, gerada para o VitalOS;
  - recorte de 1600×640 px em WebP, com cerca de 100 KB;
  - um véu escuro mantém o título legível nos temas claro e escuro;
  - é estática e não tem animação.

### Cine TED no menu Aprender (15/12)

- **Onde fica:** o item "Cine TED" vem logo depois da Academia da Felicidade, no topo e na gaveta do celular.
- **O que faz:** leva a `/academia#cine-ted`, abre o Mapa de Descobertas e põe o foco nele.
- **O que não muda:** não há rota nova nem permissão nova. O item só aparece para o Colaborador e só quando a Academia já está visível para ele (`withSectionLinks`, em `nav-groups-by-role.ts`).
- **Aviso de protótipo:** o aviso e o crédito ao TED continuam em cada janela do player.

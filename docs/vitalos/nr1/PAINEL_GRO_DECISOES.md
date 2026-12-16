# Painel do Ciclo GRO — registro de decisões (P0 → P2)

> Data: 2026-12-16 · Branch: `feat/painel-ciclo-gro` (a partir de `feat/q1-gro-arvore-onda1` @ 00a173e)
> Referência espelhada: painel `/playbook-nr1/app` do app Felicidade para Todos (layout e interação;
> nenhum dado, constante, número fixo ou `@ts-nocheck` foi trazido).
> Estado: decisões REVISÁVEIS até a fundadora confirmar (D0.2 em especial). Nada aqui foi publicado,
> migrado ou enviado ao Lovable.

## Método

Cada folha de decisão passou por Tree of Thoughts: três alternativas, notas 0–5 em seis critérios
(**F** fidelidade ao layout, **D** doutrina I1–I10, **R** reuso do que já existe, **A** aderência ao
Guia MTE e à árvore G-M, **P** valor pedagógico, **C** custo — 5 = barato), poda de toda alternativa
com D < 5 ou média < 3,5, escolha da maior média restante. A doutrina não é critério negociável: D < 5
elimina mesmo com média alta.

## Invariantes que o painel obedece (I1–I10)

| Id | Regra | Onde se prova |
| --- | --- | --- |
| I1 | Recorte n < 5 = "protegido": sem valor, cor ou tooltip com n | `painel-gro.contract.ts` (estado `protegido` sem campo de valor, schema estrito) + teste |
| I2 | Total nunca permite deduzir recorte protegido; uma partição por publicação | adesão usa `publishCoverage` (regra T de retenção do total) + teste |
| I3 | Evento sentinela sem número nenhum | painel não expõe triagem; alertas (bloco 12) ficam "a fazer" |
| I4 | n = pessoas distintas; nunca somar n entre dimensões; adesão em faixa até o encerramento | `faixaDeAdesao` + teste "fatores contam dimensões distintas, não pessoas" |
| I5 | Todo número vem de função de servidor com teste; demo só com selo "Demonstração" | `loadPainelGro` / `loadPainelGroDemo` + teste de origem estática |
| I6 | "triangulado", "assinado", "histórico íntegro", "benchmark" só com lastro real; nunca "conforme MTE"/"blindagem" | teste de vocabulário sobre `painel-copy.ts` |
| I7 | Questionário = rastreio; risco do inventário exige triangulação e assinatura do RT | KPI de fatores só conta inventário com assinatura `rt` |
| I8 | Ação mira a organização do trabalho | copy dos blocos e do roteiro |
| I9 | Recomendação de driver mostra versão da matriz e aviso orientativo | bloco 11 fica "a fazer" até M6/M1; quando existir, exige `matrixVersion` |
| I10 | Nada de push, merge ou migration sem ok | só commits locais nesta branch |

---

## P0 — decisões de fundação

### D0.1 · Quem vê e quem edita

| Alt. | Descrição | F | D | R | A | P | C | Média | Resultado |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a | Todos os papéis de gestão veem e editam | 5 | 2 | 4 | 2 | 3 | 5 | — | podada (D) |
| b | RH_ADMIN e SST_PROFISSIONAL **designado no ciclo** editam; CHRO/C-level só leitura; colaborador nunca | 5 | 5 | 5 | 5 | 4 | 4 | 4,7 | **escolhida** |
| c | Só SST designado vê o painel | 3 | 5 | 4 | 4 | 3 | 5 | 4,0 | descartada (RH conduz o ciclo; perde a visão de gestão) |

**Escolha (b).** Implementação desta etapa:
- Fronteira de experiência: item de navegação `nr1_painel` no pack com `roles: [RH_ADMIN, CHRO, C_LEVEL, SST_PROFISSIONAL]`; a rota `/nr1/painel` fica guardada pelo `route-policy` (colaborador, liderança e CIPA não entram).
- Fronteira de dado: `loadPainelGro` reusa `authorizeQ1Access` (organização da sessão, módulo Q1, designação do SST no ciclo). **RH e SST designado** recebem o painel.
- **Pendente de ok:** leitura para CHRO/C-level exige um papel novo na autorização do servidor (hoje `Q1_PROFILE_ROLE` só mapeia COLABORADOR, LIDER_EQUIPE, RH_ADMIN e SST_PROFISSIONAL). Abrir permissão nova é decisão de produto e de privacidade (mesma regra aplicada à CIPA na Onda 2). Nesta etapa CHRO/C-level veem o item no menu, mas o servidor responde "não disponível para o seu papel" com estado de recusa honesto. Fechar exige o ok da fundadora e um teste de contrato de chaves para o novo papel.

### D0.2 · Régua dos drivers (REVISÁVEL — aguarda a fundadora)

| Alt. | Descrição | F | D | R | A | P | C | Média | Resultado |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a | 16 drivers do Playbook 2.0 como régua de risco | 5 | 2 | 2 | 2 | 4 | 3 | — | podada (D: licença CC BY-NC-ND, GOV-01; régua de risco não pode ser material de terceiros não verificado) |
| b | 12 drivers canônicos do `crosswalk-engine` como régua; os 16 do Playbook 2.0 só como **orientações** de ação (Educar/Transformar), sem pontuação | 4 | 5 | 5 | 5 | 4 | 4 | 4,5 | **escolhida** |
| c | Sem drivers no painel; só dimensões COPSOQ | 2 | 5 | 4 | 4 | 2 | 5 | 3,7 | descartada (perde a ponte risco → ação, que é o coração do bloco 9) |

**Escolha (b).** A matriz é o `NR1_CROSSWALK` (12 drivers). Nesta etapa os blocos de driver (9 e 11) ficam no lugar, em estado "a fazer", com a folha que os libera; quando entrarem, mostram a versão da matriz e o aviso orientativo (I9). Os 16 do Playbook não são lidos nem copiados nesta tarefa (regra 3 do Evidence Registry).

### D0.3 · Rota e subrotas

| Alt. | Descrição | F | D | R | A | P | C | Média | Resultado |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a | Rotas novas `/nr1/painel/*` reimplementando cada módulo | 5 | 4 | 1 | 4 | 4 | 1 | — | podada (D: duplicaria telas com regra de privacidade já provada) |
| b | `/nr1/painel` (arquivo `src/routes/nr1_.painel.tsx`, padrão de `nr1_.gro.tsx`); os 14 itens apontam para rotas que já existem; módulo ainda inexistente abre `/nr1/painel?modulo=<id>` com o estado "a fazer" e a folha que o libera | 4 | 5 | 5 | 5 | 5 | 4 | 4,7 | **escolhida** |
| c | Layout aninhado que envolve as rotas existentes | 5 | 5 | 3 | 5 | 4 | 2 | 4,0 | descartada (mexe em ~10 rotas do Lovable; risco de sincronização) |

**Mapa dos 14 itens** (fonte: `src/domain/nr1/painel-copy.ts`):

| Fase | Item | Destino |
| --- | --- | --- |
| 01 Visão & Diagnóstico | Visão geral | `/nr1/painel` |
| | Empresa | `/nr1/gro` (ficha de abertura, G1) |
| | Unidades & GHE | `/inventario-q1-rascunho` (cadastro de grupos e recortes) |
| | Ciclos de escuta | `/ondas` |
| 02 Análise Técnica (GRO) | Trabalho real (AEP) | a fazer · folha 5.1 · G7 |
| | Ergonomia (AET) | a fazer · folha 5.2 · G7 |
| | Matriz de riscos | `/plano-nr1` |
| | Critérios de risco | `/nr1/gro` (documento de critérios, M1) |
| 03 Ação & Evidência (PGR) | Medidas de controle | `/plano-nr1` |
| | Plano de ação | `/plano-acao` |
| | Documentos | `/nr1/gro` (versões, assinaturas) |
| | Governança & LGPD | `/privacidade` (consentimento, k-anonimato) |
| 04 Cultura & Inteligência | Trilhas de trabalho saudável | `/drivers` |
| | Copiloto | `/copiloto` |

Diferença intencional: os módulos que já existem mantêm o próprio cabeçalho e "voltar"; a trilha
"Voltar / Painel / módulo" aparece nos módulos internos ao painel (os "a fazer"). Motivo: não editar
~10 telas sincronizadas com o Lovable nesta fatia.

### D0.4 · Modo demonstração

| Alt. | Descrição | F | D | R | A | P | C | Média | Resultado |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a | Constantes de demo na tela (como a referência) | 5 | 1 | 3 | 2 | 3 | 5 | — | podada (D: I5) |
| b | Fixture sintética servida pelo **mesmo contrato** (`PainelGroView`, validado por zod), montada pelos mesmos motores, com `modo: "demonstracao"` e selo "Demonstração" em cada bloco | 5 | 5 | 5 | 5 | 5 | 4 | 4,8 | **escolhida** |
| c | Sem demo: painel vazio fora de sessão real | 2 | 5 | 4 | 4 | 2 | 5 | 3,7 | descartada (perde o valor de apresentação e as capturas de paridade) |

A fixture vive em `src/lib/nr1/painel-gro.demo.ts` e é o ÚNICO módulo do painel que importa a base
sintética. Um teste estático garante que o caminho real (`painel-gro.server.ts`) não a importa.

---

## P1 — casca

### D1.1 · Onde moram os 14 itens e as cores das fases

| Alt. | Descrição | F | D | R | A | P | C | Média | Resultado |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a | Itens e hex dentro do componente (como a referência) | 5 | 3 | 2 | 3 | 3 | 5 | — | podada (D: regra "zero label hardcoded" e "nunca hex em componente") |
| b | Itens e textos em `src/domain/nr1/painel-copy.ts`; cores das fases como tokens oklch `--phase-1..4` em `styles.css` (claro e escuro); componente só recebe dados | 5 | 5 | 4 | 5 | 4 | 4 | 4,5 | **escolhida** |
| c | Itens no pack JSON | 3 | 5 | 3 | 4 | 3 | 2 | 3,3 | podada (média) |

### D1.2 · Filtro por papel dos itens

| Alt. | Descrição | F | D | R | A | P | C | Média | Resultado |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a | Lista fixa de papéis por item no componente | 4 | 3 | 2 | 4 | 3 | 5 | — | podada (D: segunda fonte de verdade de permissão) |
| b | Função pura `filterByRoutePolicy` em `engine/rbac/route-policy.ts`: o item aparece se a rota de destino não é guardada ou se o papel passa em `canSeeNavItem` do item do pack que a guarda | 5 | 5 | 5 | 5 | 3 | 4 | 4,5 | **escolhida** |
| c | Mostrar tudo e deixar a rota recusar | 5 | 4 | 5 | 4 | 2 | 5 | — | podada (D: menu prometeria o que o papel não abre) |

### D1.3 · Responsividade

Mesma estrutura da referência: barra lateral fixa ≥ 1024 px; abaixo disso, barra fixa com o nome do
módulo e botão "Módulos (14)" que abre gaveta (`Sheet`). Hero sem texto espremido em 390 px (título
quebra em linha, botões descem para baixo do texto).

---

## P2 — contrato do servidor e blocos 1–5 e 8

### D2.1 · Contrato

`loadPainelGroFn({ accessToken?, cycle?, demo? })` → `{ ok: true, view: PainelGroView } | { ok: false, category, error }`.
`PainelGroView` é definido por zod (`src/lib/nr1/painel-gro.contract.ts`, objetos estritos) e
validado NO SERVIDOR antes de sair: campo fora do contrato = resposta bloqueada.

| Alt. | Descrição | F | D | R | A | P | C | Média | Resultado |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a | Tela chama 5 funções existentes e soma no cliente | 4 | 2 | 4 | 3 | 3 | 4 | — | podada (D: número montado no cliente, I5) |
| b | Uma função de servidor que autoriza, lê os registros do GRO e monta a visão com um motor puro (`engine/nr1/painel-gro-engine.ts`) | 5 | 5 | 5 | 5 | 4 | 4 | 4,7 | **escolhida** |
| c | Ampliar `loadGroWorkspace` | 4 | 5 | 5 | 4 | 3 | 3 | 4,0 | descartada (mistura tela de registro com painel; aumenta o contrato da tela já testada) |

### D2.2 · Os 5 KPIs (bloco 5) e a fonte de cada um

| KPI | Fonte no caminho real | Estado sem lastro |
| --- | --- | --- |
| Ciclo de escuta | ciclo pedido + estado da coleta real (bloqueada até aceite) | "coleta real bloqueada" (sem número) |
| Adesão | só em **faixa** de 20 pontos e só com total publicável pela regra T; coleta real bloqueada → sem número | "sem coleta real" / "protegido" |
| Fatores alto ou crítico | última versão do **inventário** emitida **com assinatura do RT** (I7); conta **dimensões distintas** em recortes visíveis, nível pelo contrato de critérios da própria versão | "aguardando assinatura do RT" / "critério desconhecido" |
| Medidas com responsável | última versão do **plano** emitida; medidas com responsável ÷ medidas | "plano não emitido" |
| Documentos assinados | versões do GRO com assinatura da organização ÷ versões emitidas | 0 de 0 |

Diferença intencional sobre a referência: a referência mostra "Participações" como contagem
absoluta e soma respostas entre ciclos; aqui não existe contagem de pessoas (I4) e a adesão só sai
em faixa.

### D2.3 · Jornada em 7 etapas (bloco 8)

Cada etapa tem dois estados lado a lado, nunca misturados:
- **Registro da organização** (dos registros do GRO): feito / pendente.
- **Cobertura da plataforma** (do mapa G9, `arvore-gro-q1.v1`): a pior situação entre as folhas da etapa.

| Etapa | Registro que a fecha | Folhas G9 |
| --- | --- | --- |
| 1 Preparar e designar | ficha de abertura salva | 1.1, 1.2, 1.3 |
| 2 Comunicar e escutar | transparência emitida | 2.3, 2.4 |
| 3 Conhecer o trabalho real | — (AEP ainda não existe: pendente) | 3.1, 3.2, 5.1 |
| 4 Avaliar e classificar | inventário emitido | 4.1, 4.3, 4.5, 4.6 |
| 5 Planejar controles | plano emitido | 6.1, 6.2 |
| 6 Documentar e assinar | inventário com assinatura da organização e do RT | 8.1, 8.3 |
| 7 Devolver e acompanhar | link ativo para trabalhadores | 2.4, 6.4, 8.2 |

### D2.4 · Prioridade do dia (bloco 4) — regra única de próximo passo

`next-operation.ts` não existe nesta base. Regra registrada (motor puro, um único resultado):
1. A primeira etapa da jornada cujo **registro** está pendente, na ordem 1→7, vira a prioridade (ação + destino).
2. Se todas as etapas têm registro, a prioridade é a **folha bloqueante** do G9: situação `lacuna` antes de `parcial`, ramo menor antes (fundação antes de execução), id menor como desempate; mostra folha, exigência e fatia que a fecha.
3. Nunca vira prioridade algo que dependa de número protegido.

| Alt. | Descrição | F | D | R | A | P | C | Média | Resultado |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a | Prioridade = fator de maior risco (como a referência) | 5 | 3 | 3 | 3 | 3 | 4 | — | podada (D: sem triangulação assinada vira afirmação de risco sem lastro, I7) |
| b | Regra acima (registro → folha G9) | 4 | 5 | 5 | 5 | 5 | 4 | 4,7 | **escolhida** |
| c | Lista de pendências sem ordem | 2 | 5 | 4 | 3 | 2 | 5 | 3,5 | descartada |

### D2.5 · "Blindagem de governança" → "Salvaguardas ativas"

A referência usa "Blindagem"; a palavra é vedada (I6). O bloco mostra salvaguardas que o servidor
efetivamente aplica nesta resposta (k mínimo, separação Domínio A/B, triagem sem número, assinatura do
RT exigida para fator de risco), cada uma vinda do servidor.

### D2.6 · Blocos que ficam no lugar, em "a fazer"

| Bloco | Folha que o libera | Por que não agora |
| --- | --- | --- |
| 6 Pulso de maturidade | 6.5 (M6, G6) | sem medição proativa e reativa registrada não há eixo com lastro |
| 7 Referência e trilha de auditoria | 8.3 (G2) | "benchmark" e "histórico íntegro" exigem base real (I6) |
| 9 Frentes prioritárias | 6.2 (M6) | plano completo por fator ainda parcial; driver exige versão da matriz (I9) |
| 10 Heatmap e tendência | 4.7 (G3, M8) | tendência exige revisão periódica e mais de um ciclo publicado |
| 11 Driver prioritário | 4.5 (M1, M4, M6) | classificação e decisão ainda parciais |
| 12 Alertas | 3.4 (G6) | indicadores de apoio (PCMSO, afastamentos) ainda lacuna; sentinela nunca com número (I3) |

# Painel do Ciclo GRO — registro de decisões (P0 → P4)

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
- Fronteira de experiência: item de navegação `nr1_painel` no pack com `roles: [RH_ADMIN, SST_PROFISSIONAL]` (CHRO/C-level retirados — ver abaixo); a rota `/nr1/painel` fica guardada pelo `route-policy` (colaborador, liderança e CIPA não entram).
- Fronteira de dado: `loadPainelGro` reusa `authorizeQ1Access` (organização da sessão, módulo Q1, designação do SST no ciclo). **RH e SST designado** recebem o painel.
- **Pendente de ok:** leitura para CHRO/C-level exige um papel novo na autorização do servidor (hoje `Q1_PROFILE_ROLE` só mapeia COLABORADOR, LIDER_EQUIPE, RH_ADMIN e SST_PROFISSIONAL). Abrir permissão nova é decisão de produto e de privacidade (mesma regra aplicada à CIPA na Onda 2). **Atualização (retomada, 2026-12-16):** o papel no servidor NÃO foi criado; CHRO e C-level saíram do menu (`enterprise.pack.json`) e a rota os recusa pelo `route-policy` — testes `route-policy.test.ts` e `PainelShell.test.tsx` provam isso. Voltam ao menu só junto com o papel aprovado. **Atualização (17/12/2026, aprovado pela fundadora):** leitura executiva criada — ver D5.1.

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
| 2 Comunicar e escutar | coleta do ciclo aberta; com a coleta real bloqueada até o aceite, aparece **"Ainda não registrável"** (nunca "pendente" acusatório) | 2.2, 2.3 |
| 3 Conhecer o trabalho real | — (AEP ainda não existe: "Ainda não registrável") | 3.1, 3.2, 5.1 |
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

> Atualizado no P3: 6, 7, 9 e 11 saíram desta lista. Seguem em "a fazer" só **10** e **12**.

| Bloco | Folha que o libera | Por que não agora |
| --- | --- | --- |
| 6 Pulso de maturidade | 6.5 (M6, G6) | sem medição proativa e reativa registrada não há eixo com lastro |
| 7 Referência e trilha de auditoria | 8.3 (G2) | "benchmark" e "histórico íntegro" exigem base real (I6) |
| 9 Frentes prioritárias | 6.2 (M6) | plano completo por fator ainda parcial; driver exige versão da matriz (I9) |
| 10 Heatmap e tendência | 4.7 (G3, M8) | tendência exige revisão periódica e mais de um ciclo publicado |
| 11 Driver prioritário | 4.5 (M1, M4, M6) | classificação e decisão ainda parciais |
| 12 Alertas | 3.4 (G6) | indicadores de apoio (PCMSO, afastamentos) ainda lacuna; sentinela nunca com número (I3) |

---

## P3 — blocos 6, 7, 9 e 11

Motor puro `src/engine/nr1/painel-gro-p3-engine.ts`; ligados ao contrato único (`maturidade`,
`auditoria`, `frentes`, `driver` em `PainelGroViewSchema`, zod estrito) e montados pelo mesmo
`blocosP3(records)` no caminho real e na demonstração.

### D3.1 · Bloco 6 · Pulso de maturidade = cobertura do mapa GRO, por regra versionada

| Alt. | Descrição | Resultado |
| --- | --- | --- |
| a | Eixos e nível "Gerenciado 4/5" com percentuais fixos (como a referência) | podada: número sem fonte (I5) |
| b | Autoavaliação de maturidade pela organização | adiada: exige formulário e gravação novos |
| c | **% de folhas do mapa `arvore-gro-q1.v1` com evidência, por ramo; escada `escada-gro.v1` (cortes 20/40/60/80); "comece por aqui" = folha bloqueante** | **escolhida** |

Limite declarado na própria tela: mostra evidência disponível, não conformidade; "parcial" não conta.

### D3.2 · Bloco 7 · Referência por ramo + trilha de auditoria sem hash inventado

- Meta de cada ramo = todas as exigências com evidência (Guia MTE pede a exigência inteira).
- Comparação setorial: **"a fazer"** — só com base real de outras organizações, anonimizada e com amostra (I6).
- Trilha: só versões e assinaturas recebidas (tipo, versão, data de emissão, papel e data de cada assinatura).
  O hash aparece apenas quando o registro traz `content_sha256` gravado (12 hex); sem ele, "sem hash gravado".
  Nome de quem assinou não vai ao cliente. Tipos e papéis desconhecidos ficam fora (não se inventa rótulo).
- Nada de "cadeia íntegra", "imutável" ou "verificar" enquanto não houver encadeamento real.

### D3.3 · Bloco 9 · Frentes prioritárias

Até 3 riscos do **último inventário assinado pelo RT** (I7), um por dimensão, ordenados pelo `riskScore`
da classificação. Ficam fora: recorte protegido (I1), desfechos `burnout` e `offensive_behaviors` (isOutcome,
Domínio B — efeito, nunca alvo) e driver fora do catálogo canônico. Cada frente mostra o driver canônico,
a orientação na organização do trabalho (I8, texto próprio) e os temas do Playbook 2.0 correspondentes
(`src/domain/nr1/playbook-orientacoes.ts`, só ids — o Playbook não foi lido nem copiado). Sem RT, sem
inventário ou com critério desconhecido, aparece o estado explícito em vez de frente.

### D3.4 · Bloco 11 · Driver prioritário

`rankDriversByExposure` sobre a exposição dos planos publicados: **maior carga por dimensão, nunca soma (I4)**.
Desfechos não viram célula de driver (o próprio crosswalk descarta). Sempre com a versão da matriz
(`data-matrix-version`) e o aviso orientativo (I9). Jornada do driver: Mensurar → Compreender → Priorizar →
Transformar → Comprovar → Reavaliar (etapa atual = Priorizar). Só existe com o inventário assinado pelo RT.

### D3.5 · Exceção controlada: o servidor importa o crosswalk de `src/mocks`

`NR1_CROSSWALK` (`src/mocks/nr1-crosswalk-mock.ts`, versão 2026.1) é o **registro canônico** da matriz de
drivers usado em todo o app, não dado de exemplo. O teste estático de `painel-gro.server.test.ts` garante
que esse é o **único** import de `@/mocks` no caminho real e proíbe fixtures, demo, base sintética e `pgr-nr1-mock`.
Mover o registro para `src/domain` é um refactor separado (toca outras rotas).

---

## P4 — "Criar ação": rascunho sem gravar e a migration que falta

### D4.1 · O que foi feito sem migration

`src/engine/nr1/gro-action-draft-engine.ts` (puro) monta o rascunho a partir da frente: driver, fator,
nível, **prazo-teto do critério da versão** (`Q1_CRITERIA_V1.deadlineByLevel`) e medidas do catálogo
na hierarquia NR-01 **começando pela fonte** (eliminação → organização do trabalho → administrativa →
monitoramento; I8). O botão "Criar ação" abre esse rascunho em diálogo; **"Salvar no plano" fica
desabilitado** com o motivo escrito. Testes: ordem da hierarquia, prazo por nível, driver sem medida = rascunho vazio.

### D4.2 · Por que gravar exige migration (PARADO aqui, conforme o pedido)

O Plano Vivo (`public.action_items`, `20260705100000_action_plan_ledger.sql`) é organizado por alavanca
(`lever_id`, semanas, IVO). As colunas de proveniência existentes (`source_*` de `20261002120000_fibt_action_provenance.sql`)
ligam a onda/coorte/fator do FIB-T, não a uma **versão de documento GRO**. Gravar a ação sem esse vínculo
perderia a rastreabilidade risco → medida que o comitê exige.

### D4.3 · Migration descrita em 16/12 (SUBSTITUÍDA pela D5.2 em 17/12)

1. `ALTER TABLE public.action_items ADD COLUMN IF NOT EXISTS`:
   - `source_gro_version_id UUID` com FK para `institutional.gro_document_versions(id)`;
   - `source_gro_dimension_id TEXT`, `source_gro_driver_id TEXT`;
   - `source_gro_risk_level TEXT CHECK (… IN ('baixo','moderado','alto','critico'))`;
   - `source_gro_criteria_id TEXT`, `source_gro_matrix_version TEXT`, `control_tier TEXT CHECK (… IN ('eliminacao','organizacao','administrativa','monitoramento'))`.
   - CHECK de coerência: ou todas as colunas GRO nulas, ou todas preenchidas.
2. FK composta ou trigger garantindo **mesmo `org_id`** entre o item e a versão GRO.
3. RPC `SECURITY DEFINER` com `SET search_path = ''` para criar o item a partir da frente: valida no
   servidor que o chamador é RH ou SST designado do ciclo, que a versão é `inventario` **assinada pelo RT**,
   que a dimensão existe numa linha não protegida e não é desfecho, e recalcula o nível pelo critério da
   versão (nunca confia no nível vindo do cliente). `REVOKE ALL … FROM PUBLIC, anon`; `GRANT EXECUTE` só a `authenticated`.
4. RLS: sem policy nova de escrita direta; leitura continua pela policy de organização já existente.
5. Ensaio em Postgres descartável antes de qualquer pedido de aplicação (mesmo rito da AFT).

Lembrete: merge na `main` com migration = migration aplicada pelo Lovable. Nada disso anda sem o ok da fundadora.

---

## Paridade com a referência (12 blocos)

Capturas em `docs/vitalos/nr1/painel-paridade/` — `vitalos-{390,1040,1440}.png`, `vitalos-390-modulo-a-fazer.png`
e `referencia-{390,1040,1440}.png` (referência capturada em 2026-12-16 após o despertar do servidor; VitalOS
em modo demonstração local, backend falso, sem dado real). Nenhuma das 7 capturas tem overflow horizontal.

| # | Bloco da referência | Bloco VitalOS | Layout igual | Interação igual | Fonte do dado | Diferença intencional |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Hero "Cuidar. Decidir. Acompanhar." | `PainelHero` | sim | sim (Roteiro rola até a jornada; Gerenciar ciclos) | ciclo e data do servidor | selo "Demonstração" quando demo |
| 2 | Roteiro Entender/Decidir/Acompanhar | `LearningPath` | sim | sim (janela "i" com 3 partes) | copy de domínio | texto próprio |
| 3 | 4 atalhos | `Shortcuts` | sim | sim | rotas do VitalOS | Sra. EstratégIA → Copiloto com aprovação humana |
| 4 | Prioridade do dia + Blindagem | `Priority` + Salvaguardas ativas | sim | sim | regra única registro → folha G9 | "Blindagem" vedada (I6); prioridade não é "fator de maior risco" sem RT (I7) |
| 5 | 5 KPIs | `Kpis` | sim | sim (cada KPI leva ao módulo) | `loadPainelGroFn` | adesão em faixa/protegido (I1, I4); "participações 120" não existe |
| 6 | Pulso de maturidade (radar + escada) | `MaturityBlock` | sim | sim (radar, escada, "comece por aqui", "como ler") | mapa `arvore-gro-q1.v1` + `escada-gro.v1` | eixos = 8 ramos do mapa, não 6 eixos com % fixos |
| 7 | Benchmark setorial + Auditoria imutável | `ReferenceBlock` (referência por ramo + trilha) | sim (2 colunas) | parcial | versões e assinaturas reais | benchmark em "a fazer"; sem "cadeia íntegra" nem SHA inventado (I6) |
| 8 | Jornada em 7 etapas | `Journey` | sim | sim | registros do GRO + cobertura G9 | registro e cobertura lado a lado; etapa 2 "Ainda não registrável" sem coleta real |
| 9 | Do risco ao florescimento · frentes × drivers | `FrontsBlock` | sim (3 cartões) | sim (driver, criar ação, plano) | inventário assinado pelo RT | 12 drivers canônicos (Playbook 16 só como temas, D0.2); criar ação = rascunho (P4) |
| 10 | Heatmap + tendência | "a fazer" (folha 4.7) | posição sim | não | — | tendência exige mais de um ciclo publicado |
| 11 | Da mensuração à transformação (driver prioritário) | `DriverBlock` | sim | sim (jornada do driver, aviso) | exposição publicada × matriz 2026.1 | sem "Alta/Boa/100%" fixos; aviso orientativo e versão (I9) |
| 12 | Alertas inteligentes | "a fazer" (folha 3.4) | posição sim | não | — | sentinela nunca vira número (I3); faltam indicadores de apoio |

Resultado: 10 de 12 blocos com layout e interação espelhados; 2 no lugar, em "a fazer", com a folha que os libera.

---

## Pareceres simulados do comitê (C1–C7)

> Autoavaliação crítica feita por mim no papel de cada avaliador. Não substitui a banca real.
> Critério: média ≥ 9,0, nenhuma nota < 8, nenhum bloqueio de C1 ou C3.

| Avaliador | Lente | Nota | Bloqueio | Parecer |
| --- | --- | --- | --- | --- |
| C1 | Segurança do trabalho / NR-1 / GRO | 9,0 | não | Risco só conta com RT assinado; prazos vêm do critério versionado; hierarquia começa pela fonte. Pede: AEP real (etapa 3) e a migration de vínculo para fechar o ciclo risco → medida. |
| C2 | Psicometria / COPSOQ II | 8,8 | não | Questionário tratado como rastreio; desfechos fora das frentes; exposição sem soma. Ressalva: a maturidade mede cobertura da plataforma, não da organização — a tela diz isso, mas o nome "maturidade" ainda pode ser mal lido. |
| C3 | Privacidade / LGPD / k-anonimato | 9,5 | não | n<5 sem valor, cor ou dica; adesão em faixa; nomes de signatários fora do cliente; demo marcada e sem pessoa real. |
| C4 | Ciência do bem-estar / drivers | 8,8 | não | Matriz versionada com aviso orientativo; Playbook só como temas, sem cópia. Pede decisão da fundadora sobre D0.2 (12 × 16). |
| C5 | UX / acessibilidade | 9,0 | não | Mesma arquitetura visual nas 3 larguras, sem overflow, rótulos acessíveis vindos do domínio, 4 estados. Ressalva: em 390 px a página é longa; vale um índice de blocos no topo numa próxima onda. |
| C6 | Engenharia / arquitetura | 9,3 | não | Contrato único zod estrito, motores puros testados, mesma montagem em demo e real, teste estático contra dado fixo; gate 5395/0. Exceção do crosswalk em `src/mocks` registrada (D3.5). |
| C7 | Educação corporativa / andragogia | 9,0 | não | Roteiro de 3 decisões, "como ler" com limite de interpretação, "comece por aqui" e jornada do driver orientam o próximo passo sem punir. |

**Média 9,06 · menor nota 8,8 · zero bloqueios → aprovado na simulação**, com as pendências abaixo.

---

---

## Rodada de 17/12/2026 — leitura executiva, ação gravada e ensaio da cadeia

### D5.1 · Leitura executiva (CHRO e C-level) — aprovada pela fundadora em 17/12/2026

- Novo público só do painel: `executivo` (`authorizePainelGroAccess` em `q1-access.server.ts`;
  perfis em `PAINEL_GRO_LEITURA_EXECUTIVA`). `Q1_PROFILE_ROLE` e `authorizeQ1Access` não mudam:
  nenhuma outra tela do Q1 passa a aceitar CHRO/C-level (teste prova).
- Banco: `public.gro_read_panel` (migration 20261217130000) aceita RH_ADMIN, SST_PROFISSIONAL, CHRO
  e C_LEVEL e devolve o mínimo do painel: nome da organização, versões com papel e data das
  assinaturas (sem nome de quem assinou), links sem id/hash/autor e só a CONTAGEM de medidas.
- Executivo só lê: sem "Resolver agora", sem "Gerenciar ciclos", sem botão de gravar; o rascunho
  de ação abre como leitura. Toda RPC de escrita do GRO o recusa no banco (prova SQL 12).
- Menu: `nr1_painel` volta a `[RH_ADMIN, CHRO, C_LEVEL, SST_PROFISSIONAL]`.

### D5.2 · "Salvar no plano" — tabela própria do Domínio B (substitui D4.3)

| Alt. | Descrição | Resultado |
| --- | --- | --- |
| a | Colunas `source_gro_*` em `public.action_items` (D4.3) | podada: o Plano Vivo é do Domínio A (alavanca, semanas, IVO); misturar viola a regra A/B |
| b | **`institutional.gro_risk_actions`, ligada por FK à versão do inventário** | **escolhida** |

- O cliente manda só a dimensão. O servidor (`painel-gro-acao.server.ts`) refaz a frente do
  inventário mais novo assinado pelo RT, monta o rascunho com o mesmo motor da tela e grava pela
  `public.gro_create_risk_actions`, que confere de novo: papel RH/SST da org com Q1, inventário da
  mesma org ASSINADO PELO RT, critério da versão, linha visível com o mesmo driver, desfecho
  recusado, hierarquia NR-01, 1 a 12 medidas, tudo-ou-nada, sem duplicar, somente-acréscimo.
- O painel mostra "n medidas registradas para este risco" na frente (contagem vinda do banco).

### D5.3 · Ensaio das migrations em Postgres descartável (17/12/2026)

`bun run db:replay` (modo clean) e `bun run db:replay:preprod`, container local, nada remoto.

| Modo | Cadeia | Passos ok / total | Provas novas |
| --- | --- | --- | --- |
| clean, antes das migrations novas | 75 de 77 aplicam | 29 / 45 | — |
| clean, com as 2 novas | **77 de 79 aplicam** | 30 / 46 | `11_q1_gro_records` ok · `12_q1_gro_panel` **28/28** |
| preprod (47 de base + pacotes G1, 10.1, R6, C8, PI-13) | aplica | 68 / 71 | 10, 11 e 12 falham: o pacote institucional não faz parte do preprod |

As 16 falhas do modo clean **já existiam antes desta rodada** (mesmo número sem as migrations novas):
provas 03–09 escritas antes do controle de módulos (`module_disabled`, `module_unsupported_instrument`,
`module_origin_required`), reaplicação da M6A (`20260901120000`) que aborta porque sua lista fechada
de funções em `public` não conhece as RPCs do GRO, e os ensaios de reaplicação da coorte (`20260909222000`).
As migrations novas não criam falha nova; a M6A passa a citar também as 2 RPCs novas na mesma recusa.

Migrations que iriam ao Lovable, nesta ordem (só as desta frente):

| Ordem | Arquivo | Cria | Reversível |
| --- | --- | --- | --- |
| 1 | `20261216120000_q1_gro_records.sql` (Onda 1B) | 4 tabelas `institutional.gro_*`, 7 RPCs | só enquanto vazia; com registros, não (retenção NR-1 de 20 anos) |
| 2 | `20261217120000_q1_gro_risk_actions.sql` | `institutional.gro_risk_actions` + `gro_create_risk_actions` | só enquanto vazia (mesma retenção) |
| 3 | `20261217130000_q1_gro_panel_read.sql` | `gro_read_panel` (só leitura, não guarda dado) | sim, a qualquer momento (DROP FUNCTION) |

Dependências: as três exigem antes o schema `institutional` (20261113195527), `org_module_entitlements`
(20261115135955/142320), `public.organizations`, `public.profiles` e `auth.users`. Do Supabase
gerenciado usam só o que ele já tem: `auth.users`, os papéis `anon`/`authenticated`/`service_role`,
`sha256`/`gen_random_uuid` nativos e `NOTIFY pgrst`. Nenhuma extensão, cron, storage ou vault.

### D5.4 · Achado de UX registrado — o menu sai do layout do painel

Os itens do menu levam a rotas com a própria casca (AppShell): ao clicar, o usuário sai do layout
de 4 fases. A fundadora quer cada funcionalidade aberta DENTRO do painel, como na referência, e as
páginas de drivers e de aprendizagem no mesmo layout, ligadas aos resultados do Q1 por uma matriz.
Fica para a próxima fatia.

## Pendências (nada aqui anda sem o ok da fundadora)

1. **Push** da branch `feat/painel-ciclo-gro` (só commits locais até agora).
2. ~~Papel de leitura CHRO/C-level~~ — feito em 17/12 (D5.1), só local.
3. **Aplicar fora da máquina** as migrations 20261217120000 e 20261217130000 (D5.3): exigem antes a cadeia institucional em produção.
4. **D0.2** — régua dos drivers (12 canônicos × 16 do Playbook) segue revisável.
5. Blocos **10** (heatmap e tendência) e **12** (alertas) em "a fazer".
6. Mover `NR1_CROSSWALK` de `src/mocks` para `src/domain` (refactor separado).
7. Integração em Postgres local (`scripts/integ-local/run-all.ts`) não rodada: a pilha `vitalos-q1q2-integ` e a porta 8094 estão em uso pela demo da Onda 1B, e o script derruba a pilha ao final.
8. **Menu dentro do layout** (D5.4) e páginas de drivers/aprendizagem com a matriz Q1 → drivers: próxima fatia.

## Fatias W1–W4 (17/12) · menu no layout, Guia MTE, catálogo e Mundo do Driver

| # | Decisão | Onde |
| --- | --- | --- |
| W1 | Cada módulo do menu abre **dentro** do PainelShell em `/nr1/painel/$modulo`, reaproveitando a página existente (AppShell em modo embutido). A Matriz entra como módulo da fase 04. | `nr1_.painel_.$modulo.tsx`, `painel-module-content.tsx` |
| W2 | Cada módulo declara as folhas da árvore GRO que atende (34 folhas, cada uma em exatamente um módulo) e mostra o subitem do Guia, a situação e o que falta. É a situação da VitalOS, não avaliação da organização. | `painel-guia-mte.ts`, `PainelGuiaHeader.tsx` |
| W3 | **Ponto único de exposição** do Q1: real = exposição publicada do Cofre de Ciclos (k≥5, papéis do painel: RH, SST designado, CHRO, C-level); demonstração = persona de setor, sempre com selo. A /matriz, o catálogo e o Mundo do Driver leem dele. Não há matriz paralela: a /matriz é a camada 1. | `lib/nr1/exposicao-q1*.ts`, `DriversCatalog.tsx` |
| W4 | **Mundo do Driver** em `/nr1/painel/drivers/$driverId`, na ordem da referência. Conteúdo próprio em `src/domain`; quiz, flashcards e assistente gerados do crosswalk e do catálogo de medidas, com os motores de `src/engine/learning`. Estudo citado sempre com selo "a conferir". Progresso de maestria só no navegador. "Aplicar" leva às frentes de risco do painel, onde nasce o rascunho de ação. A /matriz (célula e driver) abre esse mundo. | `DriverWorld.tsx`, `driver-world-content.ts`, `driver-world-engine.ts` |

Pendências desta rodada: a CIPA vê a /matriz, mas a leitura da exposição real segue a regra do painel (recusada) — decisão da fundadora; camada empírica (W5, n≥50) não iniciada; vídeos do mundo do driver ficam como cenas em texto, sem gravação nova.

## W5 · CIPA · W6 (17/12) · importância empírica, leitura da CIPA e ciclo fechado

| # | Decisão | Onde |
| --- | --- | --- |
| W5 | **Importância na sua organização**, a 3ª lente da /matriz. Ela usa Spearman e dominância geral (Shapley do R²) das 12 dimensões de exposição sobre a exaustão, com bootstrap de 200 amostras e semente fixa (reproduzível). A mistura com a referência usa w = n/(n+100). O selo é referência, mista ou empírica. Prioridade = exposição × importância × lacuna de controle. A lacuna conta os níveis da hierarquia sem ação registrada sobre o inventário do RT. A lente só abre com a onda COPSOQ **encerrada** mais recente, n ≥ 50, a organização inteira e saída por driver. Abaixo de 50, explica por que vale só a referência. Desfecho nunca vira driver. | `importancia-empirica-engine.ts`, `lib/nr1/importancia-q1*.ts`, `ImportanciaPainel.tsx` |
| W5-priv | Há um segundo leitor de `answers` cruas (`importancia-q1.server.ts`), declarado na allowlist com teste próprio. Só lê onda encerrada, que é imutável e não deixa delta entre leituras. **Precisa do aceite da fundadora antes de qualquer merge.** A alternativa é calcular no encerramento da onda e guardar só o agregado, o que exige uma tabela nova. | `fibt-published-reading-boundary.test.ts` |
| CIPA | A CIPA lê a exposição agregada (decisão de 17/12) por `authorizeExposicaoQ1Access`, que vale só no loader da exposição. Recebe os módulos "Trilhas" e "Matriz" do painel; a guarda dessas sub-rotas segue a rota de origem (/drivers, /matriz). Não grava nada, não abre o restante do painel e não lê a camada empírica. | `q1-access.server.ts`, `painel-copy.ts` (`PAINEL_LEITURA_AGREGADA`, `painelGuardPath`) |
| W6 | "Aplicar no plano" no Mundo do Driver grava, na sessão real de RH ou SST designado, pelo mesmo `saveGroRiskAction`, usando a frente mais prioritária do driver. Na demonstração e para a leitura executiva, o botão leva às frentes. A marca de cada frente compara a exposição publicada antes e depois da **primeira** medida (driver + dimensão): eficaz (caiu ≥ 5 pontos), sem efeito, ou inconclusiva (sem ciclo posterior, sem linha de base ou dimensão protegida). É associação, não causa. A marca aparece na frente e no driver prioritário. Se a série publicada falhar, o painel sai sem marca. | `reavaliacao-engine.ts` (`marcarEficaciaDeAcoes`), `painel-gro.server.ts`, `PainelP3Blocks.tsx` |
| SQL | `gro_read_panel` (20261217130000, **não aplicada**) agrupa as ações também por driver e nível e devolve a data UTC da primeira. A prova 12 foi atualizada e ensaiada no Postgres descartável: passa. As outras 16 falhas do replay são anteriores e não mudaram. | `supabase/tests/12_q1_gro_panel.sql` |

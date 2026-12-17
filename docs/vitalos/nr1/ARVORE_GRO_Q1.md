# Árvore GRO do Q1 · arvore-gro-q1.v1

> Documento GERADO de `src/domain/nr1/gro-tree/arvore-gro-q1.v1.json` por
> `bun run docs:arvore-gro`. Não edite à mão: o teste de paridade falha se divergir.

- **Data do catálogo:** 2026-12-16
- **Fonte:** Plano em árvore NR-1 no Q1 (https://claude.ai/artifact/BKM7sFykSCJ8povDQ9fCsS); Manual de GRO MTE mar/2026 versão comentada; subitens a conferir na NR-1 vigente
- **Leitura:** cada folha liga uma exigência à evidência que a VitalOS produz ou vai produzir. O mapa mostra evidência; ele não atesta conformidade legal. A avaliação para GRO/PGR é do profissional legalmente habilitado.

## 1. Situações

| Código | Situação | Significado | Folhas |
|---|---|---|---|
| diferencial | Diferencial | A VitalOS vai além do que a exigência pede. | 4 |
| ja_fazemos | Já fazemos | A evidência já é produzida hoje. | 3 |
| parcial | Parcial | Existe parte da evidência; a fatia indicada completa. | 14 |
| lacuna | Lacuna | Ainda não há evidência; a fatia indicada cria. | 13 |
| total | | | 34 |

## 2. Resumo por ramo

| Ramo | Nome | Diferencial | Já fazemos | Parcial | Lacuna | Total |
|---|---|---|---|---|---|---|
| 1 | Preparação e governança | 0 | 0 | 2 | 2 | 4 |
| 2 | Participação e comunicação | 2 | 0 | 2 | 1 | 5 |
| 3 | Identificação de perigos | 1 | 1 | 2 | 1 | 5 |
| 4 | Avaliação de riscos | 0 | 1 | 3 | 3 | 7 |
| 5 | AEP e AET | 0 | 0 | 1 | 2 | 3 |
| 6 | Controle e acompanhamento | 1 | 1 | 2 | 1 | 5 |
| 7 | Saúde e eventos | 0 | 0 | 0 | 2 | 2 |
| 8 | Documentação e evidência | 0 | 0 | 2 | 1 | 3 |

## 3. Folhas

### Ramo 1 · Preparação e governança

| Folha | Título | Exigência | Situação | Fatias | Evidência esperada |
|---|---|---|---|---|---|
| 1.1 | Compromisso da direção e escopo | Guia 8.1.1 | parcial | G1 | Ficha de abertura com decisão da direção e escopo, datada |
| 1.2 | Responsáveis e competência | NR-1 1.5.7.2; Guia 13.1; OT SIT 3/2023; Guia 17.1.1 | parcial | G1 | Responsáveis e qualificação do aplicador registrados na ficha |
| 1.3 | Estratégia de condução por porte | Guia 17.1, Fig. 43 | lacuna | G1, G8 | Estratégia escolhida e justificada por porte na ficha |
| 1.4 | Ferramenta válida | Guia 17.1.1; NR-1 1.5.4.4.2.1 | lacuna | M0 | Instrumento declarado com validação e respaldo, ou marcado demonstrativo |

### Ramo 2 · Participação e comunicação

| Folha | Título | Exigência | Situação | Fatias | Evidência esperada |
|---|---|---|---|---|---|
| 2.1 | Noções básicas de GRO para todos | NR-1 1.5.3.3; Guia 6.1 | diferencial | — | Academia, guias por perfil e Central |
| 2.2 | Confiança e anonimato | Guia 17.1.1 | diferencial | — | k >= 5 no servidor; nenhuma resposta individual sai |
| 2.3 | Consulta pela CIPA e outros meios | NR-1 1.5.3.3; Guia 6.2, Fig. 7 | parcial | G4 | Papel CIPA próprio e consultas registradas |
| 2.4 | Comunicação de inventário e plano | Guia 6.3 | parcial | G5 | Versão para trabalhadores com canal de resposta |
| 2.5 | Pedido justificado de revisão | NR-1 1.5.4.4.6 f | lacuna | G3 | Pedido registrado abre tarefa de revisão |

### Ramo 3 · Identificação de perigos

| Folha | Título | Exigência | Situação | Fatias | Evidência esperada |
|---|---|---|---|---|---|
| 3.1 | Organização do trabalho e trabalho real | NR-17 17.4.1; Guia 17.2 | parcial | G7 | AEP guiada pelos 7 aspectos de 17.4.1 |
| 3.2 | Três elementos | NR-1 1.5.4.3; Guia 10.3 | parcial | G2 | Perigo, fonte/circunstância e agravo em cada linha do inventário |
| 3.3 | Condição, não sintoma | Guia 17.2 | diferencial | — | Guarda anti-individualização; SRQ-20 fora |
| 3.4 | Indicadores de apoio | Guia 17.2, Fig. 45 | lacuna | G6 | Indicadores agregados n >= 5 |
| 3.5 | Validação humana | Guia 17.1.1 | ja_fazemos | — | Perigo só vira achado com validação do SST |

### Ramo 4 · Avaliação de riscos

| Folha | Título | Exigência | Situação | Fatias | Evidência esperada |
|---|---|---|---|---|---|
| 4.1 | Documento de critérios | NR-1 1.5.4.4.2.2; Guia 13.2, Quadro 10 | ja_fazemos | M1 | Documento gerado do contrato com paridade |
| 4.2 | Severidade pelo pior cenário | Guia 11.3 | lacuna | M3 | S por magnitude do agravo |
| 4.3 | Exigências: duração e intensidade | NR-1 1.5.4.4.5.3; Guia 11.4.2 | parcial | M2, G2 | Duração e intensidade da exposição no inventário |
| 4.4 | Eficácia das medidas | NR-1 1.5.4.4.5.3; Guia 11.4.4 | lacuna | M3 | P ajustada com justificativa |
| 4.5 | Classificação e decisão | NR-1 1.5.4.4.3; Guia 11.6, Quadro 5 | parcial | M1, M4, M6 | Nível, prioridade e prazo por linha |
| 4.6 | Evento sentinela | POP 9.7 | parcial | M5 | Linha sentinela sem número |
| 4.7 | Revisão periódica e imediata | NR-1 1.5.4.4.6 e 1.5.4.4.6.1; Guia 11.7 | lacuna | G3, M8 | Relógio de 2 anos e registro dos 6 gatilhos |

### Ramo 5 · AEP e AET

| Folha | Título | Exigência | Situação | Fatias | Evidência esperada |
|---|---|---|---|---|---|
| 5.1 | AEP registrada | NR-17 17.3.1; Guia 13.3 h | parcial | G2, G7 | Vínculo AEP no inventário |
| 5.2 | Gatilhos de AET | NR-17 17.3.2; Guia Quadro 14 | lacuna | G7 | Recomendação de AET com gatilho citado |
| 5.3 | ME/EPP sem PGR | NR-1 1.8.4; Guia 16.2, Quadro 14 | lacuna | G7 | AEP em documento específico |

### Ramo 6 · Controle e acompanhamento

| Folha | Título | Exigência | Situação | Fatias | Evidência esperada |
|---|---|---|---|---|---|
| 6.1 | Hierarquia na fonte | NR-1 1.5.5.1; Guia Fig. 29 e 30 | diferencial | — | Tiers na hierarquia e guarda |
| 6.2 | Plano de ação completo | NR-1 1.5.5.2; Guia 13.4 | parcial | M6 | Campos completos do plano |
| 6.3 | Registros de execução | NR-1 1.5.5.3.1 | ja_fazemos | — | Action Log |
| 6.4 | Acompanhamento com trabalhadores e inspeção | NR-1 1.5.5.3.2 a, b, d; NR-5 5.3.1 | lacuna | G4 | Verificação com voz dos trabalhadores por medida |
| 6.5 | Medição proativa e reativa; correção | NR-1 1.5.5.3.2.1; Guia Quadro 7 | parcial | M6, G6 | Indicadores de execução, eficácia e reativos |

### Ramo 7 · Saúde e eventos

| Folha | Título | Exigência | Situação | Fatias | Evidência esperada |
|---|---|---|---|---|---|
| 7.1 | Integração com PCMSO | NR-1 1.5.5.4; Guia 12.3 | lacuna | G6 | Sinal do PCMSO abre gatilho de revisão |
| 7.2 | Doenças e acidentes do trabalho | NR-1 1.5.5.5 e 1.5.4.4.6 d; Guia 12.4 | lacuna | G6 | Ocorrência registrada abre revisão |

### Ramo 8 · Documentação e evidência

| Folha | Título | Exigência | Situação | Fatias | Evidência esperada |
|---|---|---|---|---|---|
| 8.1 | Datado e assinado | NR-1 1.5.7.2; Guia 13.1.1 | parcial | G5 | Aceite datado e assinado por versão |
| 8.2 | Disponível a quem tem direito | NR-1 1.5.7.2.1; Guia 13.1.2 | lacuna | G5 | Link de leitura para trabalhadores, sindicato e Inspeção |
| 8.3 | Inventário completo e histórico | NR-1 1.5.7.3.2 e 1.5.7.3.3; Guia 13.3, Fig. 39a/b | parcial | G2 | Inventário com todas as colunas da Fig. 39 e histórico |

## 4. Fatias

| Fatia | Nome | Folhas que ajuda a fechar |
|---|---|---|
| M0 | Portão metodológico | 1.4 |
| M1 | Contrato v2 + documento | 4.1, 4.5 |
| M2 | P por % zona vermelha | 4.3 |
| M3 | Ajuste P/S, S pior cenário, eficácia | 4.2, 4.4 |
| M4 | Limiar das amarelas | 4.5 |
| M5 | Sentinela | 4.6 |
| M6 | Ponte Quadro 5/PGR/Plano Vivo | 4.5, 6.2, 6.5 |
| M7 | Convivência v1/v2 | — |
| M8 | Periodicidade (dentro de G3) | 4.7 |
| G1 | Ficha de abertura | 1.1, 1.2, 1.3 |
| G2 | Inventário formato Fig. 39 | 3.2, 4.3, 5.1, 8.3 |
| G3 | Relógio de revisão e gatilhos | 2.5, 4.7 |
| G4 | Acompanhamento participativo | 2.3, 6.4 |
| G5 | Transparência e evidência | 2.4, 8.1, 8.2 |
| G6 | Sinais reativos e PCMSO | 3.4, 6.5, 7.1, 7.2 |
| G7 | AEP/AET psicossocial | 3.1, 5.1, 5.2, 5.3 |
| G8 | Modo oficina | 1.3 |
| G9 | Mapa de conformidade vivo | — |

Subitens citados devem ser conferidos na NR-1 vigente antes de qualquer uso externo.

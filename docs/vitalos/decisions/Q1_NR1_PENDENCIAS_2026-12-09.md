# Q1 · NR-1 · Onda 1 · Decisões pendentes · 09/12/2026

Cada item: pergunta · responsável · impacto enquanto não decidido. Nada aqui bloqueou o restante da onda.

| Id | Pergunta | Responsável | Impacto enquanto pendente |
|---|---|---|---|
| **P-E1-1** | **Calibração por tipo da triagem sentinela:** qual item (20–23) corresponde a qual tipo (assédio sexual, ameaça, violência, insultos) e qual limiar aciona triagem em cada um? Atenção: na II-Br curta os itens 20–23 são codificados 0–1, então "a partir de às vezes" só faz sentido com outra forma de resposta. | Fundadora (responsável metodológica) + SST designado; enunciados oficiais da tese 2019 | Motor desligado por contrato (`SENTINEL_CONFIG_V0`, `minCode: null`); só a configuração sintética roda, em teste |
| P-E1-2 | Fluxo humano da triagem protegida: quem recebe o sinal, em que prazo, por qual canal, e como se fecha | Fundadora + SST + jurídico | Tela só informa "protótipo desligado" |
| P-E1-3 | Acesso à visão sentinela: só SST designado? Também CIPA? | Fundadora + encarregado LGPD | Nenhuma rota expõe a sentinela |
| P-E2-1 | Empate (8,6%): critérios ficam no motor (atual) ou viram JSON de domínio passado por parâmetro? | Fundadora | Nenhum; v1 é paritária com o comportamento anterior |
| P-E2-2 | Justificativa técnica dos cortes 40/60/75 (probabilidade) e 4/8/12 (níveis) para constar no documento de critérios | Fundadora + SST | O documento declara que são critério de gestão VitalOS, sem fonte externa |
| P-E3-1 | A referência de adesão (60%, sintética) vira parâmetro aprovado? Qual valor e com que fonte? | Fundadora | Só gera aviso; nunca bloqueia nem conclui representatividade |
| P-E3-2 | Recorte declarado com 0 respostas força supressão secundária de outro recorte: aceitar o custo ou deixar de declarar recortes vazios? | Fundadora + encarregado LGPD | Comportamento conservador (protege mais) |
| **P-E4-1** | **Conferir a lista dos 13 fatores com o texto oficial do guia do MTE** (arquivo oficial + hash no repositório). Tentativa de leitura no gov.br em 09/12/2026 não encontrou o arquivo | Fundadora / SST | Tela mostra "lista de fatores em conferência"; status `pendente_conferencia_textual` |
| P-E4-2 | Validar o vínculo fator → dimensão COPSOQ e fator → controle da preparação | SST designado | Marcado como hipótese VitalOS |
| P-E4-3 | A validação do SST deve ser por fator no grupo (atual) ou por dimensão? | SST designado | Validação de um fator marca todas as dimensões dele no grupo |
| P-E4-4 | Rota `/inventario-q1-rascunho` fora do menu e sem guarda por papel (dados 100% sintéticos). Entra no `pack.navigation` + `NAV_GROUPS` (AppShell é do Lovable)? | Fundadora + Lovable | Acessível só por URL, atrás do AuthGate |
| P-E5-1 | Empate (7,6%) entre texto único e seletor por papel | Fundadora | Segui com seletor por papel |
| P-E5-2 | Validação de entendimento com pessoas reais (trabalhador, liderança, SST) | Fundadora | Só há prova de componente/navegador com fixtures |
| P-E5-3 | Conferir a redação dos itens NR-1 citados como âncora (1.5.3.3, 1.5.4.3.1, 1.5.5.1.3, 1.5.4.2, 1.5.4.4.2.2, 1.5.7.3) com o texto vigente | Fundadora / SST | Âncoras vêm do plano da onda; não conferidas no repositório |
| P-OP-1 | Prova em banco descartável e na rota autenticada: Docker Desktop não iniciou nesta máquina em 09/12/2026 | Quem retomar | Nenhuma migration foi criada; a camada de banco não foi tocada nesta onda |

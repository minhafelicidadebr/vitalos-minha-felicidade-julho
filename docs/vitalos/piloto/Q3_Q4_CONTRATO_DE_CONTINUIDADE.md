# Q3 e Q4 · Contrato de continuidade

Referências locais da rodada: checkout educacional em `69935f0` e candidato empresarial em `bf53a2e`. O checkout educacional contém mudanças de outras frentes.

| Superfície | Evidência no código | Próxima entrega verificável |
| --- | --- | --- |
| Ondas e respondente | O schema de criação aceita PERMA e VIA_T. O respondente resolve o instrumento pelo registro de pesquisas. | Provar, em ambiente descartável, criação, link, resposta e fechamento para cada instrumento. Aceitar o código do instrumento no schema não comprova esse percurso. |
| Q3 · PERMA+V | Demonstração sintética, cálculo por fator e política de papéis existente. A leitura individual atual é recusada pela política. | Definir devolutiva ao titular em contrato próprio. Preservar a recusa de leitura individual pela gestão. Validar fonte, parâmetros e mapeamento para o IVO conforme os registros de prontidão. |
| Q4 · VIA-T | A rota usa VIAT_DEMO_ITEMS. Há devolutiva exploratória e motor demonstrativo. | Especificar instrumento, persistência privada e devolutiva ao titular. Tratar publicação coletiva como decisão independente. |
| IVO e Academia | O catálogo de lentes trata a mensuração Q3 como planejada. As atividades educacionais podem ser exploradas no escopo demonstrativo. | Definir uma leitura institucional publicada com referência opaca, instrumento e versão, versão de cálculo, período, escopo e estado. Uma prática escolhida pelo titular usa um contrato separado. |

## Decisões para o primeiro ensaio

- **Q3 privado.** Comparar devolutiva imediata com consulta autenticada posterior. O primeiro modelo reduz vínculo de identidade. O segundo oferece continuidade no perfil e exige uma regra de acesso pelo titular. A escolha e a fonte precisam estar registradas antes de abrir uma coleta real. Q3-09 rastreia essa decisão.
- **Q3 coletivo.** Usar o processo institucional de publicação da leitura agregada. Validar isolamento, volume mínimo e recortes antes de expor uma leitura no IVO.
- **Q4.** Provar primeiro a jornada individual em ensaio sintético. A leitura coletiva depende de método de cálculo e publicação próprios.

## Sequência de implementação

1. Conferir `wave-admin.functions.ts`, `wave-admin.server.ts` e o respondente no candidato empresarial. Reaproveitar a jornada de links para provar o ciclo comum com duas organizações.
2. Especificar a devolutiva de titular do Q3 ao lado de `q3-role-policy.ts`, com testes de titular, outra pessoa, gestão e outra organização. Manter a política em vigor até formalizar o mecanismo de acesso.
3. Reaproveitar a infraestrutura que passar na prova para o VIA-T. Levar ao IVO somente a leitura institucional cujo escopo permita publicação.

## Proteção na abertura de ondas

O contrato de habilitação contempla Q1 e Q2. A abertura de ondas aceitava PERMA e VIA_T no schema e seguia sem consultar a prontidão metodológica desses instrumentos. A criação de novas ondas empresariais para ambos agora retorna o estado de preparação antes das cotas e da emissão de convites. O bloqueio é explícito enquanto o protocolo estiver em preparação e precisará ser substituído pela habilitação real quando o contrato institucional estiver aprovado.

Os testes de abertura e prontidão passaram localmente. A captura e o encerramento têm provas com dependências simuladas. A prova integrada ainda precisa de banco descartável e de um mecanismo explícito para habilitar o ensaio sintético, sem disponibilizar a abertura para empresas reais.

## Prova local dos convites individuais

O adaptador foi exercitado com uma onda PERMA em Alfa e uma VIA_T em Beta. A prova confirma o agrupamento das gravações solicitadas pelo adaptador e a correspondência entre token e rota de convite. O banco foi simulado. As cinco suítes de convite, captura, administração, prontidão e ciclo da onda passaram com 62 testes e zero falhas.

A criação atual da onda e dos convites usa duas gravações. Se a segunda falhar, a API agora devolve a referência da onda já gravada com uma mensagem específica, e o painel atualiza a lista. O adaptador não executa compensação. A recuperação automática e a nova tentativa precisam de um contrato transacional ou idempotente testado no banco antes de liberar a operação.

## Prova PostgreSQL isolada

`scripts/verify-q3-q4-response-rpc.ps1` extrai a definição de `submit_wave_response` do repositório, cria somente a estrutura mínima em um container sem rede e roda a função do PostgreSQL com dois escopos organizacionais sintéticos. Nesta rodada a prova passou para vínculo de convite, recusa após expiração ou encerramento, reenvio, persistência com instrumento e versão, e ausência de leitura direta pelo papel respondente.

A prova também força um erro de gravação e verifica que uma nova tentativa com o mesmo convite consegue gravar uma única resposta. A aplicação preserva a mensagem de expiração ao abrir o convite e ao enviar uma resposta após o prazo. A prova SQL cobre a função e permissões do fixture. O ensaio com schema integral, API, navegador e publicação no IVO continua necessário. A abertura empresarial real permanece bloqueada para Q3 e Q4.

## Rodada de 09/12/2026 · branch `feat/q3-q4-mensuracao-continuidade`

Base: `integ/academia-composicao-2026-12-02` em `bf53a2e` (candidato mais recente). O recorte de `vitalos-ajuda-previa` entrou só nos 14 arquivos da passagem, mais este contrato e a prova PostgreSQL; nenhum arquivo das outras frentes foi transportado.

### Emissão de convites recuperável

A criação passou a ser uma única transação: `create_wave_with_invites` (migration `20261209120000_wave_creation_atomic_idempotent.sql`) grava onda e convites juntos, sob lock por organização, aplica a cota mensal dentro do lock e devolve a mesma onda e os mesmos links quando o painel repete o mesmo pedido (`requestId`). Não existe mais onda sem links. Uma repetição não consome cota, não registra novo evento e só envia e-mail aos convites que ainda não receberam. O mesmo pedido com outro instrumento ou quantidade é recusado (`request_conflict`). Chamadas sem `requestId` (scripts e jornadas antigas) seguem como pedidos novos.

### Habilitação do ensaio sintético

`VITALOS_Q3Q4_SYNTHETIC_REHEARSAL=enabled` só vale no servidor, com runtime e banco declarados locais e Supabase em loopback (`src/lib/env/q3q4-synthetic-rehearsal.ts`). O formulário e o payload não alteram esse estado. Fora dessas condições, a criação empresarial de PERMA e VIA_T continua bloqueada como "em preparação".

### Resultados por camada

| Camada | Resultado | O que ainda não cobre |
| --- | --- | --- |
| Servidor (bun) | Gate verde: 5093 testes, parity, tsc, secret-scan. Inclui repetição, pedido sem chave, habilitação do ensaio e recusas da RPC. | Dependências simuladas. |
| PostgreSQL descartável | `scripts/verify-wave-creation-rpc.ps1`: falha de convite desfaz a onda, repetição, conflito, plano alterado, cota, privilégio de `anon`, mesmo pedido em paralelo e pedidos diferentes disputando a cota. Sem o lock, a prova falha (teste de mutação). | Schema mínimo. |
| Pilha descartável · API e navegador | `scripts/integ-local/q3q4-journey.ts`: 25 de 25 verificações. Duas empresas Enterprise sintéticas, schema integral e permissões reais. | Uma resposta Q3 pelo navegador; as demais pela mesma server function da tela. |
| CI | Não executado. A jornada exige Docker e Edge locais. | — |
| Homologação | Não executada. | Ambiente eleito, instrumento aprovado e devolutivas. |

### Decisões que dependem de pessoas

| Decisão | Quem | Impacto enquanto pendente |
| --- | --- | --- |
| Aplicar `20261209120000` no ambiente compartilhado. O código novo chama a RPC; sem a migration, a criação de ondas falha. Código e migration precisam entrar juntos (o Lovable aplica migrations ao sincronizar a `main`). | Fundador | A branch não pode ir para a `main`. |
| Q3-09 · devolutiva privada (imediata ou recuperável, vínculo, quem acessa, o que se guarda). | Operador e responsável metodológico | Q3 segue sem coleta real. |
| Habilitação institucional de Q3/Q4 no banco. Hoje `resource_module` trata PERMA e VIA_T da Enterprise como `LEGACY`: o banco aceita e libera leitura sem entitlement, e só o servidor bloqueia. A habilitação real deveria ganhar módulo próprio (Q3/Q4) com o mesmo gate de Q1/Q2. | Fundador e operador | Defesa em profundidade incompleta. |
| Aprovação do instrumento PERMA+V na escala 1–5 (nativa 0–10) e do VIA-T de 48 itens para uso empresarial. | Responsável metodológico | Nenhuma publicação real no IVO. |
| Q4 coletivo: finalidade, metodologia e limiar próprios, como contrato separado. | Responsável metodológico | Q4 segue só no percurso individual demonstrativo. |

### Observação

A confirmação do envio diz ao colaborador quantas respostas já foram registradas na onda ("uma das 1"). Não identifica ninguém, mas revela o tamanho da base antes do limiar. Vale revisar com a decisão de devolutiva.
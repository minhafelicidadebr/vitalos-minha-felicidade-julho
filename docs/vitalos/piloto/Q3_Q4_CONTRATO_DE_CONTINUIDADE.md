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

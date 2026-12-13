# Limites da evidência nas decisões institucionais

Base `dfc85540` · revisão `codex/evidencias-transversais`

| Cenário sintético | Resultado esperado |
| --- | --- |
| Cobertura ESG parcial ou ambígua | Prontidão suspensa. O Relatório Global respeita a suspensão explícita mesmo com médias dimensionais disponíveis. |
| Ciclos incompatíveis | Panorama e Relatório Global suspendem a comparação simulada. Anexos seguem sua autorização própria. |
| Um alvo protegido no cenário de teste | Seis das sete intervenções continuam disponíveis. Omitir a intervenção de inclusão da classificação indica evidência insuficiente para estimar o efeito. O tema continua pertinente. |
| Histórico COPSOQ sem denominador, IVO ou consentimento | O selo mantém a prova do Domínio B separada e declara as lacunas. Atingir o mínimo de anonimato não mede adesão. |
| Selo em jornada | O resumo executivo só reconhece concessão com `granted`. |

## Reprodução e limites

Executar `bun test src scripts` e `node_modules/.bin/tsc --noEmit`. As regressões específicas estão em index-coverage.test.ts, esg-report-engine.test.ts e earned-seal.server.test.ts.

Antes do piloto, confrontar os estados acima nas telas com sessão autorizada e dados sintéticos. Conferir também os demais consumidores do IVO e as substituições por zero em indicadores auxiliares. A validação local não comprova autorização no banco, publicação Q2 ou aptidão para coleta real.

## Comparação setorial, fechamento e copiloto

Base `ec48211`. A simulação enterprise padrão contém um pilar protegido. Na verificação direta dos motores, `completeSimulation` e `comparablePair` retornaram falso. A comparação setorial, o fechamento e as propostas do copiloto ficam suspensos nesse cenário. A prévia em Privacidade explica a limitação sem atribuí-la à pessoa. Seus controles continuam disponíveis.

O índice de alinhamento tem escopo próprio. Com o canal autorizado na simulação, os quatro pares configurados continuam disponíveis porque nenhum depende do pilar protegido. Sinais e copiloto usam `simulationSignals` para juntar as percepções visíveis aos eventos agregados elegíveis. Sem um par válido, o índice inteiro fica indisponível. Não se completa a lacuna com valores fixos. O alerta precoce exige também série comparável.

A cobertura confere a estrutura recebida do motor. Não comprova que o instrumento foi publicado, que o consentimento está persistido ou que o ambiente institucional foi autorizado. Para revisão visual, conferir as cinco telas com a base padrão e com uma segunda base sintética completa. A decisão de suspender o fechamento simulado inteiro é conservadora e pode ser refinada para manter blocos independentes da comparação.

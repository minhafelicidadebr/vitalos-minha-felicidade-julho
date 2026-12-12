# Revisão empresarial · evidência, simulação e capacitação

Base `36ed1879dd25bf2c71ff9cf6df5da80091a87ed0` · branch `codex/cobertura-guias`

**Decisão recomendada.** Demonstrar como a VitalOS identifica lacunas e orienta a equipe. Manter o IVO composto, a previsão de evolução, a prontidão ESG e a certificação fora das promessas do piloto até que as metodologias e os dados permitam essas conclusões. O controle empresarial de prontidão permanece bloqueado. Nenhum dado foi acrescentado para completar artificialmente a base.

## Inventário para retomada

Executar `git status -sb && git rev-parse HEAD`. Conferir os consumidores diretos com `rg -l 'calculateIVO\(' src/routes | sort`. As 20 rotas encontradas são um recorte estático. A busca não detecta todos os consumidores indiretos, valores fixos ou reexportações.

| Recorte | Rotas | Resultado da inspeção |
|---|---|---|
| Comparação | /ivo, /evolucao, /devolutiva | A série exige pelo menos dois ciclos distintos, organização comum, mesma estrutura e pesos e pilares visíveis. As cinco leituras fictícias da série empresarial falharam em cobertura. A tela explica a lacuna antes de construir tendência. A devolutiva ilustrativa fica indisponível quando a base é insuficiente, inclusive seus blocos complementares. |
| Projeção | /trajetoria | Sem referência completa não há simulação de ganho. |
| Seleção | /pulse, /quiosque | Somente notas observadas, visíveis, finitas e dentro da escala podem selecionar perguntas. A falta de nota deixa de valer 500. A tela informa quando não há itens. |
| ESG | /esg | A tela conta indicadores com todos os pilares visíveis. A classificação fica suspensa se qualquer referencial estiver incompleto. Essa é uma escolha conservadora para a demonstração. |
| Escopo anterior | /clevel | Cobertura da simulação protegida na rodada anterior. |
| Orientação de estudo | /academia, /revisar | Há tratamento explícito da visibilidade no consumidor. Ainda falta homologar cada destino. |
| Prioridades | /prioridades, /experimentos | Rever hipóteses de ganho e a propagação de valores neutros antes de uso comercial. |
| Outras simulações e automações | /condominios, /copilota, /copiloto, /escola, /floresceria, /governo, /saude, /setores | Inventariadas. Não houve validação individual dessas oito rotas. |

As rotas /panorama e /relatorio-global consomem o cálculo ESG por outro caminho. A proteção da apresentação de /esg não é global. Verificar esses dois consumidores em seguida. A comparação estrutural tampouco comprova equivalência de população, instrumentos ou validade temporal.

## Ensaio comercial reproduzível

- Em /esg com o exemplo empresarial, conferir ESRS S1 com 4 de 5 indicadores completos, ODS com 4 de 6, GRI com 3 de 4 e FIB com 7 de 7. São contagens de cobertura sintética.
- Na Central, validar o rótulo de ambiente. Identificação de ambiente não libera operação. Com perfil e etapa confirmados, filtrar os materiais da etapa, abrir o guia do perfil e pedir à pessoa que explique qual decisão está autorizada. O mesmo botão remove o filtro. Na demonstração ou sem etapa disponível, o atalho não aparece.
- Em homologação autorizada, repetir com RH, liderança, SST e colaborador. Registrar separadamente localização da tarefa, conclusão sem ajuda e entendimento da diferença entre estudo e execução. Validar o acesso na rota de destino.
- A consulta real Q1–Q2, autenticação dos revisores, retirada em sessões abertas e homologação externa continuam separadas da demonstração. A capacidade DEVOLUTIVA permanece desabilitada. Antes de qualquer habilitação, substituir a origem sintética dos candidatos da cerimônia por uma origem institucional autorizada.

## Verificação econômica de contexto

Começar por `bun test src/engine/index/index-coverage.test.ts src/engine/index/pulse-engine.test.ts src/features/central/CentralView.dom.test.tsx`. Para integração, executar `bun test src scripts` com saída local e ler o resumo e as falhas. Conferir também TypeScript e ESLint. As adaptações manuais de Iterative Retrieval e Strategic Compact orientam a localização das fontes e esta passagem. Não há medição de tokens por tarefa ou compactação automática instalada por esta revisão.

Resultado local desta rodada · 33 testes focados e 5.215 testes na suíte completa, 18.500 asserções, zero falhas. TypeScript e ESLint dos arquivos alterados passaram. Sem ensaio autenticado em navegador nesta rodada.

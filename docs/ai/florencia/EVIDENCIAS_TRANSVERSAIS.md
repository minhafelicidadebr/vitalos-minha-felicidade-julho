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

## FlorêncIA na Central e no dashboard

Base `937b4a3`. O painel compartilhado explica a seleção editorial com o perfil, o sinal operacional e a presença de uma ação. O texto não usa o motivo livre do cartão, o destino, respostas individuais ou um modelo generativo. A fonte apresentada é o estado do ciclo na Central. A explicação não atesta validade científica, eficácia nem autorização para executar uma operação.

### Verificação com sessão sintética

1. Com RH e leitura publicada, abrir “Por que recebi esta orientação?” nas duas telas. Conferir a publicação e um único botão operacional. Retirar a capacidade e verificar que a orientação deixa de confirmar o acesso.
2. Em Q1 ou Q2 disponível, sem ação e sem aula, usar um estado de espera (sem tarefa, sem campanha, em coleta ou sem publicação). Abrir “Ensaiar uma situação”, formular uma resposta e revelar o exemplo. O caso não salva respostas, atribui pontos ou conclui uma medida.
3. Mudar o estado para falha ou proteção. A resposta anterior deve desaparecer. A explicação distingue consulta inconclusiva e leitura protegida. Acesso negado e módulo desabilitado também suprimem o ensaio.
4. Conferir a troca de perfil. RH pratica confidencialidade, SST verifica versão, liderança separa execução e efeito, colaboradores praticam escuta e direção avalia comparabilidade.

Os testes de lógica e DOM cobrem seleção, troca de estado e presença de botões. Os exemplos são propostas editoriais para revisão do IFT. Antes de afirmar ganho pedagógico, apresentar um segundo caso inédito por perfil e verificar se a pessoa identifica a evidência disponível, o limite da conclusão e a ação permitida sem ajuda.

## Aplicação em outro cenário por perfil

Base `0303eeb`. Em **Ensaiar uma situação**, a pessoa pode ler o primeiro caso, consultar uma resposta possível e escolher entre três decisões em um segundo caso fictício. Cada alternativa inadequada oferece uma pista própria. A tela distingue a primeira escolha correta da solução após uma pista. Fechar o ensaio descarta as tentativas. O exercício não calcula nota, envia respostas ou certifica competências.

| Perfil | Decisão trabalhada no segundo caso |
|---|---|
| RH | Atualizar a equipe sem reconstruir a participação por listas ou horários |
| Liderança | Separar adesão às pausas da avaliação da fadiga |
| SST | Confirmar a atribuição da versão alterada do anexo |
| Colaborador | Respeitar a escolha de adiar uma conversa |
| Direção | Reconhecer uma alteração na composição da população antes de comparar períodos |

A aula projetada pelo servidor continua prioritária. Quando presente, usa os desafios próprios da edição Q1 ou Q2, com seus gabaritos e verificações de integridade originais. Os cinco casos acima são conteúdo editorial local separado, disponível apenas na espera elegível sem aula e com a edição habilitada. Não fazem parte do resumo criptográfico da aula. A curadoria do IFT e a validação com usuários permanecem pendentes.

Na homologação, distinguir o acerto inicial na interface da aprendizagem demonstrada. A pessoa pode consultar a resposta do primeiro caso. Para avaliar transferência sem ajuda, apresentar posteriormente uma terceira situação inédita, pedir uma justificativa e verificar se ela identifica o limite da evidência e a decisão adequada.

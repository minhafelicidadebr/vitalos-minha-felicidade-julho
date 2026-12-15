# Central e METE · prova integrada de 12/12/2026

**Decisão recomendada** — aceitar a integração para revisão técnica. Manter a coleta real pendente de homologação e da configuração comercial do IFT.

Branch `codex/prova-integrada-central-mete`, base `428ac11`. Esta execução complementa a [prova SQL](PROVA_SQL_CENTRAL_METE.md). O [roteiro de reprodução](../../../scripts/integ-local/README.md#central-e-mete-no-chromium) inclui a alternativa ao ECR, com imagens do Docker Hub fixadas por digest.

## O que foi executado

Aplicação local em 8094, Chromium a 375 × 812, GoTrue, Kong, PostgREST 16.4 e PostgreSQL 17.11. A cadeia local aplicou 74 migrations com as duas exclusões históricas e as compensações do projeto. Organizações Alfa e Beta fictícias. Q1 e Q2 habilitados, flag FIB-T ativa e capacidade local ACTION_PLAN. O plano técnico pilot recusou criar a campanha FIB-T nas duas organizações. O ensaio prosseguiu com growth.

As transições foram disparadas pelo roteiro de integração com as funções do servidor. A publicação usou o serviço da aplicação com token do RH e a RPC aggregate_cohort_responses. A revisão usou q1_technical_review. O navegador abriu as rotas do produto com sessão autenticada, sem substituir as respostas do servidor. As telas foram reabertas a cada transição, sem exigir atualização em tempo real.

## Resultado observado

Cada linha compara sinal, texto do cartão, quantidade e destino dos botões primários em /central e na página do papel. O ensaio conferiu a largura do cartão. Nos passos de leitura publicada e revisão, o teste focou o botão e pressionou Enter nas duas origens.

| Sessão e condição | Resultado nas duas telas |
| --- | --- |
| RH Alfa em /rh, sem campanha | Preparar Q1 em /ivo-integral/preparar-q1 |
| RH Alfa com cinco respostas antes da publicação | Leitura protegida ou pendente, sem botão operacional |
| Mesmo RH após publicação | /ivo-integral/q2 abriu com a opção de definir prioridade |
| RH Beta com quatro respostas | Leitura protegida, sem botão operacional |
| RH Alfa com plano ativo | /ivo-integral/acoes |
| Q2 desabilitado, preparação do Q1 autorizada | Motivo de bloqueio do Q2 e acesso à preparação do Q1 |
| Falha real de consulta à tabela de campanhas | Erro sem botão operacional. Após restauração, Tentar novamente no painel recuperou o plano ativo |
| Medida interrompida pela liderança | Revisar a medida em /ivo-integral/acoes |
| SST em /sst designado com versão encaminhada | /ivo-integral/preparar-q1 abriu a memória encaminhada |
| Mesmo SST após revogação | Sem tarefa e sem botão. A rota recusou a leitura e o servidor recusou a resposta |

O painel técnico agora explica a falta de acesso ao SST. A memória e o formulário desapareceram ao simular o evento de retorno do foco e ao abrir novamente o endereço. A redesignação exigiu outro encaminhamento pelo RH. O SST pôde então pedir ajustes. O teste não mede o tempo de remoção em uma aba que permanece aberta sem nova consulta.

A jornada verificou pelas funções do servidor a execução pela liderança, o registro de evidência, a prática educacional e a devolutiva coletiva sem nome do responsável nem conteúdo da evidência. Eficácia continuou sem avaliação. A consulta independente encontrou plano e evidência apenas na Alfa.

## Limites da decisão

Foram 72 verificações registradas na jornada MO2 e 23 na de Q1/SST, incluindo 20 comparações de tela individuais em dez pares. O roteiro usa links mágicos locais. Ele não valida o domínio dos convites, entrega externa de e-mail, navegação integral por Tab ou a jornada visual completa da liderança e do colaborador.

Antes de coletar dados reais, confirmar o plano contratado e as habilitações, aprovar o domínio de convite e repetir as verificações em ambiente autorizado para Q1 e Q2. A prova local preserva os limites de ambiente do catálogo de capacidades. Nenhum plano comercial, domínio, banco compartilhado ou ambiente publicado foi alterado.

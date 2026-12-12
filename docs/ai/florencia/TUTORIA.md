# FlorêncIA · consulta editorial e prática de transferência

## Dois percursos independentes

**Curadoria.** Na raiz, executar `bun scripts/florencia-retrieve.ts CTA-PREPARE-CONVERSATION`. A chave exata corresponde a uma ação já estruturada. A consulta local restringe o escopo à demonstração Voz Segura da liderança empresarial agregada. Recalcula o laboratório e a vigência a cada chamada. Exige uma única correspondência publicada, com cobertura técnica aprovada. Um registro inválido interrompe a execução. Com o [registro atual](curadoria.json), o resultado esperado é unavailable.

A saída de um ensaio elegível contém alegação delimitada, ressalva, estudo, edição, impressão e vencimento. A seleção exclui gabaritos e decisões dos revisores. Os testes usam aprovações sintéticas em memória. Não copiar essas aprovações para o registro. Não há busca livre, embeddings, provedor externo, autenticação de revisores ou integração desse comando à aplicação. A chave reduz ambiguidade e permite testar revogação antes de escolher um índice semântico.

**Central.** Com uma lição disponível em Q1 ou Q2, abrir “Testar uma decisão”, resolver a questão do guia, escolher “Testar em outro cenário” e depois “Ver aplicação no meu papel”. O desafio opcional usa uma variação didática local. A fonte é a edição do guia com o exercício validado por lente, independente da biblioteca em curadoria. O servidor confere a integridade do conjunto incluindo pista, alternativas e explicação. A chave do componente inclui a versão do exercício.

| Situação simulada | O que observar |
|---|---|
| Filial com data de envio, sem registro de liberação | Reconhecer que o calendário não autoriza a coleta |
| Adoção de reuniões de turno sem avaliação de efeito | Documentar execução e distinguir a alegação sobre estresse |
| Primeira resposta incorreta | Uma pergunta orienta a revisão sem dar a alternativa |
| Segunda resposta incorreta distinta | A explicação explicita o critério |
| Resposta correta | Distingue primeira tentativa no desafio de resolução após pista |
| Recomeçar | Remove o histórico em memória e permite praticar de novo |

As opções usam botões nativos e o retorno usa uma região de status. A escolha não muda o ciclo ou a autorização. Não há pontuação, gravação de tentativas, atestado de aprendizagem ou classificação individual. “Primeira tentativa” refere-se apenas ao desafio na rodada atual. A pessoa pode ter recebido apoio anterior. O gabarito chega ao navegador em uma atividade formativa de baixo risco.

## Evidência e próxima validação

Rodar `bun test scripts/florencia-curation.test.ts src/features/central/GuidedLesson.dom.test.tsx src/lib/central/publication.test.ts`. Conferir separadamente os dois typechecks com `node_modules/.bin/tsc --noEmit` e `node_modules/.bin/tsc -p tsconfig.florencia.json`.

Em homologação, usar histórias inéditas reservadas e alternar a posição das opções. Registrar em agregado o número de participantes, quantos tentaram, quantos acertaram sem pista e quantos justificaram corretamente o limite da evidência. Separar desistências e acertos assistidos. Repetir com outro caso após intervalo. Um acerto em múltipla escolha ou a repetição do mesmo exercício não demonstra retenção. Verificar teclado, anúncio por leitor de tela e largura estreita em navegador antes de promoção.

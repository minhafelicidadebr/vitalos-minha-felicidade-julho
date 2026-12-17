# Cadeia de evidência da aprendizagem · da prática no exercício ao efeito avaliado

**Status (01/12/2026): proposta de método, para decisão.** Nada aqui aprova método nem cria coleta. O que já existe está marcado como "implementado" e remete ao código ou à spec. A camada L0 é a única nova em relação ao que o repositório já separa.

Base: `docs/vitalos/specs/efficacy-protocol-c8.md` (cinco camadas, protocolo registrado antes de avaliar), `src/engine/q5/q5-evidence-contract.ts` (execução, decisão, mudança observada, efeito avaliado), `docs/vitalos/specs/action-learning-loop.md`, `docs/vitalos/academia/CIENCIA_EM_PRATICA_PILOTO.md`.

## 1. Por que separar

Uma Academia pode produzir muita atividade e nenhuma evidência. Concluir um estudo, aplicar um acordo no trabalho e avaliar um efeito são fatos diferentes, com donos, dados e riscos diferentes. Misturá-los é o caminho mais curto para prometer impacto que ninguém mediu, o que a doutrina do produto proíbe ("mudança observada", nunca "impacto garantido").

## 2. As camadas

| Camada                         | O que afirma                                                                    | Quem vê                                                            | Onde vive hoje                                                                   | Estado                                                                                      | O que **não** comprova                                 |
| ------------------------------ | ------------------------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| **L0 · Prática no exercício**  | A pessoa percorreu um caso fictício e decidiu                                   | Só a própria pessoa                                                | `localStorage`, por conta e papel (`study-progress.ts`); "Salvo neste navegador" | Implementado no piloto                                                                      | Aplicação no trabalho, retenção, efeito                |
| **L1 · Aprendizagem relatada** | Alguém registrou o que aprendeu ao executar uma ação                            | Contagem agregada na síntese; texto só para quem tem acesso à ação | `evidence_records` (`aprendizagem`); contagem no Q5                              | Implementado                                                                                | Resultado: mostra o que as pessoas dizem ter aprendido |
| **L2 · Execução**              | A ação aconteceu                                                                | Responsável, RH, liderança conforme o contrato                     | `action_items` + `evidence_records` (`execucao`); `/ivo-integral/acoes`          | Implementado                                                                                | Melhora do indicador ou causalidade                    |
| **L3 · Mudança observada**     | Uma medida mudou entre duas leituras **comparáveis e publicadas**               | Quem pode ver a leitura (k ≥ 5)                                    | Comparação de leituras publicadas de ciclos diferentes                           | **Lacuna:** o contrato não traz comparação; a síntese mostra "Sem comparação disponível"    | Causa                                                  |
| **L4 · Efeito avaliado**       | O critério predefinido foi cumprido; atribuição causal só com desenho declarado | Revisor e quem o protocolo indicar                                 | Protocolo C8 (registrado **antes** de avaliar)                                   | Motor e persistência provados só localmente; migration não aplicada em staging nem produção | Nada sem protocolo e parecer                           |

Mapeamento com as cinco camadas da spec C8: L1 = Aprendizagem; L2 = Execução; L3 = Mudança observada; L4 = Alcance da meta e Atribuição causal. L0 vem antes de todas e **não entra** na cadeia institucional.

## 3. Regras de passagem (nunca converter uma camada em outra)

1. Concluir um estudo (L0) não gera L1, L2 nem índice. Progresso na Academia **nunca** altera IVO, XP, avaliação de desempenho, promoção ou remuneração.
2. Recomendação educacional não prevê efeito. A justificativa da recomendação diz o motivo, não o resultado esperado.
3. L2 não vira L3, e L3 não vira L4: "a ação foi feita" não prova melhora, e melhora não prova que a ação causou.
4. Uma camada sem dado é dita como vazia, com o que falta, e não é preenchida por estimativa.
5. Domínio A (florescimento) e Domínio B (risco) seguem separados também aqui.

## 4. O que a Academia e a Bem-Estar TV podem levar para a organização

Hoje, **nada**: o progresso do L0 fica no navegador. Proposta para quando houver decisão:

- **Só por escolha da pessoa:** "Levar ao Agir" transforma uma prática em _proposta de ação_ (origem: estudo ou episódio; responsável e revisão definidos por quem decide). A partir daí entra em L2 pelo caminho já existente e deixa de ser L0.
- **Agregado, nunca individual:** contagens por estudo ou tema (concluídos, revisados, retomados) só aparecem para coortes com k ≥ 5, sem identificação, sem tempo por pessoa, sem ranking e sem resposta individual no cliente.
- **Consentimento explícito** e finalidade escrita antes de qualquer agregação (mesmo princípio da camada de privacidade já existente).

## 5. Declaração obrigatória de cada estudo ou episódio

Todo conteúdo novo declara na ficha (já é a forma do catálogo de Ciência em prática):

| Campo                    | Regra                                                                                                |
| ------------------------ | ---------------------------------------------------------------------------------------------------- |
| Camada máxima que produz | L0, ou L0 com proposta ao Agir; nenhum conteúdo produz L3 ou L4                                      |
| Fonte                    | Resumo ou texto conferido (`abstractChecked`); sem resumo, a ficha não afirma efeito e fica pendente |
| Hipótese pedagógica      | Rotulada como tal, separada do que a fonte observou                                                  |
| Limites                  | O que a fonte não estudou (por exemplo, trabalho, equipe, organização)                               |
| O que **não** comprova   | Escrito em uma frase                                                                                 |

## 6. Medidas de produto

| Permitidas                                                                                      | Proibidas                                            |
| ----------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Estudos concluídos e revisados, retomadas e propostas ao Agir, **agregados por coorte (k ≥ 5)** | Ranking ou comparação de pessoas                     |
| Tempo até a primeira descoberta útil no catálogo (teste de produto, sem identificar pessoas)    | Tempo ou frequência por pessoa mostrados a terceiros |
| Qualidade da decisão em um caso novo (avaliada no exercício, vista só pela pessoa)              | Nota, gamificação tóxica, ligação com desempenho     |

## 7. Como saber se a Academia funciona (a decidir por método)

Não se mede "funciona" com contagem de uso. O caminho coerente com o que já existe:

1. **Pergunta de avaliação** escrita antes: por exemplo, "equipes cujos líderes fizeram o Plano Se–Então registram mais ações com responsável e revisão definidos?". Isso é L2, não efeito.
2. **Indicador de execução** no protocolo C8 (`kind = execucao`), com `claimScope = execucao`, nunca apresentado como melhora de resultado.
3. **Mudança observada (L3)** só quando houver duas leituras publicadas comparáveis (mesma coorte, versão do instrumento e do cálculo).
4. **Efeito (L4)** só com protocolo registrado antes, revisor distinto do responsável e desenho declarado para qualquer afirmação causal.
   Quem aprova o protocolo de avaliação da Academia e a definição de "diferença relevante" é uma decisão humana ainda aberta.

## 8. Lacunas e próximos passos

| Lacuna                                    | Efeito                                              | Próximo passo                                                               |
| ----------------------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------- |
| L3 sem comparação de leituras no contrato | A síntese não mostra mudança observada              | Decisão de método sobre a comparação e o contrato correspondente            |
| Nenhum caminho institucional para o L0    | Aprendizagem individual fica invisível, por desenho | Especificar "Levar ao Agir" e a agregação k ≥ 5, com consentimento          |
| Ficha do Plano Se–Então pendente          | Não pode afirmar efeito                             | Ler o resumo ou o texto de Gollwitzer e Sheeran (2006) com acesso ao editor |
| Migration do protocolo C8 só local        | L4 não existe em ambiente real                      | Decisão de homologação e autorização própria                                |
| Definição de "diferença relevante"        | Qualquer diferença fica só descritiva               | Decisão metodológica                                                        |

## 9. O que isto **não** faz

Não coleta dado, não cria tabela, não altera o contrato do Q5 e não decide método. É o critério para revisar a próxima entrega da Academia e da Bem-Estar TV: cada uma diz até que camada chega e o que não comprova.

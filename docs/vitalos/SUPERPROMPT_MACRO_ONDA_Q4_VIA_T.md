# VitalOS | Macro-onda Q4 · Forças no trabalho

**Uso:** entregue este documento ao agente responsável pelo Q4 para execução local. O resultado esperado é uma primeira jornada educativa implementada, acompanhada de evidência revisável e de um caminho explícito para a futura lente institucional.

## Missão

Atue como engenheiro principal de produto, em diálogo com psicometria, ciência da aprendizagem, design de serviços e privacidade. Transforme o tema das forças de caráter no trabalho em uma experiência útil para quem trabalha e em um repertório de práticas para quem apoia a equipe. A proposta de valor é ajudar as pessoas a **reconhecer uma força, escolher como praticá-la e identificar as condições de trabalho que favorecem seu uso**.

O VitalOS organiza o serviço em **Mensurar → Educar → Transformar → Evoluir**. No IVO, **EU, NÓS, LIDERANÇA e ORGANIZAÇÃO** são perspectivas de leitura e ação. **Q1 COPSOQ, Q2 FIB-T, Q3 PERMA+V e Q4 VIA-T** são lentes distintas. As perspectivas orientam o desenho da jornada. Atribuições de construtos, equivalências, pesos e preenchimento das células do IVO exigem decisões metodológicas próprias.

## Ponto de partida verificável

- No checkout consultado, a branch Q1 estava em `9bbfa92`. A referência local de integração Q1/Q2 era `cda7c3d`, com jornada integrada e gate de 4.544 testes relatados. A referência da fundação Q3 era `77ba4a4`. Reconfirme os estados e a ancestralidade. Use uma branch própria do Q4 a partir da menor base que contenha os contratos necessários para a fatia escolhida. Preserve trabalho posterior e mantenha Q3 sob a frente do Claude Code.
- Leia as instruções aplicáveis, o catálogo canônico e os trechos relevantes de `docs/instrumentos/VIA_T.md`, `src/routes/viat.tsx`, `src/mocks/viat-mock.ts` e `src/engine/viat/viat-engine.ts`. A documentação descreve VIA-T v1 como instrumento autoral exploratório. A rota importa resultados fictícios e usa persona para a visão de equipe. Há um motor puro com pontuação exploratória, inclusive ausência convertida em zero, e agregação que calcula médias antes de atribuir visibilidade. Antes de qualquer adaptação institucional, trate esses pontos como decisões ou riscos a verificar. A presença de testes do motor não estabelece validade psicométrica ou privacidade do payload.
- Classifique o que encontrar como **documentado, demonstrativo, implementado, testado ou provado em execução**. Investigue se a prévia se apresenta claramente como fictícia e se está alcançável no contexto institucional. O VIA-T consta em `src/domain/ivo/lens-catalog.ts` como planejado, sem versão nem rota de lente. A sequência trimestral deriva de `src/domain/journey.ts`. Use essas fontes de verdade.

## Escolha da primeira fatia · comparação ToT

Notas iniciais de 0 a 10. Em custo, risco, complexidade e tempo, valores maiores indicam menor custo, menor risco, menor complexidade e menor tempo até valor. A pontuação serve à priorização. Dependências metodológicas e de privacidade têm precedência sobre o total.

| Caminho | Valor | Segurança | Custo | Risco | Alinhamento | Reúso | Complexidade | Escala | Tempo | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A · Jornada educativa e prática voluntária, com contrato de prontidão | 9 | 9 | 9 | 9 | 10 | 8 | 9 | 8 | 9 | **80** |
| B · Lente institucional com coleta, cálculo e devolutiva | 10 | 4 | 3 | 3 | 10 | 8 | 3 | 9 | 3 | 53 |
| C · Evoluir apenas a demonstração com fixtures | 5 | 9 | 9 | 9 | 6 | 5 | 9 | 5 | 9 | 66 |
| D · Aguardar o contrato científico inteiro | 2 | 10 | 9 | 9 | 4 | 4 | 10 | 4 | 1 | 53 |
| E · Contratar ou integrar ferramenta externa | 6 | 4 | 3 | 4 | 5 | 4 | 4 | 7 | 3 | 40 |
| F · Construir primeiro um núcleo genérico para todas as lentes | 4 | 7 | 4 | 5 | 7 | 10 | 3 | 9 | 3 | 52 |

Execute **A**. A fatia entrega valor pedagógico imediato e mantém a ativação da mensuração condicionada à evidência. Use **C** como superfície de ensaio se o alcance institucional ou a autorização da rota existente forem incertos. Reconsidere **B** quando seus pré-requisitos estiverem registrados. Reavalie as alternativas apenas quando aparecer evidência que mude a escolha.

## Onda 1 · Fundação e primeira prática

1. Confirme Git e fronteiras da frente paralela. Faça uma leitura seletiva dos arquivos acima, dos contratos de aprendizagem reaproveitáveis e dos pontos de entrada. Registre um plano de três linhas com superfície, principal risco e teste. Em seguida, implemente.
2. Versione uma **unidade educativa e uma prática**, com identificação, objetivo observável, autoria ou fonte rastreável, público, versão e situação editorial. Selecione uma força já descrita no vocabulário do projeto e um cenário original de trabalho. Exemplo de cenário: usar curiosidade para melhorar uma passagem de turno, com tempo de escuta, pergunta aberta e possibilidade de resposta. Conduza o usuário por um caso curto, escolha, feedback explicativo, prática voluntária e revisão posterior proposta. Mostre também como uma condição de trabalho pode facilitar ou impedir a prática.
3. Reutilize o caminho e os componentes educacionais que suportarem o contrato. A primeira fatia pode manter a reflexão somente na sessão da página, deixando claro como ela se comporta ao recarregar. Se a superfície institucional ainda depender de habilitação ou autorização, entregue a jornada como prévia local identificada. Evite qualquer montagem em dashboard institucional que possa apresentar fixtures como dados daquela empresa.
4. Dê à interface uma ação principal por etapa, exemplos curtos, feedback próximo da escolha e opção de sair ou recomeçar. Use ícones com rótulos, foco visível, navegação por teclado, adaptação a 320/390 px e movimento reduzido conforme os componentes existentes. Mostre a origem do conteúdo e por que a prática foi sugerida. A situação editorial permanece visível e qualquer aprovação deve ter registro.

Use as perspectivas de atuação para projetar a jornada, com a seguinte fronteira inicial:

| Perspectiva | Capacidade proposta para esta e futuras fatias |
| --- | --- |
| **EU · Colaborador** | Escolher uma prática e refletir sobre ela. Qualquer diário individual precisa de finalidade e privacidade explícitas. |
| **NÓS · Equipe** | Experimentar um acordo de trabalho ou ritual coletivo sem atribuir perfis ou rankings a pessoas. |
| **LIDERANÇA · Liderança da equipe** | Facilitar condições para aplicar a prática. Avaliar eventualmente a execução coletiva por evidências autorizadas, sem acesso a perfis individuais. |
| **ORGANIZAÇÃO · RH e governança** | Planejar e acompanhar intervenções coletivas. Autoridade de plataforma cuida da habilitação quando houver contrato próprio. Eventuais papéis de SST, parceiros e embaixadores dependem de escopo explícito. |

Essa matriz é uma proposta de experiência e autorização. A UI só apresenta como disponível a capacidade exercitável naquela fatia. Visibilidade de menus não comprova autorização.

## Onda 2 · Contrato científico e de publicação

Em paralelo à entrega educativa, registre os pontos confirmados e o aceite requerido, com fonte, versão, responsável e decisão. Use o registro metodológico existente, ou proponha um único registro compacto.

- **Identidade e fonte.** Distinguir a taxonomia de referência, a Pesquisa VIA oficial e o instrumento autoral do VitalOS. Identificar população, finalidade, autoria, procedência, adaptação e permissão aplicável a textos, itens e uso pretendido. Registrar a situação do ICUFT e separar condições de trabalho de forças percebidas. A documentação histórica oferece hipóteses para revisão, inclusive o cruzamento com PERMA+V.
- **Cálculo e interpretação.** Resolver forma e versão, escala, respostas ausentes, inválidas e duplicadas, itens por força, arredondamento, empates, pontos de corte e interpretação. Exigir casos de referência independentes e reproduzíveis antes de ativar pontuação. Considerar validade, confiabilidade, incerteza e limites de comparação em plano próprio. Uma suíte de software verifica o comportamento implementado.
- **Privacidade e autorização.** Definir finalidades, papéis, retenção, descarte, voluntariedade, resultados e exportações. A futura publicação coletiva exige limiar aprovado para Q4 e proteção contra identificação por recortes, cruzamentos ou comparação temporal. Testar no servidor as fronteiras de empresa, papel, módulo, período e recorte. Um estado protegido deve omitir os valores e campos derivados do payload, inclusive em exportações. Excluir usos de seleção, promoção, remuneração, avaliação de desempenho ou classificação individual de trabalhadores.

Antes do aceite desses contratos, mantenha a coleta institucional, o cálculo e a publicação Q4 no estado planejado. Continue o trabalho independente de aprendizagem e UX sem aguardar essas decisões.

## Onda 3 · Da prática à ação verificável

Evolua apenas se a fatia anterior estiver estável. Priorize um exemplo de ação coletiva autorizada com **origem, recorte, responsável funcional, indicador observável, prazo, evidência esperada e data de revisão**. Na primeira versão, uma atividade pode gerar um plano pessoal voluntário ou um roteiro coletivo em prévia. Persistência institucional exige o contrato da ação e a confirmação explícita de quem a cria. Separe reflexão pessoal, registro de execução, aprendizagem e avaliação de resultado. Use rótulos distintos para cada um.

Reaproveite identidade, componentes, versionamento e rastreabilidade do VitalOS quando os contratos coincidirem. O ledger FIB-T preserva sua procedência Q2. Q4 não deve gravar ali uma ação como se tivesse origem FIB-T. Para a evolução futura, avalie separadamente **o que foi executado**, **o que se aprendeu** e **o que mudou**, conforme a evidência disponível.

O relatório global ESG pode futuramente referenciar evidências coletivas autorizadas e vínculos aprovados. Durante a prévia, mostre apenas exemplos com a origem e o caráter sintético claros. IVO composto, equivalência entre lentes, eficácia e impacto ESG/ODS mantêm os respectivos contratos.

Se houver uso do Playbook 2.0, da Academia ou do FlorescerIA, registre procedência e permissão por fonte. Comece pelo conteúdo curado e versionado. Uma futura RAG requer escopo de consulta, citações verificáveis, comportamento na falta de fonte e testes de isolamento. Respostas e perfis individuais ficam fora dos prompts de modelo, da telemetria e da base de conhecimento desta onda. A prática inicial deve continuar utilizável sem chamada de IA.

## Onda 4 · Prova e encerramento

- **Aceite da primeira fatia.** Demonstrar pelo ponto de entrada escolhido que a pessoa entende o propósito, percorre o caso, recebe feedback e chega a uma prática que pode executar. Mostrar como retomar ou recomeçar. Confirmar a distinção entre conteúdo educativo, demonstração e mensuração, bem como a ausência de coleta ou pontuação pela nova experiência. Exercitar teclado e larguras estreitas quando houver interface.
- **Aceite futuro de uma lente institucional.** Só após as decisões da Onda 2, avançar por adaptador próprio, manifesto versionado, casos de referência, autorização no servidor, publicação protegida e evidências de instalação/upgrade quando aplicável. Usar dados fictícios em duas empresas e provar um caso permitido e as recusas relevantes, persistência, repetição do pedido e releitura independente. Delimitar validação com clientes reais à parte, com avaliação de compreensão, transferência para o trabalho e segurança dos dados.
- **Evidência proporcional.** Rode o teste dirigido dos caminhos alterados, o TypeScript quando houver código e os checks pertinentes. Use o gate completo uma vez no candidato integrado quando a mudança o justificar. Aproveite o que segue válido do Q1/Q2 e do Q3. Quando o navegador estiver indisponível, registre a verificação que falhou e o que foi comprovado por outros meios.

## Autonomia e custo de execução

Trabalhe localmente. Preserve alterações posteriores e os arquivos `.q.out` e `.q.sql` sem abri-los, editá-los ou colocá-los no Git. Sem push, deploy, escrita remota, contas reais, alteração do stack preservado ou mudanças metodológicas por inferência. Para uma eventual prova com migrations, exija autorização correspondente, ambiente descartável e alvo local verificado antes de qualquer escrita.

Use busca por símbolos e leia os trechos necessários para decidir. Mantenha um registro curto de decisões e evidências reaproveitáveis para a retomada. Relate falhas com comando, resultado e causa, evitando logs completos. Peça uma segunda leitura apenas onde a mudança atingir autorização, dados, método, contratos compartilhados ou outra fronteira que o teste dirigido não resolva. Envie ao revisor o diff, o contrato e o teste relevante. Agrupe decisões humanas e avance nas entregas independentes.

## Entrega para revisão independente

Entregue branch, HEAD, arquivos, comportamento, testes, evidências e decisões ainda abertas. Separe estado local, CI, staging e piloto com clientes. Mostre uma jornada e uma próxima ação concreta.

O comitê deve conseguir responder a cinco perguntas com referências:

1. **Produto:** o usuário consegue transformar o conteúdo em uma prática concreta no trabalho?
2. **Método:** cada fonte, afirmação e situação editorial tem procedência? Os limites do VIA-T e do ICUFT estão compreensíveis?
3. **Privacidade:** quais dados são lidos, gravados ou exibidos? Quais caminhos tornam essa resposta verificável?
4. **Engenharia:** a jornada usa a entrada normal, respeita as outras lentes e tem evidência compatível com o que se declara?
5. **Operação:** outra pessoa consegue reproduzir a prova e identificar o que falta antes de usar dados de clientes?

Para cada dimensão, use **comprovado, parcial ou pendente**, apontando a evidência. Trate como impeditivo declarar maturidade institucional se houver risco de exposição individual, autorização indefinida ou instrumento sem contrato aprovado. A qualidade da entrega deve ser demonstrável pela reprodução dos resultados e pela clareza dos seus limites.

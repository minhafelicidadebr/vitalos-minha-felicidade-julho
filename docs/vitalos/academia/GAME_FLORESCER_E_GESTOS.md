# Diplominha Florescer e gestos de aprendizagem

O percurso demonstrativo une a conclusão na Academia, o histórico de FT e uma escolha voluntária de aplicação. No Laboratório, Q1 sugere ações sobre prioridades e carga. Q2 sugere ações sobre escuta e devolutiva. Na Bem-Estar TV, a janela identifica a palestra e oferece a reflexão da ficha como ponto de partida.

| Etapa | O que a pessoa consegue fazer nesta rodada | Fronteira da próxima integração |
| --- | --- | --- |
| Mensurar | Enviar a pesquisa e consultar o recibo conforme o fluxo disponível. O Game explica a distinção entre mobilização e resposta. | A campanha recebe somente um agregado elegível e protegido pelo contrato institucional. |
| Educar | Completar o Laboratório Q1 ou Q2 ou uma ficha de vídeo, registrar a conclusão demonstrativa, personalizar o diploma e criar um gesto. | A emissão verificada e o crédito real dependem do evento de conclusão e da regra versionada no servidor. |
| Transformar | Preparar uma mensagem ou convite em PDF que pode ajudar a iniciar uma ação. | Registro no Agir e eventual reconhecimento institucional usam o evento autorizado de ação realizada. |
| Evoluir | Explorar ofertas por etapa, missão e forma de acesso. O exemplo de biblioteca distingue acompanhamento e entrega. | Uma entrega real usa o registro da organização responsável, com data e evidência. |

## Componentes e contratos de composição

- `FlorescerRecognition` apresenta a lista de requisitos, o crédito demonstrativo, a prévia com nome e o gesto opcional. O nome e o conteúdo digitado ficam na visita. O histórico local guarda o evento de conclusão, a data e o crédito demonstrativo.
- `NextKindness` recebe atividade de origem, tema didático e reflexão opcional. Escolha direta e “Surpreenda-me com uma ideia” acessam o mesmo conjunto de destinos. A tela oferece texto editável e PDF gerado no dispositivo.
- `VitrineEditorial` combina filtros locais com a entrada por etapa ou missão. As ofertas declaram forma de acesso no catálogo, usada tanto na ficha quanto na busca. O gerador de gestos também tem entrada gratuita nessa página.
- `responder.tsx` preserva envio e recibo. O envio aceito deixa de criar um novo crédito individual de FT. Eventos históricos não são apagados.

## Decisões para a banca

O motor institucional de ofertas existente resolve elegibilidade sem ler saldo de FT. O catálogo demonstrativo continua separado da economia real. Uma proposta de resgate por FT requer uma decisão de produto sobre essa fronteira, mais uma regra de elegibilidade e operação no servidor.

O copiloto do checkout oferece um caminho determinístico. A janela de gestos usa curadoria explícita e texto editável. Para conectar um provedor generativo, encaminhe somente o tema aprovado, o destino, o formato e a linguagem escolhida. Nome, mensagens privadas e dados de mensuração ficam no dispositivo. Uma saída inválida deve deixar disponível a sugestão editorial. Envio para outro usuário ou publicação em mural são fluxos institucionais separados, com aceite, visibilidade e retirada.

Para a revisão, percorra uma missão Q2 até a conclusão, escreva um cartão, mude para o poema e volte ao cartão. Confira o histórico de FT em seguida. Depois, na Lojinha, combine etapa, missão e forma de acesso e examine como a ficha descreve seu acesso.

## Provas locais

Base `69935f0` com alterações locais. A regressão focada passou com 58 testes e zero falhas, incluindo reconhecimento Q2, edição de gesto, PDF, filtros da Lojinha e motores de participação e captura. Typecheck e ESLint nos arquivos revisados passaram. No navegador, o filtro Educar com meta coletiva retornou duas ofertas. A janela do gesto abriu a opção de poema, coube na largura efetiva de 500 px e devolveu o foco ao botão ao fechar com Escape. O PDF de amostra foi renderizado e inspecionado. Leitor de tela, aparelhos físicos e confirmação do download pelo navegador permanecem abertos.

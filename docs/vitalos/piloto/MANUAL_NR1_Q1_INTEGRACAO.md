# Manual NR-1 na prática · integração e revisão

## Escopo da edição 1.0

O manual cobre o recorte psicossocial do GRO e identifica o apoio da VitalOS em cada etapa, a maturidade da prova e o que cabe à organização. A referência do produto é a rodada N da Onda 2, código validado em `8000544`, relatório em `19eac5a`. A cobertura descrita é de ensaio local com dados sintéticos. O registro da rodada permanece separado do estado de homologação e do uso real.

## Pontos de composição

- A Biblioteca está em `/manuais/index.html`. O Guia da Minha Jornada oferece o link após carregar o contexto institucional.
- A preparação do Q1 e a revisão técnica usam o componente `Q1ManualLink`, com destinos fixos para os capítulos pertinentes. O material abre em outra aba para preservar a tarefa da pessoa. Os arquivos estáticos contêm conteúdo institucional genérico, acessível diretamente, e exemplos fictícios.
- A tela de inventário da Onda 2 pertence ao candidato que contém `19eac5a`. Ao reconciliar os checkouts, use um link editorial fixo para `/manuais/nr1-q1-v1.html#protegido` no ponto de ajuda, com nova aba e `rel="noopener noreferrer"`. A URL é a mesma para qualquer estado de indisponibilidade.
- No candidato com Central de Implementação, o card existente pode apontar para a edição `nr1-q1-v1.html` e seu PDF, usando o contrato editorial da Central.

## Como atualizar

1. Revise `src/domain/guide/nr1-q1-manual.json`, incluindo fontes, escopo e evidências da versão.
2. Rode `node scripts/render-nr1-q1-manual.mjs` para renderizar a biblioteca e o guia em `public/manuais/`.
3. Gere o PDF a partir da página do manual em A4 com estilos de impressão e imagens da marca. Preserve o arquivo e os links da edição anterior ao mudar a versão.
4. Valide as âncoras em ambas as representações, o download da Biblioteca e a leitura em tela estreita e por teclado. Registre prova por papel no candidato de homologação.

O manual passa a ter parecer institucional quando os responsáveis por SST, interpretação normativa e produto registrarem a revisão. Para avaliar compreensão com o IFT, use a atividade formativa e o kit da rodada N com capturas fictícias, códigos de participante e gabarito reservado à facilitadora.

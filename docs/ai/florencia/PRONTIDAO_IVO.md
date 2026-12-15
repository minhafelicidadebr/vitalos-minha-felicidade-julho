# VitalOS · parecer de prontidão do IVO e dos painéis

Base de revisão `ff5fc2b` · 12 de dezembro de 2026

**Decisão recomendada.** Prosseguir com a homologação autorizada dos instrumentos Q1 e Q2. Manter a classificação composta e a comparação de maturidade fora da oferta empresarial até aprovação metodológica e verificação da cobertura. A prova do fluxo sintético não autoriza coleta.

## O que mudou na decisão

| Fronteira | Evidência | Consequência |
|---|---|---|
| Perfis | O catálogo inclui CHRO e CIPA. A perspectiva da Central não os equipara ao RH e SST | O auxiliar meteRoleFor deixa de inferir essas equivalências. Ele não é um autorizador e não era chamado pelos painéis. A divergência entre painel e sessão continua levando à Central. DGP_RH e SESMT_SAUDE seguem a orientação do guia. A revisão SST continua exigindo SST_PROFISSIONAL e designação |
| /ivo-integral | A rota construía uma matriz vazia inclusive durante carregamento, falha ou recusa | A matriz e o painel de cobertura aguardam consulta bem-sucedida. A ausência confirmada de onda permanece distinta de erro. A elegibilidade exige as quatro dimensões distintas, método vigente, mapeamento e evidência disponível |
| /ivo e /clevel | A simulação empresarial inclui um pilar protegido. O motor legado usa o centro da escala para a contribuição ausente | Os recortes incompletos exibem cobertura dos pilares em vez de nota, tendência ou faixa. A comparação em /ivo é retida se qualquer ciclo estiver incompleto. Custos e riscos em /clevel seguem fictícios |
| /pipeline-dados | O exemplo empresarial da onda PERMA contém nove dos dezesseis pilares | A prova sintética retorna score e maturity nulos, sem escores de lentes. A atestação do índice e o controle foundation.pipeline_attestation ficam bloqueados. O resultado empresarial passa de cinco para quatro controles de fundação aprovados. O exemplo escolar mantém cinco |
| Academia | Progresso em dois cenários por tema | A segunda decisão correta permite concluir o tema uma vez por montagem. Não há ranking, pagamento, persistência, perfil psicológico ou prova de aprendizagem |

O contrato ServerIndexProof agora admite score e maturity nulos. Consumidores externos à base precisam respeitar ambos os campos. O teste de regressão usa a mesma base empresarial com dezesseis pilares sintéticos de média três e obtém 500. Remover, proteger ou substituir um pilar por uma chave estranha impede a classificação. Portanto, bloquear pelo valor 500 seria incorreto.

## Roteiro para o comitê

1. Confirmar com o IFT as atribuições de CHRO e CIPA antes de mapear capacidades. Testar vínculo real, mudança de organização e retirada de designação na rota de destino.
2. Em homologação, repetir sessão de RH sem onda, leitura protegida, falha e publicação elegível. Confirmar a distinção entre leitura nativa e índice composto. Solicitar à direção que explique qual afirmação ainda não é sustentada.
3. Verificar o instrumento de origem e seus mapeamentos. Investigar se a onda parcial deve produzir apenas evidência nativa. Não criar respostas ou preencher pilares ausentes para fazer a prova passar.
4. Para promover a classificação institucional, exigir método e mapeamentos aprovados, critérios de cobertura e validade, controle de supressão e revisão dos demais consumidores do motor. O cálculo legado não mudou. Outras simulações que usam calculateIVO, como /esg e /evolucao, ficam fora desta garantia.
5. Testar com pessoas se encontram a ação, entendem a proteção e resolvem um caso inédito. Registrar desistências separadamente de conclusão assistida.

## Verificação local

A suíte `bun test src scripts` inclui o controle de prontidão empresarial e o controle positivo escolar. Executar também `node_modules/.bin/tsc --noEmit`. O Chromium em 320 e 1280 pixels renderizou isoladamente a cobertura da simulação empresarial e a prática de pausas com CSS do projeto. O link apontou para /ivo-integral e a sequência por teclado avançou para um de quatro temas, sem rolagem horizontal. Não houve navegação autenticada, ensaio com banco compartilhado, teste de leitor de tela ou validação científica.

## Revisão de validade temporal e interpretação · 14 de dezembro de 2026

Base `66a5e64`. O consumidor `/ivo-integral` usa a matriz para apresentar leituras nativas e o painel de cobertura para explicar a composição do índice. A nova seção sobre comparação é educativa. O painel recebe uma cobertura de cada vez e não compara períodos.

### Contrato de datas

A projeção Q2 em `src/lib/ivo/ivo-q2-reading.server.ts` registra a geração da consulta em `generatedAt`. Antes, a matriz também usava esse instante para verificar a validade da medição. O teste sintético reproduziu elegibilidade indevida quando a consulta era recente e faltava o dia da medição. A rota atual não fornece prazo, método aprovado nem mapeamentos aprovados. Não há evidência de que ela tenha divulgado uma classificação por esse defeito.

A extensão opcional `measuredOn` do contrato de lente aceita o dia civil de medição informado pela fonte. A matriz separa `consultedAt` de `lastMeasuredAt`. A FIB-T atual não preenche a nova propriedade. Não deduzir o dia a partir da publicação ou do acesso. O IFT ainda precisa definir a referência temporal do instrumento e a política D7.

Com janela configurada, a idade em dias civis precisa estar entre zero e o prazo inclusive. Prazo inválido ou referência ausente suspende a elegibilidade. Quando nenhuma fonte válida sustenta uma dimensão, data desconhecida, futura ou impossível gera “Validade não confirmada”. Se todas as medições conhecidas excedem o prazo e não há datas incertas, a dimensão fica desatualizada. Na presença de fontes mistas, só as vigentes são listadas como contribuintes. Sem janela, permanece a regra anterior. Não foi escolhido um prazo padrão.

### Verificação

- Repetir `bun test src/engine/ivo/ivo-coverage.test.ts src/components/ivo/IvoCoveragePanel.test.tsx src/components/ivo/IvoLensMatrix.test.tsx`.
- No Chromium, o painel isolado sem leituras abriu a explicação por Tab e Enter em 320, 360 e 1280 px, sem rolagem horizontal do documento.
- Na homologação, repetir a consulta da mesma onda em datas distintas e conferir a proveniência. Antes de comparar, revisar períodos, população, cobertura, proteção, versões e método. A elegibilidade isolada não autoriza divulgar evolução.

## Passaporte metodológico da FIB-T no Q2

Na visão integral e no detalhe, abrir o passaporte com a mesma onda autorizada. Conferir o nome da onda, o ciclo de abertura em São Paulo, a versão aplicada, o manifesto e o limiar. A referência interna da onda serve para conciliação e não aparece no passaporte. O servidor continua responsável pelo vínculo organizacional e pela publicação. O passaporte é uma projeção da consulta atual, sem histórico imutável ou registro de aprovação.

### Roteiro de revisão científica

- Confirmar na fonte a data de aferição e sua definição. O adaptador atual não a fornece. A interface só aceita dia civil entre abertura e consulta, inclusive, como verificação de plausibilidade.
- Reproduzir o cálculo com o manifesto aplicável e dados sintéticos. A versão declarada deriva da onda e não prova qual implementação executou o cálculo.
- Verificar a população, os períodos e a cobertura. Com publicação parcial, restringir a interpretação aos recortes publicados. Não extrapolar para toda a organização.
- Registrar no processo institucional a evidência consultada, as limitações, o responsável, a data e a decisão. Qualquer divergência requer investigação antes de interpretar. Esta tela não habilita comparação, classificação ou certificação.

Repetir com `bun test src/lib/ivo/reading-passport.test.ts src/components/ivo/IvoJourney.test.tsx`. No Chromium local, o componente isolado com publicação parcial sintética abriu por Tab e Enter em 320, 360 e 1280 px sem rolagem horizontal. Repetir nas duas rotas autenticadas em homologação.

## FlorêncIA no passaporte

Em ambas as rotas, a pergunta “O que posso concluir?” usa regras locais. A função de orientação recebe apenas estado, data de aferição e papel. Nenhuma chamada a modelo ou gravação. A perspectiva depende da coincidência entre a organização da sessão e a da leitura. Ausência de papel reconhecido usa a linguagem de colaborador. A autorização continua no servidor.

Na homologação, abrir a mesma onda nas duas rotas e conferir a orientação com RH e liderança. A perspectiva só deve alterar a dica em publicação disponível. Conferir que proteção, coleta aberta, ausência de leitura e revisão metodológica prevalecem sobre o papel. Com publicação parcial, usar somente os fatores publicados. A divergência de chaves ou publicação entre setores e coortes exige revisão, mesmo quando os totais coincidem. O aviso não bloqueia operações no servidor.

Executar `bun test src/lib/central/passport-guidance.test.ts src/lib/ivo/reading-passport.test.ts`. No Chromium local, a orientação de RH abriu com Tab e Enter em 320, 360 e 1280 px no componente isolado com publicação parcial sintética.

## Tutoria de interpretação no Q2

No passaporte, abrir “FlorêncIA · O que posso concluir?”. Conferir a conclusão, a incerteza e a decisão sugerida antes de entrar no exercício. Cada caso é fictício e usa duas alternativas com explicação imediata. A escolha permanece apenas no componente. Mudanças de onda, ciclo, papel, estado ou data de aferição reiniciam a escolha.

| Estado sintético | Critério de avaliação | Erro a evitar |
| --- | --- | --- |
| Publicado | Conferir período, população e método | Inferir tendência pela data de consulta |
| Protegido | Preservar a restrição | Estimar média retida |
| Em revisão | Reconciliar a origem | Escolher o boletim mais recente |
| Coleta aberta | Informar o prazo | Prever o resultado pela adesão |
| Sem leitura | Consultar a fonte | Imputar zero |

Repetir com `bun test src/lib/central/passport-guidance.test.ts src/components/ivo/IvoReadingPassport.test.tsx`. Em Chromium local, o componente isolado com publicação parcial recebeu Tab, Enter e Espaço e mostrou ambas as explicações em 320, 360 e 1280 px sem rolagem horizontal.

Na homologação, verificar transferência sem exibir alternativas. Apresentar duas médias fictícias de satisfação da mesma turma, uma em escala de 0 a 4 e outra de 0 a 10, após uma mudança de horário. Perguntar se o número maior comprova o efeito da mudança. Esperar que a pessoa reconheça as escalas diferentes, evite atribuir causalidade e indique o que verificaria antes de decidir. Registrar separadamente acerto sem ajuda, justificativa e dúvidas de linguagem. A validação automatizada não mede aprendizagem.

### Segundo caso e pistas

Cada estado tem dois exercícios distintos. Uma escolha inadequada mostra a razão e uma pista específica. A pessoa pode tentar novamente. Após a decisão adequada, “Aplicar em outro caso” abre um cenário sem a resposta anterior. A nova situação aborda mudança de população, privacidade de comentários, versão aplicada, satisfação após inscrição ou lacuna de frequência. O foco passa ao enunciado. “Refazer a prática” retorna ao início sem feedback anterior.

A indicação de conclusão significa que a alternativa adequada foi selecionada. Não mede domínio, não gera pontos e não autoriza operações. Para avaliar transferência sem ajuda, usar o caso de escalas acima, reservado à homologação. A pergunta sobre mudança de população já faz parte do treino.

Ensaio local em Chromium com publicação parcial sintética, nas larguras 320, 360 e 1280 px. Foram verificados os dois caminhos de resposta em cada etapa, foco após avanço e reinício, limpeza do feedback e largura do documento com teclado.

## Biblioteca de práticas da FlorêncIA

Na Academia empresarial, abrir “Praticar com a FlorêncIA” e escolher uma prática sem depender de pesquisa. O catálogo contém seis pares de casos distribuídos entre alfabetização científica, indicadores (adesão e lacunas), privacidade, decisão responsável e bem-estar no trabalho. O par de bem-estar trabalha reconhecimento específico e consentimento. É um exercício de comunicação, sem promessa de efeito sobre os indicadores.

- `src/features/florencia/practices.ts` contém apenas casos fictícios, alternativas, explicações e pistas.
- `PracticePair` conduz os dois passos. Ao mudar de contexto, reiniciar o componente com uma chave de sessão ou de leitura. A seleção da Academia não grava respostas nem envia pontuação.
- `passport-guidance.ts` vincula os cinco estados do Q2 aos casos e mantém a interpretação e a orientação por papel fora do catálogo. A escolha livre na Academia não indica que um desses estados ocorreu na organização.

Repetir `bun test src/features/florencia/PracticeLibrary.test.tsx src/components/ivo/IvoReadingPassport.test.tsx src/lib/central/passport-guidance.test.ts`. Na homologação, trocar de sessão durante uma prática e confirmar que a resposta anterior desaparece. Para testar transferência independente, reservar situações inéditas fora de todo o catálogo compartilhado.

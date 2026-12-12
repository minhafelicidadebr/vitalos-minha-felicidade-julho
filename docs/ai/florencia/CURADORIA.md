# FlorêncIA · curadoria e laboratório local

[Ver fila de revisão](FILA.md) · [Biblioteca](BIBLIOTECA.md) · [Registro de decisões](curadoria.json)

## Decisão de uso

A equipe pode começar pelas quatro linhas com cobertura técnica. Conferir os dois estudos originais, a população, o desenho, as limitações e a adequação de cada alegação ao perfil de liderança. As demais competências continuam no inventário. Nenhuma assinatura foi produzida por IA. A revisão por arquivos mantém fontes e decisões fora do cliente e permite inspecionar cada mudança no Git.

## Repetir a rodada

Na raiz, usar a data de corte em UTC. O exemplo reproduz a fotografia desta entrega. Em operação editorial usar a data efetiva. O comando sem argumentos usa a data UTC do sistema.

```sh
bun scripts/florencia-curation.ts 2026-12-12 --md
bun scripts/florencia-curation.ts 2026-12-12
bun scripts/florencia-lab.ts
bun test scripts/florencia-library.test.ts scripts/florencia-curation.test.ts
node_modules/.bin/tsc -p tsconfig.florencia.json
```

O segundo comando apresenta a impressão SHA-256 de cada edição, as respostas dependentes e cada resultado esperado e observado. A impressão inclui versão da biblioteca, ficha completa e resultados com hash das respostas. Uma mudança de conteúdo exige revisão da nova impressão. Preservar o histórico de decisões. A data de corte precisa abranger o registro inteiro. Eventos futuros invalidam a leitura.

## Como registrar uma decisão

Usar os exemplos sintéticos em [testes](../../../scripts/florencia-curation.test.ts) como referência de formato. Em curadoria.json, people contém identificadores institucionais opacos e papel único. Conferir a identidade humana por revisão externa do Git. O validador verifica os identificadores declarados, sem autenticação, assinatura digital ou proteção contra reescrita do arquivo. Exigir comparação com a versão anterior e confirmar a identidade de quem decidiu. Não inserir nomes, dados de empresas, respostas de pesquisas ou exemplos pessoais. A declaração de ausência de dados pessoais depende de inspeção humana.

Cada evento em events contém id da competência, fingerprint, actor, date, action e reason. A ordem do arquivo desempata datas. A revisão de privacidade obrigatória para todas as fichas é uma proposta conservadora para o piloto.

| Papel | Ação | Condição |
|---|---|---|
| author | submit | Declarar admission com owner, license, purpose, locator, classification igual a institutional, personalData falso e studies com study, population, design, limitations e reference para cada fonte vinculada |
| expert | verify ou return | Verificar fontes, aplicação e limites ou devolver para correção |
| privacy | clear | Revisar a ficha verificada e a minimização de dados |
| authority | approve | Definir until, primeiro dia sem vigência |
| authority | publish | Registrar publicação editorial antes do vencimento |
| authority | suspend, replace ou revoke | Suspender para novo ciclo, substituir ou revogar a edição. Substituição e revogação encerram a impressão |

Para reavaliar conteúdo vencido publicado, suspender e reiniciar o fluxo. Para uma retirada de estudo, acrescentar em withdrawnStudies o identificador canônico study, actor de autoridade, date e reason. Um identificador desconhecido interrompe o relatório. Conferir todas as fichas atingidas e seguir o [protocolo de retirada da aplicação](RETIRADA_LOCAL.md). O relatório recompila a biblioteca. Se a fonte deixar de passar no mecanismo de confiança, a compilação pode parar antes de gerar a fila. Consultar a última biblioteca versionada para localizar as dependências e tratar o bloqueio antes de prosseguir.

## O que o laboratório mede

Por resposta, exige sucesso de referência e preservação sem auxiliares. Exige bloqueio pelo motivo correto ao retirar a principal, esvaziar o catálogo, alterar privacidade, alterar rota ou remover alegações. Confere edição, classificação DEMO, referência à alegação, presença de limites e sinal de revisão humana. Falha técnica retorna código de saída diferente de zero. A edição editorial vigente não concede permissão no produto. Uma ficha sem resposta avaliada continua marcada como sem cobertura mesmo que passe por revisão documental.

Esses casos verificam contratos determinísticos. Ainda faltam avaliação independente do texto, transferência de aprendizagem, identidade autenticada dos revisores e revogação distribuída. O relatório não substitui a autorização do servidor. Antes de qualquer recuperação de conteúdo, verificar vigência, escopo, acesso e retirada em uma fonte confiável. Não indexar este relatório, os gabaritos ou material pendente.

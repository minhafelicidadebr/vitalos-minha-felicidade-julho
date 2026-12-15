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

## Centro de Curadoria local

Na raiz do projeto, gerar uma fotografia interna da revisão. Usar o dia de corte desejado ou omitir a data para usar o dia UTC da máquina.

```sh
bun scripts/florencia-center.ts 2026-12-13 > /tmp/florencia-curadoria.html
```

Abrir o HTML localmente. O arquivo contém gabaritos e justificativas editoriais. Guardar em área interna restrita, fora de public, dos canais de clientes e de índices de recuperação. Recriar após cada mudança. Uma cópia antiga não acompanha retiradas.

1. Conferir os impedimentos. A fila prioriza regressões, retirada de fontes, vencimento, suspensão, revogação e substituição. Uma fila vazia não significa que as fichas tenham aprovação.
2. Nas respostas avaliadas, comparar a afirmação, as ressalvas e o estudo original. Cada teste apresenta o resultado esperado e o observado. O painel e a consulta editorial preservam as ressalvas da alegação e do mecanismo de confiança.
3. Para fichas sem resposta avaliada, usar o cenário e o resultado esperado para preparar os próximos testes. Conferir a impressão atual antes de registrar qualquer evento conforme o fluxo acima.
4. Revisar separadamente os cinco [ensaios locais por perfil](EVIDENCIAS_TRANSVERSAIS.md). A simulação usa um contexto sintético de espera para inspecionar o conteúdo. Ela não comprova que a sessão de uma empresa tenha tarefa ou etapa habilitada.

O painel é uma visualização offline de leitura. Decisões continuam no arquivo validado. O histórico mostra os eventos registrados por impressão, sem identificar revisores. Não há autenticação própria, alteração de estado pelo navegador ou publicação na plataforma.

## Verificações complementares das onze competências

Executar `bun scripts/florencia-probes.ts` para reproduzir a rodada. O Centro inclui o texto proposto, o escopo da regra verificada e a próxima evidência necessária em cada ficha sem resposta integrada. O comando termina com erro se uma das regras falhar ou se a lista deixar de corresponder às lacunas da biblioteca.

| Grupo | O que o teste observa | Prova ainda necessária |
|---|---|---|
| Governança central e desenho de governança | Rejeição de aprovação direta e separação entre autor e especialista no registro local | Identidade e atribuição de revisores na operação |
| Contexto, privacidade e tradução de dados em ação | Comparação entre organizações, limiar de visibilidade e orientação sobre proteção | Troca de sessão, inferência entre filtros e comportamento do painel |
| Evidência | Associação e ressalva em uma ficha de demonstração | Adequação ao estudo e ao público |
| Aprendizagem e acessibilidade | Variação de cenário, presença de pista e marcação HTML dos botões | Transferência sem ajuda e navegação assistida |
| Projetos ágeis e empresa | Orientação de RH e liderança diante de interrupção ou módulo desabilitado | Responsabilidade pelo prazo e autorização efetiva |
| Escola | Ausência de perfil empresarial para o segmento escolar | Governança e fluxo escolar específicos |

As verificações exercitam componentes relacionados. A qualidade semântica das propostas permanece pendente. A impressão do ensaio vincula a ficha ao texto proposto, à descrição da regra e à pendência. Não altera a impressão da ficha nem transfere aprovação. Para promover uma proposta, revisar o texto, documentar suas fontes e limites, implementar a resposta com o escopo autorizado e cobrir o caminho real de entrega e recusa. Remover a verificação complementar da fila de lacunas somente quando houver cobertura correspondente.

O laboratório mantém os ensaios fora da recuperação editorial. Nenhum desses textos concede acesso a dados ou habilita operações.

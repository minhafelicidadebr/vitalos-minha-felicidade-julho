# Sessão de ensaio do IFT · Q1 → Q2

Referência inspecionada em 08/12/2026: `integ/academia-composicao-2026-12-02` em `bf53a2e`, checkout limpo. Esta ficha começa com todos os cenários pendentes. A prova histórica e os 67 testes locais anteriores estão na auditoria de maturidade.

## Preparar a sessão

- **Facilitador:** organiza as contas sintéticas, controla a ordem e anota o resultado. **Observador:** lê o roteiro, acompanha a compreensão e registra onde precisou intervir. **Executores:** operador, RH, liderança, SST designado e colaborador.
- **Alfa:** organização sintética com um recorte que atinge o limiar de publicação vigente. **Beta:** recorte abaixo do limiar. Partir dos exemplos existentes de cinco e quatro respostas apenas depois de conferir o contrato na versão usada.
- **Q1 externo em ensaio:** usar somente um resumo fictício preparado para o exercício, sem importar respostas e sem declarar aplicação oficial. Exemplo: “Há conflitos entre demandas simultâneas. A equipe ainda precisa conversar sobre prioridades e prazos.”
- **Ambiente:** registrar nome, SHA, CI, organização fictícia, executor e autorização. Para staging, começar por leitura autorizada do histórico e paridade. Criar, lançar e descartar a massa somente após a autorização correspondente.

## Cartão de decisão do Q1

| Campo | Preencher antes do piloto real |
| --- | --- |
| Modalidade recomendada | Preparação e revisão na VitalOS; aplicação externa se aprovada pelo responsável metodológico |
| Instrumento e permissão | Edição oficial, fonte, prova de permissão de uso e responsável por validar |
| Regras da leitura | Versão de cálculo, tratamento de ausências e saída permitida para RH e SST |
| Passagem ao Q2 | Quem aprova a devolutiva, onde fica o registro e o que o RH leva à próxima etapa |
| Decisão do IFT | Aprovada com escopo, devolvida para ajuste ou pendente. Registrar responsável e data |

## Folha de execução

| Cenário | Tarefa do executor | Critério de aceite | Resultado |
| --- | --- | --- | --- |
| Ativação | Operador convida primeiro RH; RH convida liderança, colaborador e SST. | Cada conta chega à organização e ao papel previstos. | Pendente |
| Preparação Q1 | RH prepara, SST revisa e RH retoma após reabrir. | Justificativa da revisão é recuperada pelo RH. O colaborador segue sem acesso à preparação. | Pendente |
| Passagem Q1 → Q2 | RH explica a leitura simulada, a lacuna e o próximo passo. | Distingue o resumo fictício da pesquisa aplicada. Indica quem autoriza o Q2. | Pendente |
| Coleta e publicação | RH opera os recortes Alfa e Beta pelo controle Q2. | Alfa publica conforme o critério. Beta permanece protegida na visão permitida, inclusive na ausência de contagem explícita. | Pendente |
| Prática | Colaborador ou liderança percorre o caso Escuta que Volta e aplica o princípio em outro cenário. | Identifica de onde veio a indicação e quem dará retorno quando a pessoa inicial não puder resolver. | Pendente |
| Agir | RH ou liderança revisa a minuta e registra a ação no Agir. | A ação permanece após recarga com responsável, prazo e indicador no plano correto. Aparece planejada enquanto não houver execução registrada. | Pendente |
| Devolutiva | RH confere a síntese e colaborador lê seu painel. | A pessoa explica o que foi combinado e o que ainda precisa ser avaliado; o recorte protegido continua invisível. | Pendente |
| Acessibilidade | Repetir uma tarefa de cada papel por teclado; conferir leitura dos estados críticos em leitor de tela. | Foco e mensagens permitem completar a tarefa. | Pendente |

Classifique cada linha como **aprovada**, **reprovada** ou **não executada**. Registre ambiente, SHA e evidência anonimizada. Se houver acesso cruzado, exposição de recorte protegido, divergência de ambiente ou versão, interrompa e registre o passo.

## Prova automatizada de apoio

O candidato tem `bun run e2e:integ:full`. O orquestrador cria uma pilha Docker local em loopback, aplica a cadeia de migrations do checkout e tem uma jornada de remoção com dados descartáveis. A sessão de 08/12 constatou que o Docker Desktop estava indisponível. A execução precisa de Docker ativo e autorização explícita para aplicar migrations na pilha descartável e executar a limpeza; a mesma autorização não se estende a staging ou produção.

Use as jornadas locais para verificar a versão antes da sessão guiada. Em staging, siga o roteiro manual do candidato após aprovar a paridade, a forma de gerar massa de teste, a retenção e o descarte.

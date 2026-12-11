# Superprompt de desenvolvimento

## NR-1 na prática · Como a VitalOS apoia o GRO no Q1

**Status do superprompt** · Proposta para avaliação do comitê. A produção do manual e a implementação no app começam após aceite explícito.

### 1. Missão e público

Crie um guia de aplicação do Q1 para RH, SST, lideranças e representantes dos trabalhadores. A pessoa deve conseguir responder quatro perguntas em qualquer etapa.

1. Qual é a obrigação da organização e quando ela se aplica?
2. Que parte do trabalho a VitalOS apoia, em qual tela e sob qual papel?
3. Que registro serve de evidência e quem o revisa?
4. O que ainda precisa acontecer no trabalho real, nos documentos da empresa ou na homologação?

Entregue uma versão web na **Biblioteca de Manuais**, um atalho contextual no Q1 e um PDF da mesma edição. Preserve o Manual VitalOS Q1 · Onda 2 como roteiro de operação e ensaio. O novo guia explica a relação entre a norma e a operação. Conecte os dois por links diretos para as seções relevantes.

### 2. Fontes e rastreabilidade

- Confira a redação vigente do capítulo 1.5 da [NR-1](https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadoras/normas-regulamentadoras-vigentes/nr-1) e da [NR-17](https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadoras/normas-regulamentadoras-vigentes/norma-regulamentadora-no-17-nr-17/). Registre edição, data de conferência, subitem, hipótese de aplicação e link.
- Use como interpretação oficial o [Manual de interpretação e aplicação do capítulo 1.5 da NR-1](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/manuais-e-publicacoes/2026/manual_gro_pgr_da_nr_1.pdf/view) e as [Perguntas e Respostas do MTE](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/manuais-e-publicacoes/2026/perguntas-e-respostas-gro-pgr-maio-2026/). Priorize o capítulo 17 do Manual para o recorte psicossocial e consulte os capítulos gerais para participação, identificação, avaliação, documentação e prevenção.
- Use o arquivo “Guia Oficial MTE 2026 Comentado.md” como índice de trabalho. Valide trechos e figuras no original, sobretudo números, referências cruzadas e datas. A transcrição contém erros como “1.41G” no número da Portaria nº 1.419. Identifique separadamente texto normativo, orientação do MTE, escolha metodológica da VitalOS e exemplo didático.
- Confronte o Manual Q1 · Onda 2, o Kit E01–E12 e o [relatório da triagem retida](https://github.com/minhafelicidadebr/vitalos-minha-felicidade-julho/blob/19eac5a53b52f6bf650ff5c0e22f0d14b9ce054e/docs/vitalos/piloto/Q1_NR1_TRIAGEM_RETIDA_RESULTADOS_2026-12-10.md). O ponto de partida é o código validado localmente em `8000544` e a documentação em `19eac5a`. Reconfira o candidato efetivo antes de fixar status, rotas ou capturas. Uma mudança de estado exige evidência para o ambiente correspondente.
- Se o documento mencionar COPSOQ, identifique versão, condições de uso, correspondência com o instrumento servido e evidência de cálculo. Explique o papel de questionários entre os métodos possíveis. Mantenha critérios internos pendentes e limiares de publicação claramente identificados. Cite as [condições da rede COPSOQ](https://www.copsoq-network.org/licence-guidelines-and-questionnaire) quando pertinentes.

### 3. Decisão de produto usando árvore de alternativas

Apresente uma comparação breve entre PDF isolado, ajuda somente no Q1, protótipo local, incorporação externa, espera pela homologação e biblioteca versionada com atalho contextual. Compare descoberta, manutenção, risco de confundir orientação com prova de cumprimento, acessibilidade, custo e facilidade de atualização.

Use como proposta inicial **biblioteca versionada + atalho contextual no Q1 + exportação em PDF**. A primeira fatia cobre a preparação do Q1, a revisão SST e o estado de leitura indisponível. Amplie a biblioteca quando a mesma estrutura demonstrar utilidade em outros manuais. Registre alternativas, critérios, decisão e evidência que poderia mudá-la.

### 4. Matriz de vínculo entre a norma, o produto e o trabalho real

Crie uma linha por obrigação ou tema, com ID estável. Cada linha deve conter **fonte e subitem · aplicabilidade · obrigação em linguagem clara · responsável da organização · apoio VitalOS · tela e papel verificados · evidência com ambiente e versão · parte humana ou externa · lacuna e próximo passo**.

Separe três eixos de avaliação.

| Eixo | Estados |
| --- | --- |
| Relação da VitalOS com a etapa | Apoia diretamente · Apoia em parte · Executado fora da plataforma · Fora do escopo · A confirmar |
| Prova da funcionalidade | Documentado · Demonstrativo · Provado localmente com dados sintéticos · Homologado · Em operação comprovada |
| Situação no cliente | A verificar · Em preparação · Evidência revisada pelo responsável. Preencher somente quando houver evidência institucional autorizada. |

Organize o conteúdo em seis blocos.

1. **Planejar e consultar.** Escopo, governança, condições de trabalho, escuta, participação de trabalhadores e CIPA quando aplicável.
2. **Identificar perigos.** Atividade real, circunstância, grupos expostos e possíveis agravos. Inclua caminhos para perigos que não estejam no catálogo.
3. **Avaliar e classificar.** Critérios documentados, avaliação de probabilidade e severidade conforme o contexto, controles existentes e justificativa técnica. Explique a interface com AEP e as situações que pedem AET, conforme a NR-17.
4. **Prevenir e acompanhar.** Medidas sobre a organização do trabalho, ordem de prioridade aplicável, responsável, prazo, acompanhamento e evidência de execução.
5. **Documentar e comunicar.** Inventário, plano de ação, critérios adotados, rastreabilidade, retorno aos trabalhadores e acesso adequado por papel.
6. **Reavaliar.** Revisão periódica e por eventos conforme o texto vigente. Separe execução, mudança observada e avaliação de efeito. Faça remissão a emergências, contratadas e regimes específicos quando aplicáveis, com escopo e responsabilidade identificados.

Exemplo de precisão. Para “identificar perigos”, descreva o registro e a revisão por SST designado como capacidade apoiada e provada localmente na versão confirmada. Em outra coluna, registre observação do trabalho, consulta, caracterização da exposição e validação externa quando necessária. A presença de um item no catálogo ou de um rascunho no sistema nunca dispara uma declaração de conformidade.

### 5. Design instrucional, infográficos e narrativa

Use uma ação principal por seção. Estruture cada tema em **o que a regra pede → o que fazer na prática → onde a VitalOS ajuda → o que guardar → confira seu entendimento**. Abrevie instruções da tela e deixe a referência técnica em expansão ou na nota da seção.

- **Infográfico principal** · consultar → identificar → avaliar → prevenir → acompanhar → revisar. Mostre, em cada passo, quem age e qual registro muda de mãos. Use legenda textual e evite depender da cor.
- **Mapa de decisão** · diante de “leitura indisponível”, mostre a orientação de escuta coletiva e as responsabilidades de RH, liderança e SST. A pendência protegida que o SST designado encontra no ensaio aparece com ou sem relato.
- **Mapa de responsabilidades** · da preparação pelo RH à devolução técnica do SST e à participação coletiva da equipe. Diferencie papel no app, designação no ciclo e responsabilidade formal da organização.
- **Prática guiada** · use um caso fictício de sobrecarga com prazos concorrentes. Demonstre uma consulta e uma medida sobre o trabalho. Depois mude uma restrição do caso e peça uma decisão antes de revelar o feedback. Inclua uma retomada breve para a reunião seguinte. Fundamente essas escolhas em evidências de exemplos resolvidos, recuperação ativa e revisão espaçada. [Guia do IES](https://ies.ed.gov/ncee/wwc/PracticeGuide/1)

Preserve o verde profundo, o dourado discreto, a tipografia editorial e as marcas VitalOS e IFT do manual existente. Use capturas sintéticas recortadas no ponto de decisão, com legenda e alternativa textual. Priorize leitura em celular, navegação por teclado, foco perceptível, ampliação e boa hierarquia no A4. Gere PDF com texto selecionável, links revisados e estrutura de leitura. Confira leitura com tecnologia assistiva antes de declarar acessibilidade.

### 6. Integração à biblioteca e ao Q1

- **Biblioteca de Manuais.** Use busca por tema, papel e etapa. Cada ficha mostra objetivo, versão editorial, última revisão, vigência das fontes e links “Ler manual” e “Baixar PDF”. Preserve o histórico de versões e indique a edição atual.
- **Q1.** Disponibilize o CTA “O que a NR-1 pede nesta etapa?” junto à preparação e à revisão técnica. Abra a seção pertinente com retorno à tarefa anterior. Em tela estreita, mantenha o link ao lado da ação correspondente, sem duplicar o manual na página.
- **Fonte editorial única.** Versione o conteúdo e os metadados fora dos componentes visuais. Use âncoras estáveis, ID de seção, escopo, papel, versão das fontes, estado de revisão e referência da prova. Derive página e PDF do mesmo conteúdo. Reaproveite navegação, ajuda e design já existentes após conferir o repositório.
- **Privacidade.** Mantenha o conteúdo educativo independente de respostas e registros da empresa. A ajuda pode receber a seção e o papel efetivo. Ela deve usar somente o estado público autorizado da tela, sem causa interna de retenção, grupo, contagem, sinal de relato ou metadado sensível em links, PDF, busca ou eventos. Mantenha a regra de retenção da versão auditada e valide equivalência dos textos em estados protegidos.

### 7. Entregas e aceite após aprovação

1. **Auditoria de escopo.** Entregue fontes verificadas, matriz de vínculos, inventário das evidências e lacunas, com recorte psicossocial explícito.
2. **Protótipo editorial.** Entregue sumário, duas páginas modelo, o infográfico principal e a tarefa de compreensão. Mostre em uma seção o percurso norma → tela → ação → evidência.
3. **Composição.** Entregue manual web e PDF versionados, card na biblioteca e atalho no Q1. Valide troca de seção, retorno, responsividade, teclado, foco, leitor de tela, coerência web/PDF e links.
4. **Ensaio.** Com cenários sintéticos, verifique se RH, SST e liderança conseguem indicar a ação seguinte e quem a conduz, localizar sua fonte e explicar o limite do dado indisponível. Registre resultados por papel, problemas e revisões. Use o kit IFT existente para os critérios de compreensão e inferência protegida.

Critérios de aceite. Cada afirmação normativa aponta para a fonte. Cada afirmação sobre produto identifica estado e evidência. Cada lacuna informa quem precisa agir. A Biblioteca e o Q1 apontam para a mesma edição. Toda captura é sintética. O guia permite seguir o percurso sem sugerir que uma pesquisa, uma tela ou um PDF encerra o GRO/PGR.

### 8. Revisão do superprompt pelo comitê

**Etapa atual · avaliar este superprompt.** Solicite pareceres profissionais de SST e ergonomia, interpretação regulatória, privacidade, psicometria, ciência da aprendizagem, design e acessibilidade, engenharia e operação do cliente. Peça identificação de fonte, impacto, revisão proposta e condição de aceite para cada apontamento. Registre pareceres humanos somente quando recebidos. Uma revisão simulada deve ser identificada como tal.

| Critério de revisão | Pergunta para o parecer |
| --- | --- |
| Fidelidade normativa | O leitor distingue obrigação, orientação, prática sugerida e situações condicionais? |
| Fidelidade ao produto | O uso de “apoia” está sustentado pelo ambiente, versão, papel e evidência? |
| Proteção e trabalho real | Os limites de acesso estão preservados e a ação envolve os responsáveis adequados? |
| Ciência da aprendizagem | A pessoa consegue aplicar a decisão a um segundo caso, com feedback verificável? |
| Produto e manutenção | Biblioteca, Q1 e PDF têm o mesmo conteúdo revisável e um caminho claro de atualização? |

Classifique a decisão como **aprovado**, **aprovado com ajustes** ou **devolver para revisão**. Falhas de fidelidade normativa, evidência ou privacidade impedem aprovação até resolução. Com os pareceres em mãos, solicite a autorização da responsável pelo produto para começar a produção. Durante esta etapa, a entrega é o superprompt para avaliação.

# Auditoria preliminar · Q1, NR-1 e Rede VitalOS

**11 de dezembro de 2026 · revisão documental e de código.** A análise usou snapshots identificados, arquivos de implementação e relatórios. A cobertura documentada e a prova local têm escopos próprios. A disponibilidade no Lovable, a contratação real e a operação de campo exigem evidências correspondentes.

## 1. A Rede VitalOS já tem cadastro?

| Capacidade | Evidência encontrada | Estado |
| --- | --- | --- |
| Apresentação da rede | A landing tem trilhas SST e desenvolvimento organizacional e uma indicação explicitamente fictícia. | Prévia |
| Entrada de profissionais | Formulário, persistência em `partner_interest` e fila da operação. O servidor exige modo DEV, banco local específico e e-mail `.test`. | Captação sintética |
| Catálogo por profissional | A fila guarda nome, e-mail, trilha, região e data. O fluxo rastreado carece de foto, bio publicada, verificação de credenciais e ofertas com escopo. | Lacuna no recorte auditado |
| Solicitação, proposta e execução | A solicitação exibida na prévia é simulada. Catálogo, cotação, aceite, vínculo de execução e acompanhamento exigem novas capacidades. | Lacuna no recorte auditado |
| Plano da plataforma | O motor de planos mantém `pilot`, `growth` e `enterprise` e limites de uso. | Limites em código. Cobrança e operação devem ser comprovadas em separado. |

Evidência fixada em [Rede na landing](https://github.com/minhafelicidadebr/vitalos-minha-felicidade-julho/blob/78ed5d5dfaa5e4f7048942de7cf3d2b8a03cfb65/src/features/landing/components/PartnerNetworkSection.tsx), [servidor de captação](https://github.com/minhafelicidadebr/vitalos-minha-felicidade-julho/blob/78ed5d5dfaa5e4f7048942de7cf3d2b8a03cfb65/src/lib/api/partner-interest.functions.ts) e [motor de planos](https://github.com/minhafelicidadebr/vitalos-minha-felicidade-julho/blob/78ed5d5dfaa5e4f7048942de7cf3d2b8a03cfb65/src/engine/billing/plan-engine.ts).

## 2. PGR e escopo comercial

O IFT informa que haverá oferta com profissional apto a assinar documentos do PGR. Modele essa capacidade no nível do **serviço e do contrato**, verificando a atribuição para a atividade, as NRs aplicáveis, a designação pelo cliente e requisitos profissionais pertinentes ao caso. A responsabilidade pela organização do GRO/PGR permanece com o empregador. Separe a revisão técnica de um registro Q1, a aprovação do documento institucional e a assinatura dos documentos integrantes. [MTE · Perguntas e respostas, questão 7](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/manuais-e-publicacoes/2026/perguntas-e-respostas-gro-pgr-maio-2026/#page=4) · [MTE · Manual GRO, seção 13.1](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/manuais-e-publicacoes/2026/manual_gro_pgr_da_nr_1.pdf#page=87)

O anexo comentado termina durante a seção 12.2, embora o sumário anuncie capítulos 13 a 19, e apresenta erros de transcrição em números e referências cruzadas. Use o original íntegro e uma matriz com três origens explícitas, **obrigação normativa, orientação oficial e regra interna**. Para alegações comerciais sobre fiscalização, confira o andamento oficial da ADPF 1.316, a decisão aplicável, os dispositivos e o alcance. Uma decisão sobre eficácia sancionatória tem seu próprio recorte. [Manual oficial do MTE](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/manuais-e-publicacoes/2026/manual_gro_pgr_da_nr_1.pdf/view) · [Andamento no STF](https://portal.stf.jus.br/processos/detalhe.asp?incidente=7550472) · [Decisão disponibilizada pela AGU](https://www.gov.br/agu/pt-br/comunicacao/noticias/stf-suspende-acoes-que-questionam-nr-1-e-inclui-sejan-no-esforco-pelo-consenso/ADPF1316Decisao.pdf/view)

### Cobertura inicial do Q1 a aprofundar

| Bloco | Apoio VitalOS na referência | Lacuna ou atividade da organização |
| --- | --- | --- |
| Responsabilidades, participação e comunicação | Preparação RH, comunicado, controles declarados e encaminhamento ao SST designado. | Registrar consulta efetiva, participação da CIPA quando aplicável, canais, escopo por estabelecimento e comunicação de retorno. |
| Identificação de perigos | Proposta fora do catálogo, decisão com justificativa e inventário em rascunho no ensaio. | Observar o trabalho real, caracterizar fonte e exposição, coletar evidência apropriada e revisar a decisão técnica. |
| AEP, AET e avaliação | Revisão da preparação e critérios internos em evolução. | Integrar AEP e AET quando aplicável. Versionar critérios e demonstrar como as condições do trabalho e a eficácia dos controles entram na avaliação. |
| Instrumento e publicação | Bateria demonstrativa na linha auditada. Retenção de recortes, totais e triagem provada localmente no candidato. | Validar versão e cálculo. Decidir calibração e fluxo humano real. Confirmar homologação, políticas de dados e regras de publicação por saída. |
| Plano e controle residual | Modelos E10–E12 e referências em outros fluxos do ecossistema. | Provar vínculo persistente no Q1 entre perigo, medida, responsável, evidência, verificação de eficácia e reavaliação. |
| Documentação e assinatura | Manual e inventário em rascunho para orientação. | Definir versão final imutável, responsáveis, assinatura conforme escopo, registro de acesso e histórico e ligação com os documentos institucionais. |
| Emergências, contratadas, casos de dispensa e riscos não psicossociais | Cobertura integrada ao Q1 ainda a demonstrar. | Identificar aplicabilidade e orientar handoff a processos externos quando for o caso. A auditoria de todo o GRO não se encerra no recorte do Q1. |

Base do ensaio. [Resultados da Onda 2 em `19eac5a`, código `8000544`](https://github.com/minhafelicidadebr/vitalos-minha-felicidade-julho/blob/19eac5a53b52f6bf650ff5c0e22f0d14b9ce054e/docs/vitalos/piloto/Q1_NR1_TRIAGEM_RETIDA_RESULTADOS_2026-12-10.md). O commit local `72b02db` documenta que a licença dos instrumentos deixou de ser bloqueio interno e o `a4aad8d` ajusta rótulos e pré-condições naquela linha. A bateria autoral de 41 itens segue demonstrativa. Gratuidade do instrumento e da aplicação na oferta comercial, condições de uso de terceiros e validade metodológica são questões separadas. [Condições da rede COPSOQ](https://www.copsoq-network.org/licence-guidelines-and-questionnaire)

## 3. O que aproveitar dos dois repositórios

| Repositório e referência | Boa prática a adaptar | Limite observado |
| --- | --- | --- |
| **NR-1 da Felicidade** · [mapa GRO](https://github.com/minhafelicidadebr/nr1dafelicidade/blob/4e75fafc9e1dfa2473fc1c9f915fde88b0a972ed/docs/NR1_GRO_TRACEABILITY_MAP.md) e [AEP](https://github.com/minhafelicidadebr/nr1dafelicidade/blob/4e75fafc9e1dfa2473fc1c9f915fde88b0a972ed/docs/AEP_WORK_CONTEXT_G2.md) | Matriz subitem → mecanismo → prova. Registrar observação, consulta, hipótese, revisão e decisão sobre AET. | O protocolo AEP está documentado como rascunho técnico. Revalide regras e provas antes de transportar. |
| **NR-1 da Felicidade** · [NEXO](https://github.com/minhafelicidadebr/nr1dafelicidade/blob/4e75fafc9e1dfa2473fc1c9f915fde88b0a972ed/docs/NEXO_DRIVER_INTELLIGENCE_G1.md) e [checagem de controles](https://github.com/minhafelicidadebr/nr1dafelicidade/blob/4e75fafc9e1dfa2473fc1c9f915fde88b0a972ed/src/lib/controls/controlEvidence.ts) | Recomendação calculada em servidor, com versão da matriz, política de publicação, justificativa e bloqueios. Separe implantação, manutenção e eficácia. | O mapa inicial é alinhamento operacional. Use campos de evidência tipados na VitalOS. A heurística textual do protótipo, sozinha, é prova insuficiente. |
| **Olga** · [catálogo](https://github.com/minhafelicidadebr/nr1-olga-minhfelicidade/blob/9fb0ce64c93742c02d7ec47a2f7cc621bc0f4e6e/src/lib/services-catalog.ts) e [simulação comercial](https://github.com/minhafelicidadebr/nr1-olga-minhfelicidade/blob/9fb0ce64c93742c02d7ec47a2f7cc621bc0f4e6e/src/routes/services.tsx) | Separar prontidão, implantação e avaliação assistida condicionada. Descrever escopo, entregável, plano e preço sob proposta. | É catálogo de ofertas, com preços apresentados como ilustrativos. O recorte não provou contratação transacional ou rede de profissionais verificados. |
| **Olga** · [registro de revisão científica](https://github.com/minhafelicidadebr/nr1-olga-minhfelicidade/blob/9fb0ce64c93742c02d7ec47a2f7cc621bc0f4e6e/src/lib/scientific-review-links.functions.ts) e [ações GRO](https://github.com/minhafelicidadebr/nr1-olga-minhfelicidade/blob/9fb0ce64c93742c02d7ec47a2f7cc621bc0f4e6e/docs/P2_1_GRO_ACTIONS_CONSOLIDATION.md) | Parecer por versão e hash, convite de revisão revogável, fonte única das ações para painel e documentos. | Adapte a fronteira de autorização à VitalOS. A revisão metodológica do instrumento e a assinatura do PGR são atos diferentes. |

**Taxonomia.** O NR-1 da Felicidade tem 16 entradas no array editorial e duas no roadmap, Liderança e Desenho Operacional. A Academia documenta 18 entradas de origem em seis famílias e 12 IDs operacionais. Mantenha as três referências versionadas e explicite as ligações de muitos para muitos. Use os 16 como recorte operacional desta proposta, sujeito à revisão editorial. Risco ocupacional, dimensões PERMA+V/FIB, forças VIA, driver de intervenção e índice IVO têm finalidades distintas. [Código dos drivers](https://github.com/minhafelicidadebr/nr1dafelicidade/blob/4e75fafc9e1dfa2473fc1c9f915fde88b0a972ed/src/data/driversData.ts) · [Playbook 2.0](https://worldwellbeingmovement.org/playbook-2025/)

## 4. Proposta comercial inicial

| Modalidade | O que o cliente compra | Quem opera |
| --- | --- | --- |
| **Plataforma** | Acesso SaaS e suporte de uso. | Equipe do cliente ou profissional próprio autorizado. |
| **Plataforma + implantação assistida** | SaaS e escopo definido de prontidão, configuração, facilitação ou formação. | Responsáveis do cliente com equipe do IFT ou parceiro aprovado. As atribuições técnicas constam do escopo. |
| **Plataforma + gestão acompanhada** | SaaS e serviços recorrentes ou por marco. O contrato pode prever revisão e assinatura dos documentos aplicáveis por profissional verificado. | Equipe IFT ou parceiro designado, com acompanhamento e aceite pelo cliente. |

Use o [perfil do Upwork](https://support.upwork.com/hc/en-us/articles/360016252373-How-to-build-your-freelancer-profile-the-essentials) para inspirar apresentação de experiência, o [Project Catalog](https://support.upwork.com/hc/en-us/articles/360057397533-How-to-create-a-project-in-Project-Catalog) para estruturar escopo e entregáveis e a [cotação da Sharetribe](https://www.sharetribe.com/help/en/articles/8413295-how-listing-types-work) para demandas variáveis. Na VitalOS o pedido nasce privado, a curadoria verifica elegibilidade e o cliente escolhe. Foto e bio ajudam a apresentar atuação. A qualificação para um serviço técnico vem de verificação específica. A vitrine de benefícios permanece separada da Rede de Especialistas.

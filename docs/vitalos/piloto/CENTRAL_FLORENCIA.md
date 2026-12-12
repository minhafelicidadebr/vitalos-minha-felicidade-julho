# Orientação guiada na Central

Rota `/central` · branch `codex/central-florencia` · base `68fdc31`.

## Contrato

O servidor resolve sessão, perfil, módulos e ação em `loadCentral` e `loadGuideJourney`. O cartão Próximo passo mantém o destino operacional. Quando o RH tem uma leitura publicada e os dois módulos habilitados, o guia acompanha o Q2 mesmo sem acesso à devolutiva de membro.

A função `centralGuidance` em `src/lib/central` recebe a perspectiva, o sinal e a presença de ação. Ela reutiliza o roteador de perfis da FlorêncIA. Retorna texto editorial, sem links, dados pessoais ou comandos. A interface usa a voz da etapa entregue pelo servidor e os componentes do catálogo para oferecer estudo e PDFs do perfil. O colaborador também pode abrir as três práticas opcionais.

A orientação fica oculta durante carregamento, erro de sessão, indisponibilidade parcial, demonstração e visão de plataforma. Trocar de perfil, etapa, sinal ou disponibilidade da ação reinicia as perguntas. A direção recebe limites de interpretação sem uma tarefa operacional própria.

## Limites e evolução

As perguntas têm respostas pré-escritas. Nenhuma entrada livre, consulta a modelo, memória persistente ou integração externa foi criada. O fluxo existente de Voz Segura conserva seu registro de intenções, avaliação de políticas e status de demonstração. A Central não promove esse fluxo para uso institucional.

Para introduzir conversa generativa, revisar primeiro o escopo de dados, as fontes, o processamento e os critérios de recusa com o IFT. Preservar a decisão de acesso no servidor. Não usar texto gerado para escolher ações ou interpretar respostas protegidas.

## Revisão

- Verificar em RH com Q1 e Q2 habilitados se a ação de leitura e o material de estudo apontam para o Q2.
- Conferir em liderança e SST a orientação com e sem ação. Retirar a designação e retornar à Central. A instrução técnica anterior deve desaparecer.
- Em colaborador, abrir a prática, trocar de tema e consultar o guia. Verificar que não há botão operacional adicional.
- Repetir com conta institucional sintética no ambiente de homologação autorizado. A prova visual desta entrega usa o componente isolado e contextos sintéticos.

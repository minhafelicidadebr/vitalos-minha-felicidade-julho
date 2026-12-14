# AFT na VitalOS · Material para decisão

[Superprompt de aprendizagem em família e escolas](SUPERPROMPT_AFT_FAMILIA_ESCOLAS.md)

[Guia do RH da onda 53](GUIA_RH_AFT.pdf) · [Integração aos contratos da VitalOS](PROPOSTA_INTEGRACAO_AFT.md) · [Laboratório local e limites das provas](../../../../scripts/aft53/README.md)

**Recomendação de 14 de dezembro de 2026** · Aprovar um ensaio local da curadoria com duas organizações fictícias. O IFT revisa a edição do catálogo. O RH escolhe o que recomendar e quando retirar. A empresa também pode criar material interno com revisão própria. Cada pergunta gerada pela FlorêncIA deve poder ser conferida na fonte.

AFT é o nome de trabalho de **Academia Felicidade para Todos**. O pacote contém um plano de desenvolvimento e uma simulação editorial. O produto permanece na situação descrita na seção 02 do superprompt.

| Para quem | Material | Como usar |
|---|---|---|
| Direção e RH | [Caderno de decisão em PDF](CADERNO_AFT.pdf) | Oito páginas para discutir o piloto, as prioridades e os vetos. |
| Produto e pedagogia | [Caderno interativo em HTML](CADERNO_AFT.html) | Baixe o arquivo original no GitHub e abra no navegador com JavaScript. Não depende de conexão, login ou instalação. |
| Engenharia, design e IA | [Superprompt completo](SUPERPROMPT_AFT.md) | Mandato, árvore de decisões, exemplos, arquitetura e sequência de entrega. |
| Revisores independentes | [33 casos sintéticos](CASOS_AFT.json) | Cada caso indica ação, comportamento esperado, resultado proibido e prova. Separe do gerador as respostas usadas na avaliação. |

## Ensaio de cinco minutos no caderno

1. **Curadoria** · Selecione “Autorizar” e depois “Retirar”. Observe o que muda em Alfa e o que permanece igual em Beta. O caderno ilustra a regra. A equipe ainda deve prová-la no servidor.
2. **Estúdio** · Compare “Fala · 21 s” com “Slide · 21 s”. Revele a resposta do cartão e use “Ver trecho de apoio”. Explique por que é possível propor esse cartão e por que a data continua em revisão.
3. **Experiência** · Teste as duas respostas. Verifique se a devolutiva ajuda a perceber o que ainda falta perguntar.
4. **Radar** · Compare os intervalos de 10 e 5 minutos. O primeiro reduz quatro aberturas a duas, com espera máxima de nove minutos. O segundo gera três aberturas e espera máxima de quatro. Ative a urgência e confira o tratamento separado.
5. **Se–Então** · Inclua cobertura e retire a responsabilidade pela ação. Observe qual questão a equipe precisa resolver. Discuta quem pode mudar as condições de trabalho.

## Comando inicial para uma IA com acesso à pasta

> Leia `docs/ai/florencia/aft/SUPERPROMPT_AFT.md` em modo PLANEJAR. Confira a base e aplique os critérios de revisão. Desenhe a onda 53 com as empresas fictícias Alfa e Beta. Mostre a escolha de uma edição AFT, a criação de uma aula privada, uma contradição entre fala e slide, um artigo vivo, uma decisão em caso novo e a retirada. Associe cada passo a um caso de aceite ou a uma lacuna explícita. Entregue custo, risco e condição de avanço. Não altere o produto.

Para economizar contexto, comece pelas seções 01, 02, 04, 10, 11 e 12. Acrescente 03 e 06 para experiência, 05 e 08 para mídia e plataforma, 07 para artigos e 09 para reconhecimento. A implementação de qualquer fluxo deve considerar os controles técnicos da seção 08. Leia o JSON por onda. A primeira tem **11 casos**. A seção 12 do superprompt inclui chamadas para execução e auditoria.

## Que evidência existe hoje?

- **Código examinado** · [VitalOS em 802fdd4](https://github.com/minhafelicidadebr/vitalos-minha-felicidade-julho/tree/802fdd4cf85013db4da583ee79f4f38bf7fa8e6d) e [artigos do IFT em 153a425](https://github.com/minhafelicidadebr/ecossistema-ift-2027/blob/153a425bf44283c5583695dbf4d3a69a4cf364d5/src/lib/youth-academy/interactiveArticlesData.ts). O endereço público dos artigos retornou HTTP 403 nesta consulta. Os oito laboratórios foram identificados no código. A paridade da versão publicada segue em aberto.
- **Base da VitalOS** · 137 testes existentes passaram em 16 arquivos. Eles cobrem componentes e políticas anteriores ao plano. O VideoLab está registrado como planejado.
- **Caderno** · Controles acionados pelo teclado em Chromium com larguras de 320, 360, 768, 930 e 1280 px. Conferidos os trechos fictícios, o cálculo dos três cenários do Radar, a ausência de chamadas externas durante a simulação e as oito páginas do PDF. Sem gravação das escolhas em servidor.
- **Ainda por provar** · Os 33 casos são especificações. Não houve ensaio da nova plataforma, processamento real de vídeo, publicação, homologação multiempresa, validação científica pelo comitê nem medição com participantes.

<details>
<summary>Repetir a linha de base na raiz da VitalOS com Bash e Bun</summary>

```bash
bun test src/engine/learning/{adaptive-quiz-engine,study-progress,learning-dynamics-resolution,flashcard-session,spaced-microlearning-engine,academia-context}.test.ts src/domain/learning/learning-dynamics-registry.test.ts src/engine/florencia/policy-gate.test.ts src/app/academia/ciencia/Ciencia.dom.test.tsx src/lib/ivo/{education-availability,academia-context}.server.test.ts src/features/florencia/{DiscoveryMap,PracticeLibrary}.test.tsx src/app/identity/participation-session.test.ts src/app/dashboards/colaborador/LearningMoment.test.tsx src/lib/capabilities/disabled-module-zero-io.test.ts
```

</details>

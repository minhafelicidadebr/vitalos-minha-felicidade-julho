# VitalOS no Codex Web

**Atualização após a publicação.** Comece pela branch `codex/handoff-2026-12-11/workspace-360` e use o [mapa de branches publicadas e verificadas](MAPA_GITHUB_CODEX_WEB.md). A seção abaixo registra o levantamento anterior ao envio.

## Estado conferido em 11 de dezembro de 2026

Repositório de destino `minhafelicidadebr/vitalos-minha-felicidade-julho`. A leitura de `git ls-remote` confirmou a referência `main` em `78ed5d5dfaa5e4f7048942de7cf3d2b8a03cfb65`. O checkout local chamado `main` está em `d4eb400` e representa outro ponto da história. Use a referência conferida no GitHub como base.

| Frente | Presença no GitHub | Material local a reconciliar |
| --- | --- | --- |
| Rede de Especialistas | A `main` tem o formulário anterior de captação e a prévia inicial | No checkout `vitalos-ajuda-previa`, a Rede tem catálogo, solicitação, termo em janela e candidatura demonstrativa. Levar o grupo de arquivos abaixo e os documentos desta passagem. |
| Academia Viva | `codex/academia-hero-ux` não apareceu na consulta remota. O commit local `69935f0` está 16 commits à frente e zero atrás de `78ed5d5`. | Conferir o histórico da Academia e o delta ainda fora de commit. Conciliar rotas, matriz, laboratório, TV, fontes, imagens e composição empresarial. |
| Game e Lojinha | `feat/game-felicidade` em `c20ef3c83523c510b27f0a38e9a8ab8e2f4ff9e1` | A branch local está em `f9f46ae`, quatro commits à frente. Revisar a correção de carrossel e radar, os três commits de documentação e o delta da Lojinha no checkout da Academia. |
| Composição empresarial | Os commits até `bf53a2e` são ancestrais de branches empresariais já enviadas, incluindo Q1 triagem e Q3/Q4. A branch local `integ/academia-composicao-2026-12-02` não apareceu com esse nome no remoto. | Para recuperar o candidato, confira o SHA ancestral e a branch remota que o contém. Verifique onde a migration `20261128120000` seria aplicada e preserve sua versão final. |
| Central empresarial | `feat/central-implementacao-q1q5` não apareceu na consulta remota | O topo local `4f95b56` parte da composição `bf53a2e`. Revisar a Central Q1–Q5, seus links por papel e a existência dos PDFs referidos. |
| Q1 e Q3/Q4 | `feat/q1-nr1-onda2-triagem-retida` em `19eac5a` e `feat/q3-q4-mensuracao-continuidade` em `ad8f6ed` confirmados | Reutilizar essas referências. Compare em separado o trabalho de licenciamento de instrumentos em `a4aad8d` e as diferenças ainda abertas de ondas, convites, captura e prontidão no checkout atual. |

O checkout desta conversa tinha 61 arquivos versionados com mudanças e 584 arquivos ainda sem rastreamento, 475 deles em `output/`, antes de incluir os dois documentos desta passagem. Esses números descrevem o checkout atual. Os demais worktrees foram identificados, mas seus arquivos não foram auditados um a um.

## Ordem de transferência

1. **Rede e passagem.** Prepare `codex/rede-especialistas-handoff` sobre a `main` GitHub conferida. O núcleo é `src/features/landing/components/PartnerNetworkSection.tsx`, `PartnerNetworkSection.test.tsx`, `PartnerNetworkWorkspace.tsx`, `PartnerServicePreview.tsx` e `partner-network-demo.ts`, no mesmo diretório. Inclua a dependência `src/components/ui/InstructionalDialog.tsx` com seu CSS se ainda ausente. Revise a composição em `src/routes/index.tsx`, `landing-copy.ts` e a foto existente só quando houver diferença necessária à Rede. Inclua `REDE_ESPECIALISTAS_ENSAIO_LOCAL.md`, `PASSAGEM_CODEX_WEB_VITALOS.md` e `SUPERPROMPT_REDE_ESPECIALISTAS_ASTRA.md`. A prévia atual é demonstrativa e sua condição de montagem está na rota inicial.
2. **Academia, Bem-Estar TV, CriativaMENTE, Game e Lojinha.** Compare a história publicada do Game com o HEAD local e a Academia com a base comum. Faça commits pequenos por frente. Reconcilie `src/routes/academia.tsx`, `src/routes/vitrine.tsx`, `VitrineEditorial.tsx`, `family-campaign-demo.ts`, a navegação compartilhada e os componentes de ajuda em uma única revisão de integração. Confira a composição pelo navegador e regenere a árvore de rotas conforme o projeto.
3. **Central e mensuração empresarial.** Preserve as referências publicadas, revise o acréscimo da Central e classifique o delta de mensuração do checkout antes de transportar. Use branch de integração própria para compatibilizar aplicação, migrations e manifesto. Valide Q1–Q2 e Q3–Q4 em ambiente sintético. Uma branch remota e um build local registram estágio de revisão. Homologação e operação real requerem provas próprias.

Em cada pacote, liste explicitamente os arquivos staged, revise conteúdo e origem, confira segredo, dados sensíveis, material de terceiros e tamanho de ativos. Em `output/` selecione só um material aprovado que seja necessário e leve o texto durável para `docs/vitalos`. Use testes focados, typecheck, build de CI e diffs da base, registrando SHA e resultado. Faça o push da branch de revisão sem atualizar a `main`. Confirme cabeça e base no GitHub antes de informar que o pacote está disponível.

## Abrir a tarefa no navegador

1. No ChatGPT pelo navegador, abra uma tarefa Codex em **Cloud**. Conecte o GitHub com acesso a `minhafelicidadebr/vitalos-minha-felicidade-julho` e selecione esse repositório no ambiente.
2. Escolha **GPT-6.3 Astra** no seletor e indique a branch de revisão e seu SHA no comando inicial. Se a branch de transferência ainda estiver somente no notebook, a tarefa pode ler as referências remotas confirmadas e receber o superprompt colado no chat.
3. Peça ao Codex para confirmar o repositório, a branch e o commit que recebeu antes de editar. Configure a instalação conforme o lockfile e os scripts do repositório. Use as configurações de CI e dados fictícios para o primeiro ensaio.

[Guia oficial do Codex Cloud](https://learn.chatgpt.com/docs/cloud)

# Academia Viva no candidato empresarial · entrega para revisão conjunta (02/12/2026)

**Branch local** `integ/academia-composicao-2026-12-02`, checkout `vitalos-academia-composicao`. **SHA de código verificado: `1972d78`.** O commit deste documento muda só documentação. Nada foi enviado, mesclado, aplicado em banco remoto nem homologado. Dados sintéticos, pilha descartável.

Referências conferidas antes de compor: `3a155ae` (código) e `d31767f` (documentos) na branch `integ/empresarial-candidato-2026-12-02`. Os dois checkouts de origem não foram alterados.

## 1. Percurso

Origem da prática → fonte → missão → minuta editável → conteúdo e destino à vista → confirmação → validação no servidor. **Termina aqui.** A gravação no Agir começa depois de `Proposta validada. Nada foi gravado.` e depende de operação institucional que não existe (e, para persistir proposta, de migration com autorização própria).

## 2. Inventário do diff sobre `d31767f`

| Commit | Arquivos | Conteúdo |
| --- | --- | --- |
| `9daeb59` (transporte do Codex) | `playbook-drivers.ts`, `PlaybookDriverCatalog.tsx`, `DecisionLab.tsx`, `LabRecommendation.tsx`, `Q2LearningCase.tsx` (+ teste), `INTEGRACAO_DRIVERS_Q1_Q2.md` | Catálogo, origens, Laboratório e minuta. Um conflito resolvido em `Q2LearningCase.tsx` (`defaultRole` do candidato × `showDriverCatalog` do Codex: os dois ficaram) |
| `1972d78` (composição) | novos: `useAcademiaInstitution.ts`, `AcademiaInstitutionPanels.tsx`, `factor-links.ts`, `AcademiaComposition.test.tsx`, `academia-journey.ts`; alterados: `LabRecommendation.tsx`, `Q2LearningCase.tsx`, `routes/academia.tsx`, `run-all.ts`, `ivo-cdp.ts` (janela visível por `VITALOS_E2E_HEADED`) | Leitura institucional, minuta editável, confirmação |

Origem do transporte: árvore **sem commit** de `codex/academia-hero-ux` sobre `69935f0`; os demais arquivos do Laboratório já estavam no candidato. **Fora:** Bem-Estar TV (inclusive o link em `routes/academia.tsx`), reconhecimento, gamificação, dashboards, prévia local, `routeTree.gen.ts`, migrations (a `20261128120000` e o manifesto não mudaram).

## 3. Resultados

| | `3a155ae` (linha de base) | `1972d78` |
| --- | --- | --- |
| `build:ci`, varredura de segredos | ok | ok |
| `tsc --noEmit` | ok | ok |
| gate | 5029 pass, 0 fail | **5038 pass, 0 fail** |
| orquestrador completo (sem janela) | 255 verificações | **273 verificações**, todas as etapas (as 255 + 18 de `academia`) |
| `academia` repetida com janela visível | não existia | 18 pass |

Tudo local; **sem CI remota**.

Durante o desenvolvimento a jornada nova falhou várias vezes antes de passar: recarga do Vite na primeira compilação do checkout; percurso do roteiro que não tratava a justificativa que aparece depois da escolha; tabela errada na contagem do plano; foco não devolvido com a janela coberta (o roteiro passou a emular a página em foco). As saídas estão preservadas nas notas da rodada.

## 4. O que o navegador mostrou (`academia-journey`, 18)

| Pedido | Verificações |
| --- | --- |
| Q1 pelo catálogo, justificar, segundo caso, fonte, reabrir com edições | A2, A3, A4, A5 |
| Continuação da trilha Q1 → Q2 | A10 |
| Q2 com origem da leitura e vínculo **sintético identificado** | B1, B2 |
| Sem vínculo: biblioteca, origem acompanha | A1, B3 |
| Papel da sessão define o destino; papel didático não muda | A5, B2, B3, C1, C3 |
| Outra organização não vê leitura nem minuta | C4 |
| Teclado, 390 px, movimento reduzido, falha e recuperação | A2, A3, A6–A9 |
| Nada gravado no plano | Z1 (contagens de `action_plans`, `action_items`, `action_log` iguais) |

Limites: o navegador é Edge conduzido por script. Conferi visualmente capturas de rodadas de desenvolvimento (confirmação, celular, origem com vínculo, falha), não uma sessão manual. No teclado foram provados Escape, retorno de foco e alcance da confirmação por Tab, **não** o percurso inteiro só com teclado. Movimento reduzido foi medido por ausência de animação em execução. Leitor de tela não foi testado.

## 5. Exemplos sintéticos

Contexto (o que o servidor deriva para um colaborador com uma ação em andamento):

```json
{
  "etapa": "Q2",
  "origem": "leitura_publicada",
  "referenciaDaLeitura": "lp-47830d28",
  "fatorOuDimensaoPublicavel": "Bem-Estar",
  "acaoPermitida": "propor",
  "escopoDoRegistro": null,
  "motivo": "A prioridade em andamento vem de uma leitura publicada: fator Bem-Estar. A Academia usa isso só para explicar a sugestão; não prevê efeito."
}
```

Proposta validada:

```json
{
  "ok": true,
  "persisted": false,
  "destino": "encaminhar_para_revisao",
  "proposta": {
    "kind": "proposta_de_acao",
    "title": "Praticar uma devolutiva que as pessoas consigam acompanhar",
    "description": "Condição a mudar: A equipe faz sugestões, mas não sabe quem decide nem quando terá retorno.\nAlternativas consideradas: Comparar abrir um novo canal com definir responsável e prazo no canal existente.\nTeste proposto: Teste sintético: confirmar recebimento e informar o próximo retorno.\nQuem acompanha: Liderança da equipe\nRevisão: Após a primeira devolutiva combinada\nIndicador de execução: Proporção de encaminhamentos com devolutiva no prazo combinado.\nSinal a observar: Se as pessoas identificam quem decide e o destino das sugestões.\nReferência: https://doi.org/10.1111/1467-8551.12469\nOrigem da prática: escolha livre",
    "source": { "kind": "academia", "estudoId": "plano-se-entao" },
    "countsAsEvidence": false
  }
}
```

## 6. Diferenças entre o contrato previsto e o que a interface executa

| # | Arquivo | Hoje | Esperado | Ponto de composição |
| --- | --- | --- | --- | --- |
| 1 | `enterprise.pack.json` (item `academy`) | SST não acessa `/academia` | O contrato diz que o SST explora | Decisão de RBAC; não alterado. "Somente explora" foi provado com C_LEVEL sintético |
| 2 | `LabRecommendation.tsx` | Na sessão institucional, a missão ainda diz "Recomendado para seu perfil · Leitura fictícia" e "minuta fictícia" | Rótulo próprio para sessão real, separado do caso fictício | Copy: revisão conjunta com o Codex |
| 3 | `academia-proposal.ts` | Prática aberta pela leitura segue como `curadoria`; a proposta **não leva a referência da leitura** | Se a revisão precisar saber a origem institucional, o contrato precisa de um campo | Contrato (eixo institucional) |
| 4 | `academia-context.server.ts` | Empresa sem o módulo Q2 aparece como "Contexto indisponível", com "Tentar de novo" | Mensagem de módulo não habilitado, sem repetição | Categoria `module_disabled` já vem do servidor no caso da proposta; o contexto precisa expô-la. Não percorrido no navegador |
| 5 | `academia-context.ts` | Só deriva Q2 e Q5 | — | Q1 permanece didático |
| 6 | `Q2LearningCase.tsx` | Reabrir a minuta preserva o texto; "Voltar à missão" recomeça a missão | Preservar também o passo da missão, se desejado | Estado do `DecisionLab` |
| 7 | `factor-links.ts` | Tabela de produção vazia | Vínculos editoriais validados | Sintético: só servidor de desenvolvimento, localhost e chave `vitalos:academia:synthetic-link` |

As minutas vivem na memória da página: somem ao recarregar, sair da rota ou trocar de conta.

# Contrato mínimo entre o eixo empresarial e a Academia (01/12/2026)

Branch `feat/contrato-contexto-academia`, sobre `feat/devolutiva-observado-e-avaliar` (`783386a`). Escopo: **só o contrato** (tipos, derivação no servidor, regras e testes). Não há tela nova, migration, SQL, persistência da minuta nem alteração de `academia.tsx`.

Divisão de responsabilidade: o eixo empresarial **fornece** o contexto autorizado e **recebe** a minuta; a Academia (piloto Ciência em prática e a Bem-Estar TV, do Codex) **consome** o contexto para explicar uma recomendação e **encaminha** a minuta quando a pessoa escolhe.

## Direção 1 · contexto autorizado → Academia

`loadAcademiaContextFn` (POST, esquema estrito) devolve um `AcademiaContext`. Código: `src/engine/learning/academia-context.ts` (derivação pura), `src/lib/ivo/academia-context.server.ts` (autorização), `src/lib/api/academia-context.functions.ts` (server function).

| Campo                       | Valor                                     | Regra                                                                                                                                                  |
| --------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `etapa`                     | `Q2`, `Q5` ou `null`                      | `Q2` com ação em aberto; `Q5` quando só há ações concluídas (próxima conversa: o que observar e avaliar); `null` sem contexto                          |
| `origem`                    | `leitura_publicada` ou `nenhuma`          | Só há origem quando um plano **ativo** tem ação derivada de leitura publicada. Rascunho e plano encerrado não contam                                   |
| `referenciaDaLeitura`       | `lp-xxxxxxxx` ou `null`                   | Referência opaca e estável (hash de onda, coorte e fator). Não carrega id interno, valor nem recorte                                                   |
| `fatorOuDimensaoPublicavel` | rótulo ou `null`                          | Rótulo do fator **já publicado** (o mesmo que a devolutiva coletiva já mostra ao membro). Dimensão IVO só quando houver mapeamento; hoje está pendente |
| `acaoPermitida`             | `explorar`, `propor`, `registrar`         | Por papel da **sessão**: RH e CHRO registram; liderança registra; colaborador e embaixador propõem; os demais exploram                                 |
| `escopoDoRegistro`          | `organizacao`, `proprias_acoes` ou `null` | RH/CHRO na organização; liderança só nas ações atribuídas a ela                                                                                        |
| `motivo`                    | frase                                     | Explica a origem e diz que a recomendação **não prevê efeito**                                                                                         |

**Prioridade.** Menor `rank` entre as ações em aberto (planejada, em execução, em vigilância); empate pelo prazo mais próximo; depois pelo id (estável).
**Ausente, protegida ou sem publicação.** `origem = "nenhuma"` e a Academia oferece exploração educativa geral. Falha de leitura **não** vira "sem leitura": a função devolve indisponível, para a Academia não disfarçar um erro de exploração.
**Quem decide o escopo.** O servidor: papel e organização vêm da sessão; o esquema recusa `role`, `orgId`, `prioridade` e `etapa` enviados pelo cliente. A autorização é a mesma da devolutiva coletiva (qualquer membro autenticado da organização da sessão, módulo habilitado).
**O que nunca sai:** título, descrição, responsável, indicador, evidência, recorte, id interno, organização.

### Ponte com a recomendação explicável

`signalFromContext(contexto, papel, vínculos)` converte o contexto em um sinal para `recommendFromSignal` **somente** quando existe um vínculo editorial e verificável entre o fator publicado e um tema do catálogo. **Hoje a tabela de vínculos é vazia**: o sinal é sempre `null` e a Academia recomenda por tema escolhido ou por sugestão editorial identificada. Não se infere vínculo por semelhança de nome. Quem cria um vínculo (Codex ou comitê editorial) informa, por fator: `tema` e `vínculoVerificável`.

## Direção 2 · Academia → plano (minuta)

Código: `src/engine/learning/academia-handoff.ts`. **Só tipos e regras puras; nada é gravado.**

- `AcademiaHandoff`: `{ estudoId, titulo (5–120), texto (10–1200), origem: "escolha_da_pessoa" }`, esquema estrito. Só a escolha explícita da pessoa é aceita.
- Quem **encaminha**: a ação `propor` (colaborador, embaixador). Quem **revisa e vincula** a um plano existente: a ação `registrar` (RH, CHRO e liderança nas próprias ações).
- Resultado: uma `PlanProposal` (`proposta_de_acao`, `countsAsEvidence: false`). **Nunca** evidência de execução nem de aprendizagem.
- **Fora da evidência do plano, sempre:** conclusão de aula, FT, respostas de quiz e reflexão privada (`PLAN_EVIDENCE_EXCLUDED`). É a camada L0 da cadeia de evidência da aprendizagem.
- Reuso previsto: o Estúdio de Co-design e o fluxo de ações existentes, onde o contrato permitir. A **persistência da minuta e a tela de revisão não existem**: exigiriam decisão de produto e, provavelmente, migration (autorização própria).

## O que foi provado

| Item                                                      | Provado localmente                                                                                                                           | CI remota             | Depende de homologação                   |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | ---------------------------------------- |
| Derivação do contexto (papel, prioridade, etapa, nenhuma) | Testes de unidade (`academia-context.test.ts`)                                                                                               | Nenhum check (sem PR) | Com plano e leitura reais                |
| Autorização, projeção mínima e esquema estrito            | Testes de servidor com dependências injetadas (`academia-context.server.test.ts`): membros, outra empresa, sessão inválida, falha de leitura | Nenhum check          | Com sessões reais de duas organizações   |
| Ponte com a recomendação                                  | Testes: sem vínculo ⇒ sugestão editorial; com vínculo ⇒ cadeia explicável                                                                    | Nenhum check          | Vínculos editoriais reais                |
| Minuta                                                    | Testes de esquema e de papéis                                                                                                                | Nenhum check          | Persistência e revisão (não construídas) |
| Não houve prova em navegador: não há tela.                |

## Pendências e decisões

1. **Codex:** consumir `loadAcademiaContextFn` na Academia e na Bem-Estar TV; definir os vínculos fator → tema (hoje vazios).
2. **Produto:** persistência e tela de revisão da minuta (e se vira ação do Estúdio de Co-design).
3. **Dimensão IVO:** o mapeamento fator → dimensão está pendente; o contrato passa a usá-la quando existir.

# Passagem Academia → Agir · estado atual e próximo incremento (04/12/2026)

Branch `integ/academia-composicao-2026-12-02`. Este documento descreve o que existe no candidato, o que falta para a proposta da Academia chegar ao plano de ações e o que o próximo incremento precisa provar. **Nada aqui foi aplicado fora da pilha local descartável.**

## 1. O que existe hoje

| Peça | Onde | O que faz |
| --- | --- | --- |
| Minuta editável | `DemoAgirDraft` (`src/app/academia/LabRecommendation.tsx`) | Sete campos revisáveis (condição, alternativas, teste, responsável, momento de revisão, indicador de execução, sinal a observar), origem da prática e referência pública do estudo. Edições guardadas na visita e retomadas na etapa 4 |
| Confirmação | `ProposalConfirmation` (`AcademiaInstitutionPanels.tsx`) | Mostra a proposta montada e o destino pelo papel **da sessão**. Qualquer edição invalida a confirmação anterior |
| Contrato da minuta | `academiaCandidateSchema` (`src/engine/learning/academia-proposal.ts`) | Esquema estrito: tamanhos por campo, `referenciaPublica` só HTTPS, `origemDaPratica` em `curadoria`, `escolha_livre` ou `trilha`, `referenciaDaLeitura` opaca (`lp-xxxxxxxx`) e opcional |
| Validação no servidor | `validateAcademiaProposalFn` → `validateAcademiaProposal` (`src/lib/ivo/academia-proposal.server.ts`) | Papel e organização vêm da sessão; o esquema recusa papel, organização e plano enviados pelo cliente. Confere a referência da leitura contra o contexto publicado hoje e o vínculo fator → estudo. Devolve `{ ok: true, persisted: false, destino, proposta }` com `countsAsEvidence: false` |
| Destino | `proposalDestination` | Colaborador e embaixador: `encaminhar_para_revisao`. RH, CHRO e liderança: `revisar_e_vincular`. SST e demais: só explorar (sem botão) |

**O estado de sucesso diz o que aconteceu:** "Proposta validada. Nada foi gravado." seguido do tipo, do destino e de "conta como evidência: não". As jornadas locais conferem que as tabelas `action_plans`, `action_items` e `action_log` não mudam (verificações C1/C3 e L1d).

## 2. O que falta para gravar no Agir

Não há contrato aprovado nem destino institucional capaz de receber a proposta. Falta decidir e construir:

1. **Onde a proposta fica.** Opções: (a) nova tabela de propostas pendentes por organização, com estado `pendente → vinculada | recusada`; (b) item de ação em rascunho dentro do plano ativo. A opção (a) preserva o plano canônico e permite revisão; exige migration (autorização própria).
2. **Interface de escrita** (proposta, a validar):
   - `submitAcademiaProposalFn({ accessToken, confirmadaPelaPessoa: true, minuta, idempotencyKey })` → `{ ok: true, persisted: true, proposalId, destino }`. Mesma autorização e mesma conferência de referência da validação atual; chave de idempotência por pessoa, estudo e conteúdo.
   - `listAcademiaProposalsFn({ accessToken })` para RH, CHRO e liderança (liderança só no escopo das próprias ações).
   - `linkAcademiaProposalFn({ accessToken, proposalId, planId, decision: "vincular" | "recusar", motivo? })`, que cria a ação pelo fluxo canônico do plano (mesma regra de responsável, prazo e indicador) e registra no `action_log`.
3. **Tela de revisão** para quem vincula, dentro de `/ivo-integral/acoes`, com a origem da prática e a referência da leitura visíveis.

## 3. Estados de falha e recuperação esperados

| Situação | Mensagem e recuperação | Já existe? |
| --- | --- | --- |
| Sessão expirada ou inválida | Pede novo login; a minuta continua na visita | Validação: sim |
| Papel só explora (SST, CIPA, C-Level) | Sem botão; "Somente explorar" | Sim |
| Q2 não habilitado | Destino "nenhum" e explicação | Sim |
| Referência da leitura não confere | Alerta e opção "Validar como curadoria, sem a referência da leitura" | Sim |
| Falha ao conferir a referência | "Sua minuta continua aqui"; tentar de novo | Sim |
| Campos fora do tamanho | Lista os campos a revisar; confirmação desabilitada | Sim |
| Envio repetido (duplo clique, retorno) | Mesma proposta, sem duplicar | **Não** (só com gravação) |
| Plano encerrado entre a confirmação e o vínculo | Recusa do vínculo com motivo; proposta continua pendente | **Não** |
| Proposta recusada pela liderança ou RH | A pessoa vê "recusada" e o motivo em Meu aprendizado | **Não** |

## 4. Testes que o próximo incremento deve cumprir

1. Servidor: idempotência (dois envios iguais → um registro), isolamento entre organizações (RH Beta não lista nem vincula proposta da Alfa), liderança só vincula às próprias ações, papel só-exploração recusado, referência adulterada recusada, campos do cliente (`role`, `orgId`, `planId` no envio) recusados pelo esquema.
2. Banco (RLS): a pessoa lê só as próprias propostas; RH lê as da organização; nenhuma leitura anônima.
3. Navegador: colaborador encaminha → RH vê pendente → vincula → a ação aparece no plano e na síntese Q5 como **planejada**, sem contar como evidência de execução.
4. Retomada: a minuta encaminhada reabre como "encaminhada" e não permite segundo envio silencioso.

## 5. Decisões pendentes

Modelo de armazenamento (§2.1), retenção e descarte das propostas recusadas, se a origem `escolha_livre` pode ser vinculada sem leitura publicada e quem notifica a pessoa sobre o resultado. Todas exigem decisão de produto e, para gravar, migration autorizada.

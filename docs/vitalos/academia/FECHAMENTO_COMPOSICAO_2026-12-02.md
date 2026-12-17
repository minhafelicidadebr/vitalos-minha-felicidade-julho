# Academia Viva · fechamento da composição empresarial (02/12/2026)

Branch local `integ/academia-composicao-2026-12-02`, sobre `1972d78`. Nada enviado, mesclado, aplicado em banco remoto nem homologado. Sem gravação no Agir e sem mudança de permissão. Dados sintéticos, pilha descartável. Os SHAs e os resultados estão na seção 5.

## 1. Estados do contexto

| Estado | Quando | Título na tela | Repetir? |
| --- | --- | --- | --- |
| Q2 não habilitado | servidor responde `module_disabled` | "Q2 ainda não habilitado" | não |
| Sem leitura elegível | contexto resolvido sem leitura publicada utilizável | "Sem leitura elegível" | não |
| Leitura publicada | `origem: leitura_publicada` | "Leitura institucional autorizada" | não |
| Contexto sintético | há vínculo de teste (só local) | "Contexto sintético de teste" | não |
| Indisponível | falha de leitura, rede ou servidor | "Contexto da organização indisponível" | sim |

Em todos, biblioteca, casos e fontes seguem acessíveis. A prática só se apresenta como motivada pela leitura quando há leitura autorizada **e** vínculo com o tema. A tabela de vínculos de produção está vazia.

## 2. Rastreabilidade da referência

A referência opaca (`lp-` + 8 hexadecimais) entra na minuta quando a prática é aberta por "Praticar o caso ligado a esta leitura", no Q2 e com origem de curadoria. No servidor, a organização e o papel vêm da sessão; a leitura é recarregada e a proposta só passa se a referência for a atual daquela organização e papel, o fator tiver vínculo com o estudo da minuta e a origem for curadoria. Caso contrário: `reading_reference`, e a pessoa pode validar como curadoria, sem a referência.

Biblioteca, catálogo, escolha livre e continuação da trilha não levam referência. Nada é persistido. **A prova termina na validação da proposta.**

## 3. Acesso do SST (para decisão conjunta)

| Camada | Hoje |
| --- | --- |
| Contrato de contexto | SST resolve contexto como `explorar` |
| Validação de proposta | SST é recusado (`role`) |
| `enterprise.pack.json`, item `academy` | não inclui `SST_PROFISSIONAL` nem `CIPA` |
| `/academia` | bloqueada para SST (C2) |
| `/academia/ciencia` | **abre** para SST (C5), e a página já tem texto próprio para o papel |

O bloqueio compara o caminho exato (`src/engine/rbac/route-policy.ts`), então a subrota fica fora dele. Isso é fronteira de experiência; dado real segue protegido no servidor.

O que a experiência prevista exige: **leitura** (casos, biblioteca, fontes, contexto `explorar`). Não exige propor, registrar nem ver dado novo.

Decisão a tomar em conjunto (produto, SST e eixo institucional):

- **A. SST explora a Academia.** Acrescentar os papéis ao item `academy`. Efeitos a conferir antes: o item passa a aparecer no menu desses papéis; os textos "para o seu perfil" precisam cobrir SST/CIPA; decidir se CIPA entra junto. O servidor continua recusando a proposta.
- **B. SST não usa a Academia.** Corrigir o contrato e estender o bloqueio à subrota (a guarda passaria a considerar caminhos filhos, o que alcança outras rotas e pede teste próprio).

Nada disso foi alterado.

## 4. Encaixe com o Codex

### Propriedades que a interface consome

| Origem | Propriedade | Uso |
| --- | --- | --- |
| `useAcademiaInstitution(institutional, roleId)` | `{ institution, sessionKey }` | usado em `routes/academia.tsx`; `key={sessionKey}` descarta minutas ao trocar de conta |
| `institution.status` | `demo`, `loading`, `not_enabled`, `unavailable`, `ready` | textos de origem |
| `unavailable` | `message`, `retry()` | |
| `ready` | `context` (`origem`, `referenciaDaLeitura`, `fatorOuDimensaoPublicavel`, `acaoPermitida`, `etapa`, `motivo`), `suggestion`, `syntheticLink`, `validate(minuta)` | `suggestion` nulo = não afirmar origem institucional |
| `AcademyLearningCases` | `recommendationAvailability`, `defaultRole`, `showDriverCatalog`, `institution` | |
| `DemoAgirDraft` | `lens`, `review`, `onBack`, `studioRole`, `origin`, `edits`, `onEdit`, `institution`, `reading` | `reading` só entra na minuta no Q2 com `origin="curated"` |
| Minuta guardada na visita | `{ review, origin, role, edits, reading }` | a retomada usa os mesmos campos; `DecisionLab` recebe `resumeReview` |

### Arquivos compartilhados que exigem coordenação

A árvore do Codex (sem commit) mudou depois do transporte de `9daeb59` e **não foi trazida nesta rodada**.

| Arquivo | Codex | Candidato | Cuidado |
| --- | --- | --- | --- |
| `Q2LearningCase.tsx` (+ teste) | ensaio de voz, benefícios, "Meu aprendizado", âncoras | `defaultRole`, `institution`, `reading`, minutas da visita | conflito certo: manter os dois |
| `DecisionLab.tsx` | `rehearsal`, `showRecognition`, reconhecimentos | transporte anterior | `resumeReview` já está no candidato; manter |
| `routes/academia.tsx` | link da Bem-Estar TV e ajustes | hook institucional | manter `key={sessionKey}` |
| `LabRecommendation.tsx` | igual ao transportado | ganhou `institution`, edições e `reading` | partir da versão do candidato |

Arquivos novos do Codex (`VoiceRehearsal.tsx`, `BenefitOfferPilot.tsx`, `Florescer*`, `FlowActivities.tsx`, `WorkIdeas.tsx`) ficam para o transporte seguinte.

### Provas que dependem da entrega do Codex

1. **Textos de origem:** em sessão institucional a missão ainda diz "Leitura fictícia" e "minuta fictícia".
2. **Retomada da etapa:** resolvida em `161e2d8` (seção 6).
3. **Referência visível na edição:** hoje aparece na conferência ("Leitura que motivou"), não ao lado dos campos.
4. **Revisão da interface:** visual, celular e leitor de tela do conjunto composto.
5. Teclado, foco e jornadas precisam ser repetidos depois de compor os componentes novos.

## 5. Provas

### SHA `4090207` (itens 1 a 5 da macro-onda)

| Prova local | Linha de base `1972d78` | `4090207` |
| --- | --- | --- |
| `build:ci`, `tsc`, varredura de segredos | ok | ok |
| gate | 5038 pass, 0 fail | 5044 pass, 0 fail |
| orquestrador completo | 273 verificações | 284 verificações, todas as etapas |
| `academia` (também com janela visível) | 18 | 29 |

Navegador: Q2 não habilitado (N0 a N3), referência e retomada da minuta (B4, B5), percurso só por teclado e retorno de foco (K1 a K4), acesso do SST (C2, C5). Sem CI remota e sem homologação.

## 6. Retomar planejamento Q1/Q2 (código verificado: `161e2d8`)

Integrado a partir do `resumeReview` da árvore sem commit do Codex (só o necessário da retomada; ensaio de voz, reconhecimento e FT não vieram).

- "Retomar planejamento Q1/Q2" (última missão que chegou à minuta) e "Reabrir minha minuta" voltam à etapa 4 de 4 com papel didático, origem, referência da leitura e momento de revisão. As edições da minuta continuam.
- A retomada não chama a conclusão. Nova prática, troca de papel, fechar e continuar a trilha limpam o ponto retomado.
- Correção: a minuta guardada mantinha o primeiro momento de revisão mesmo depois de a missão escolher outro.
- Se a pessoa mudar "Quando revisar?" na própria minuta, a minuta mantém a edição e a missão mostra o ponto escolhido nela.
- Isso resolve a dependência 2 da seção 4 (retomada da etapa).
- Tudo vive na memória da página: recarregar, sair da rota ou trocar de conta descarta.

| Prova local | `4090207` | `161e2d8` |
| --- | --- | --- |
| `build:ci`, `tsc`, varredura de segredos | ok | ok |
| gate | 5044 pass | 5046 pass, 0 fail |
| orquestrador completo | 284 | 289 verificações, todas as etapas |
| `academia` (também com janela visível) | 29 | 34 (R1 a R5: etapa 4 de 4; armazenamento local e plano iguais antes e depois) |

O candidato não credita FT no Laboratório; a ausência de novo crédito foi provada pelo armazenamento local inalterado. O orquestrador de `b0d7fb9` falhou na etapa `academia` por uma variável declarada duas vezes no roteiro; corrigido em `161e2d8`.

## 7. SST explora a Academia (03/12/2026, código verificado: `ccd60a4`)

Decisão tomada: opção A da seção 3. Substitui a dependência de SST daquela seção.

- `enterprise.pack.json`: `SST_PROFISSIONAL` entra em `academy` (nome no menu do SST: "Academia Viva", por `roleLabels`); novo item `q1_technical` ("Preparação técnica do Q1") só para SST.
- O atalho não restringe `/ivo-integral/preparar-q1`: RH e CHRO continuam usando a página; autorização é da página e do servidor.
- `/academia/ciencia` passa a seguir a permissão de `/academia`. **Efeito:** quem não tem a Academia (inclusive CIPA) perde também a subrota, que antes abria.
- CIPA continua fora. O servidor não mudou: contexto `explorar`, proposta recusada.
- Origem na sessão institucional: "Cenário fictício"; prática aberta pela leitura mostra "Aberto a partir da leitura institucional lp-…". A sessão demonstrativa não mudou. Mexe em `LabRecommendation.tsx`, arquivo a coordenar com o Codex.
- O teste que proibia SST na Academia foi atualizado conforme a decisão.

| Prova local | `161e2d8` | `ccd60a4` |
| --- | --- | --- |
| `build:ci`, `tsc`, varredura de segredos | ok | ok |
| gate | 5046 pass | 5048 pass, 0 fail |
| orquestrador completo | 289 | 299 verificações, todas as etapas |
| `academia` (também com janela visível) | 34 | 44 |

S1 a S11: menu e URL direta; SST designado abre a preparação técnica; leitura da Alfa só para explorar; Q1 e Q2 sem confirmação mesmo com papel didático; retomada e reabertura preservam a minuta; SST de uma segunda organização (sintético, não designado) vê "Sem leitura elegível" e nada da Alfa. Vínculo fator–tema sintético; sem CI remota nem homologação.

## 8. Encaixe visual e origem por trechos (código verificado: `4be6bc2`)

Origem: árvore **sem commit** do Codex (guia `INTEGRACAO_DRIVERS_Q1_Q2.md`, seção "Encaixe visual e origem no candidato"); referência de comportamento: `ccd60a4`.

**Transportados sem alteração:** `practice-provenance.ts`, `Q1LearningMatrix.tsx`, `PlaybookDriverCatalog.tsx`, os 11 JPEGs de `src/assets/academia/q1-themes`, `aprendizado-editorial.jpg`, `drivers-editorial.jpg`.

**Adaptados:** `AcademyEditorialHeader.tsx` (sem a faixa familiar e sua foto; textos sem diploma); `LabRecommendation.tsx` (apresentação da origem; confirmação, edições, referência e retomada preservadas); `Q2LearningCase.tsx` ("Meu aprendizado" com os botões de retomada; origem capturada no início da prática); `routes/academia.tsx` (abertura no pack empresarial; sem Bem-Estar TV).

**Fora:** `FlorescerBenefits`, `BenefitOfferPilot` (a Academia do candidato não oferece a Vitrine demonstrativa), diplomas, ensaio de voz, TV, `initialOwner`/`onSelectionChange` (o candidato já guarda essas edições).

| Origem exibida | Quando |
| --- | --- |
| "Recomendado para seu perfil · Leitura fictícia" | prévia sem sessão |
| "Curadoria por perfil · Caso fictício" | sessão institucional, mesmo com leitura no painel |
| "Prática aberta a partir de leitura publicada" + referência | aberta pelo vínculo validado |
| "Prática aberta a partir de um vínculo sintético de teste" + referência | aberta pelo vínculo de teste |
| escolha livre / continuação da trilha | prevalecem sobre a leitura |

| Prova local | `ccd60a4` | `4be6bc2` |
| --- | --- | --- |
| `build:ci`, `tsc`, varredura de segredos | ok | ok |
| gate | 5048 pass | 5048 pass, 0 fail |
| orquestrador completo | 299 | 305 verificações, todas as etapas |
| `academia` (também com janela visível) | 44 | 50 |

Novas: V1 abertura; V2 e V3 ajudas por teclado com retorno de foco e destino; V4 nomes na árvore de acessibilidade; V5 matriz a 390 px (11 temas, 11 fotos, sem rolagem horizontal); R6 momento de revisão e origem na retomada.

**Pendente:** leitor de tela (V4 não o substitui); rótulo de leitura publicada só tem teste unitário, porque a tabela de vínculos de produção está vazia; revisão visual humana do conjunto; CI remota e homologação. CIPA, trilhas do SST e vínculos de produção não mudaram.

## 9. Devolutiva do segundo cenário e revisão por perfil (Q1 e Q2)

Código no commit `d65f9c2` (branch `integ/academia-composicao-2026-12-02`), composto por trechos
a partir do checkout do Codex, que não foi alterado.

### O que entrou
- "O que mudou entre os casos?": aparece só depois de decisão e justificativa adequadas no
  segundo caso; "Tentar outra decisão" segue disponível. No Q2 como liderança há uma frase sobre
  o que está ao alcance, o que pactuar com o RH e quando dar retorno.
- Cartões por perfil (Q1 SST e Q2 liderança) na revisão espaçada existente. Entram na segunda
  rodada do cartão; um cartão novo começa pela pergunta que já existia. Resposta oculta até
  "Revelar resposta"; fonte e limites em diálogo.
- Texto de transferência da liderança no Q2 ampliado.
- Ajustes de redação em relação ao Codex: o segundo caso é descrito como "outra equipe" e o do
  Q1 nomeia a falta de cobertura e apoio.

### Resultado local no `d65f9c2`
- build:ci, tsc, gate e secret-scan com saída 0; 5052 testes, 0 falhas.
- Orquestrador: todas as jornadas passaram (317 verificações; Academia com 62).
- Repetição visível de mo2, q1-review e Academia: passou.
- Percurso T1 (Q1, SST) e T2 (Q2, liderança): origem, decisão, segundo caso, devolutiva,
  revisão e retomada na etapa 4; fonte aberta por teclado com retorno de foco; comparação a
  360 px empilhada, com 14 px ou mais e sem corte.
- A prova semeia um cartão já agendado para a segunda rodada; não espera o intervalo real.
- Árvore de acessibilidade (evidência distinta): título e região "O que mudou entre os casos?".

### Pendências
- Leitor de tela: nenhum teste foi feito.
- A 360 px os botões flutuantes de ajuda cobrem parte do texto até a pessoa rolar. São do
  layout geral e não foram alterados nesta rodada.
- Sem push, PR, merge, migração ou homologação.

## 10. Três refinamentos da Academia e jornada empresarial piloto (04/12/2026)

Código final `3ed2abf` (branch `integ/academia-composicao-2026-12-02`). Commits da rodada: `cce671c` (filtro de drivers com prática guiada, atalho "Ver revisões disponíveis", "Como acompanhar a proposta?"), `b9e5d21` e `d05006b` (jornadas novas) e `3ed2abf` (ajuste da prova de remoção).

### Resultado local no `3ed2abf`
- build:ci, tsc, gate e secret-scan com saída 0; 5055 testes, 0 falhas.
- Orquestrador completo: todas as jornadas passaram (339 verificações). Repetição visível de mo2, q1-review e Academia: passou.
- A execução anterior no `d05006b` teve uma falha em `removal` (A2): a prova supunha que a organização Gama só tinha o primeiro administrador, mas a `first-rh` passou a criar mais três integrantes. A verificação agora exige que só a conta do primeiro administrador permaneça. Repetida (mo2, first-rh, removal) e depois no orquestrador completo do `3ed2abf`.

### Provas novas
- **Academia (L1/L2):** atalho de revisões por teclado com foco na seção; filtro com os três drivers de prática guiada; ficha com fonte; prática aberta pela biblioteca como "Escolhido por você"; revisão; "Como acompanhar a proposta?"; liderança valida sem gravar (tabelas do plano iguais) e SST fica em exploração; retomada na etapa 4 com origem e edição.
- **Ativação (F10–F12):** o RH recém-aceito convida liderança, SST e colaborador por `/admin`; cada um aceita ("Aceitar e entrar") e pousa na sua casa. O colaborador vê "Abrir Meu aprendizado"; liderança e SST da empresa nova não veem o mapa do ciclo (sem plano ainda).
- **Evoluir (Y1–Y7):** síntese do RH e da liderança separa execução, mudança observada e efeito; consultar não grava; depois de concluir as ações pela tela, a proposta passa de manter a encerrar e a Academia mostra a etapa Q5.

### Por eixo
| Eixo | Estado | Evidência |
| --- | --- | --- |
| Ativação (operador → RH → três papéis) | Provado localmente | first-rh · F1–F12 |
| Q1 (preparação e revisão técnica) | Provado localmente até a aplicação | q1-review · 16; a aplicação do COPSOQ é externa e nenhum percurso importa seus resultados |
| Q2 (link, resposta, leitura publicada e protegida, duas organizações) | Provado localmente | mo2 · 54, respondent · 14, ondas-authz · 13, isolation · 36 |
| Educar (curadoria, escolha livre, vínculo sintético, papel didático) | Provado localmente | academia · 72 |
| Transformar (proposta validada) | Parcial | Valida no servidor sem gravar; a passagem ao Agir está em `docs/vitalos/piloto/PASSAGEM_ACADEMIA_AGIR_2026-12-04.md` |
| Evoluir (síntese e próxima escuta) | Parcial | cycle · Y1–Y7; manter, ajustar ou encerrar é só leitura |
| Leitor de tela | Pendente | Nenhum teste feito; só árvore de acessibilidade |

Manual atualizado: `docs/vitalos/piloto/MANUAL_OPERACIONAL_IFT_2026-12-01.md`, seção 0 (roteiro de 15 passos para reprodução).

### Decisões que ainda impedem homologar
1. Ambiente, contas e dados de teste da homologação, com retenção e descarte.
2. Aplicação da migration `20261128120000` (revogar e reenviar convite) na ordem de integração registrada.
3. Gravação da proposta no Agir: modelo de armazenamento, tela de revisão e migration.
4. Gravação da decisão de manter, ajustar ou encerrar no Q5.
5. Licença e operação da aplicação do COPSOQ.
6. Teste com leitor de tela nos fluxos críticos.

Sem push, PR, merge, migração ou homologação.

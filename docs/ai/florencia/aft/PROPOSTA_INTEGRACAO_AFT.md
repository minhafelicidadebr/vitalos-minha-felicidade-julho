# AFT · Proposta de integração da curadoria e do feed aos contratos da VitalOS

> **Status (14/12/2026): decisões A–D aprovadas. Fatia em memória (§8) e contrato do banco + telas (§9) implementados. Migration na branch (§11), não aplicada; capacidade desligada.**
> Base: `codex/aft-onda53` a partir de `35fc1f2` (laboratório sobre `802fdd4`). Sem merge, deploy nem migration aplicada.
> O laboratório `scripts/aft53/` continua como evidência de interação. Ele não prova isolamento real nem homologação.

## 1. O que a fatia entrega

Um caminho empresarial único: **edição AFT de texto aprovada pelo IFT → RH da organização seleciona e distribui → colaborador elegível vê um destaque e abre a aula → retirada e suspensão cortam o acesso na decisão seguinte.**

Entram nesta fatia: motor puro de elegibilidade e comandos, fronteira de servidor com sessão real, porta de armazenamento com implementação em memória e testes de autorização escritos **antes** de qualquer painel.

Ficam fora: vídeo, ingestão e IA (onda 54), UI e painéis, migration, conclusão e credencial, família e escolas.

## 2. Contratos reais reutilizados (nada de segundo sistema)

| Necessidade | Contrato existente | Uso proposto |
|---|---|---|
| Sessão, organização e papel | `resolveOrgMembership` e `requireOrgAdmin` em `src/lib/auth/authorize.server.ts` (`profiles.org_id`, `profiles.role`) | Organização e papel sempre lidos do servidor. Qualquer `orgId`, `role` ou horário enviado pelo cliente é ignorado. |
| Fronteira de ambiente | Padrão de `authorizeIvoSession` (`src/lib/ivo/ivo-q2-reading.server.ts`): perfil de runtime, fronteira HML, allowlist de staging | Mesmo encadeamento, sem reler IVO. A allowlist só restringe. |
| Capacidade | `CAPABILITY_REGISTRY` em `src/lib/capabilities/registry.ts` | Nova capacidade `ACADEMIA_DISTRIBUTION`, **desligada por padrão**. Desligada = indisponível, nunca "sem conteúdo". |
| Oferta e licença por organização | `org_module_entitlements` e `checkModule` (`src/lib/identity/module-access.server.ts`) | Licença AFT por organização. Hoje o `CHECK` aceita só `Q1`/`Q2`. Ampliar exige migration (decisão B). Na fatia, a licença entra por porta injetada. |
| Integridade e vigência da edição | `editionState` em `src/app/academia/quick-practice-policy.ts` (digest, aprovar/suspender, `through`, `sourceThrough`) | Mesma semântica, extraída para motor puro reutilizável: aprovação presa ao hash, sem herança entre versões. |
| Dupla revisão | `q1_technical_review` (`20261119103000`): autor ≠ revisor por **usuário**, `base`/revisão esperada, `request_id` idempotente | Mesmas regras para material interno. Nenhum papel novo é concedido automaticamente. |
| Origem IFT | `verifyPlatformAdmin` (`PLATFORM_ADMIN_EMAILS`) | Candidato a operador da origem (suspender edição). Ver decisão A. |
| Conteúdo da aula | `RadarStudy` e `SeEntaoStudy` em `src/app/academia/ciencia/` | A edição AFT referencia essas experiências. Nada de nova rota de estudo. |
| Destaque do colaborador | `LearningMoment` em `ColaboradorDashboard` | Ponto de encaixe futuro do destaque. **Não alterado nesta fatia.** |
| Próximo passo METE | `resolveGuideEntry`, `operationalCta` | Intocados. O destaque AFT nunca substitui a próxima ação METE. |
| Progresso | `learning-adapter` e eventos históricos por usuário | Não usados. Conclusão não é inferida de abertura, clique ou reprodução. |

**Público:** `profiles` só tem organização e papel. Não há equipe. Na fatia, público = organização + lista de papéis. O caso "Alfa · outra equipe" do laboratório vira "papel fora do público". Recorte por equipe depende de vínculo que hoje não existe.

## 3. Módulos propostos

1. `src/engine/academia/aft-eligibility.ts` (puro, sem I/O e sem `src/domain`):
   - `editionStatus(history, digest, today)` → `review | approved | suspended | expired | invalid`.
   - `decideAccess(facts, purpose)` com finalidades `feed | detail | media | library | reviewer_preview`. Retorna `{ ok: true }` ou `{ ok: false, reason }`. Razões: `disabled`, `unlicensed`, `not_found`, `withdrawn`, `suspended`, `outside_window`, `not_in_audience`, `unavailable`.
   - Material de outra organização devolve `not_found`, igual a inexistente.
2. `src/engine/academia/aft-commands.ts` (puro): `select`, `distribute`, `withdraw`, `approveInternal`, `suspendAtOrigin`. Cada comando recebe `expectedRevision` e `requestId` e devolve resultado tipado (`ok | conflict | forbidden | invalid`).
3. `src/lib/academia/aft-distribution.server.ts`: resolve a sessão, aplica a capacidade, consulta licença e store por portas injetáveis e chama o motor. Cada leitura de feed, detalhe e mídia revalida. Link ou ID não substitui a decisão.
4. `AftStore` (interface) com `createMemoryAftStore()` para testes. A implementação Supabase vem depois, com migration autorizada.

## 4. Testes de autorização (escritos antes da UI)

Todos com contas e organizações sintéticas (Alfa, Beta), relógio do servidor injetado e store em memória.

**Seleção**
- S1. Edição aprovada pelo IFT, sem distribuição do RH: ausente do feed. Biblioteca segue a licença.
- S2. `COLABORADOR`, liderança e SST não selecionam nem distribuem.
- S3. RH da Beta tenta distribuir para a Alfa enviando `orgId`: o payload é recusado (`.strict()`, padrão do repo). Sem licença na Beta, a seleção é negada.
- S4. Organização sem licença AFT não seleciona.
- S5. Hash diferente do revisado gera `conflict`.

**Dupla revisão (material interno)**
- D1. Autor aprova a própria edição: negado.
- D2. Mesmo usuário com os dois papéis: negado. A comparação é por usuário, não por papel.
- D3. Aprovação presa ao hash. Nova versão volta a `review` e não herda a aprovação.
- D4. Ator de sistema ou FlorêncIA não aprova nem distribui.
- D5. Aprovação do IFT não equivale a distribuição. Distribuição do RH não equivale a aprovação.

**Janela de publicação**
- W1. Início inclusivo, fim exclusivo, pelo relógio do servidor. Horário do cliente ignorado.
- W2. Aprovação vencida (`through` ou `sourceThrough` antes de hoje) prevalece sobre distribuição ativa.
- W3. Agendamento futuro não aparece antes do início.

**Retirada**
- R1. Após a retirada, feed, detalhe e mídia negam na decisão seguinte. Catálogo AFT licenciado segue na biblioteca. Material interno sai também da biblioteca.
- R2. Retirada repetida com o mesmo `requestId` devolve o mesmo resultado.
- R3. Retirada com revisão desatualizada gera `conflict`.

**Suspensão na origem**
- O1. Suspensão do IFT nega todas as finalidades para todas as organizações, inclusive biblioteca.
- O2. Suspensão prevalece sobre agendamento futuro.
- O3. RH não reverte suspensão da origem.

**Acesso direto**
- A1. Membro da Beta pede o ID de edição privada da Alfa: `not_found`, igual a inexistente.
- A2. Mídia, legenda e link de material privado revalidam a cada pedido.
- A3. Aula já aberta: a próxima leitura após retirada ou suspensão nega.
- A4. Projeção do participante sem comentários editoriais, gabaritos reservados nem justificativas.
- A5. Sessão inválida, conta sem organização e capacidade desligada produzem estados distintos.

**Publicação concorrente**
- C1. Dois RH publicam com a mesma revisão esperada: um vence, o outro recebe `conflict`.
- C2. Mesmo `requestId` com outro corpo gera `conflict`. Com o mesmo corpo, devolve o mesmo resultado.
- C3. Suspensão concorrente com publicação: a publicação revalida o estado da edição no commit e perde.

## 5. Decisões (aprovadas em 14/12/2026)

- **A. Operador da origem IFT.** Recomendo usar o administrador de plataforma existente (`verifyPlatformAdmin`) na fatia, em vez de criar um papel novo.
- **B. Licença AFT.** Recomendo ampliar `org_module_entitlements` com `AFT`, reaproveitando auditoria e revisão. Isso exige migration. Proponho só depois da fatia em memória, com sua autorização.
- **C. Público.** Organização + papel na fatia, porque não existe vínculo de equipe. Recorte por equipe fica como proposta posterior.
- **D. Material interno.** Recomendo começar só com edições AFT de texto. A dupla revisão interna entra no motor e nos testes (D1–D5), sem vídeo nem ingestão.

## 6. Divergências do laboratório registradas

- **Biblioteca × "outra equipe".** O laboratório nega a biblioteca ao perfil "Alfa · outra equipe", embora a licença seja da organização. Na integração, a biblioteca segue a licença da organização (S1, R1).
- **Aprovação do IFT não modelada.** No laboratório, "Selecionar edição" presume revisão IFT. A suspensão da origem é global, não por edição. A integração separa as duas (D5, O1).
- **Dupla revisão por papel.** No laboratório, autor e revisor são personagens, não usuários. A integração compara usuários (D2).
- **"Conclusão tardia".** O README citava descarte de conclusão tardia, mas o laboratório não registra conclusão. Texto corrigido. O rótulo "Desafio concluído" em `rede.html` vale só para a tela e não registra nada.

## 7. Ordem após aprovação

1. Testes da seção 4 (vermelhos).
2. Motor puro e comandos até ficarem verdes.
3. Fronteira de servidor com portas injetadas, mais o gate do repo (`bun run gate`).
4. Só então: rascunho de migration (com auditoria RLS), pedido de autorização e, depois, painel RH e destaque no colaborador.
5. Novas capturas do `GUIA_RH_AFT.pdf` só com telas reais.

## 8. Registro de implementação (fatia em memória)

**Arquivos**
- `src/engine/academia/aft-curation.ts` · motor puro: `editionStatus`, `decideAccess` (5 finalidades), `feedHighlight`, `participantView`, `applyCommand` (7 comandos, revisão por escopo, idempotência por ator + `requestId`), `curationView` do RH.
- `src/lib/academia/aft-curation.server.ts` · fronteira: sessão por `resolveOrgMembership`, origem por `verifyPlatformAdmin`, capacidade `ACADEMIA_DISTRIBUTION`, licença e store por portas, schemas `.strict()`, `createMemoryAftStore` serializado.
- `src/lib/capabilities/registry.ts` · `ACADEMIA_DISTRIBUTION` desligada (falha fechada).
- proposta de migration, inicialmente em `docs/ai/florencia/aft/migration-draft/` (movida na etapa 3, §11).

**Escolhas de engenharia**
- Suspensão é terminal para a edição. Retomar exige nova versão revisada, sem herança de aprovação.
- Envio e revisão de material interno existem no motor e nos testes, mas o servidor não os delega a nenhum papel (`authorRoles` e `reviewerRoles` vazios, decisão D).
- O operador da origem também não aprova o que ele próprio cadastrou: a regra de autor ≠ revisor vale para o IFT.
- Licença ilegível bloqueia a curadoria do RH ("indisponível") e retira apenas o conteúdo AFT do participante. O restante da Academia não é afetado.
- Sem store persistente aprovado, o servidor responde "indisponível". Nenhum dado de demonstração substitui a falha.
- Extensão futura: `format` (hoje só `text`), `assets` e `activityRef` acomodam vídeo e artigos vivos. Conclusão, reconhecimento, IA geradora, família e escolas **não** foram modelados.

**Testes executados (14/12/2026, Windows, Bun 1.3.14)**
- `bun test src/engine/academia/aft-curation.test.ts`: 32 testes, cobrindo S1–S5, D1–D5, W1–W3, R1–R3, O1–O3, A1–A5 e C1–C3.
- `bun test src/lib/academia`: 10 testes da fronteira (capacidade desligada sem I/O, store ausente, payload com organização, papel ou horário recusado, jornada completa, relógio do servidor, suspensão, papéis, estados de sessão, licença ilegível, concorrência real com `Promise.all` e idempotência).
- Mutação manual: remover autor ≠ revisor, o fim exclusivo da janela, a suspensão, o isolamento por organização ou a revisão esperada faz ao menos um teste falhar em cada caso.
- `bunx tsc --noEmit`: limpo. `bun run parity` e `bun run secret-scan`: OK.
- `bun run gate`: 5352 passaram e 8 falharam, todos em `scripts/florencia-*.test.ts`. Esses testes partem o texto das skills por `"\n"` e quebram com CRLF neste checkout (`core.autocrlf=true`). Os arquivos não foram tocados por esta fatia. `src/` não teve falhas.

**Limites**
- Sem banco, sem RLS exercida e sem UI. Isso não é homologação nem prontidão operacional.
- A corrida entre suspensão (escopo do catálogo) e publicação (escopo da organização) é resolvida por revalidação na leitura. A migration propõe guardas de revisão cruzadas no commit.
- Público só por organização e papel, porque `profiles` não tem equipe.
- `GUIA_RH_AFT.pdf` continua ilustrando o laboratório. As capturas só mudam quando houver telas reais.

**Próximos passos**
1. Store Supabase atrás da mesma interface `AftStore`, com testes de contrato compartilhados com o store em memória.
2. Autorização específica para aplicar a migration em ambiente compartilhado, com a verificação de privilégios do rodapé.
3. Habilitar `module-contract`/`readModules` para `AFT` junto com a migration.
4. Painel RH (curadoria e publicação) e destaque no `LearningMoment`, com os 4 estados, sem alterar a próxima ação METE.
5. Atualizar o guia do RH com capturas reais e os estados de autorização, espera, erro, retirada e falta de conteúdo.

## 9. Etapa 2 · contrato do banco e telas (14/12/2026)

**Arquivos**
- `src/engine/academia/aft-curation.ts` · `planCommand` decide sem gravar; `applyCommit` grava com compare-and-swap por escopo, guardas e idempotência. `applyCommand` = os dois juntos (memória e testes).
- `src/lib/academia/aft-store.server.ts` · interface `AftStore` (`read` por organização, `findRequest`, `commit`), store em memória e codec exato das RPCs `aft_read`, `aft_find_request` e `aft_commit`.
- Rascunho da migration · reescrito no padrão do `q1_technical_review`: tabelas em `institutional` sem privilégio para ninguém e RPCs `SECURITY DEFINER` em `public` só para `service_role`.
- `src/lib/api/aft-curation.functions.ts` · server functions POST. O payload é validado `.strict()` no servidor.
- `src/components/academia/AftCurationPanel.tsx` (RH) e `AftHighlight.tsx` (colaborador), encaixados nos painéis reais de `/rh` e do colaborador. Ambos **não renderizam nada** enquanto `ACADEMIA_DISTRIBUTION` estiver desligada, inclusive na primeira carga, para não piscar.

**Por que o store do banco ainda não chama as RPCs.** `bun run parity` recusa qualquer `.rpc()` sem definição em `supabase/migrations`. Colocar a migration lá, mesmo em branch, faria o merge equivaler à aplicação, porque o Lovable aplica ao sincronizar. Por isso, a chamada (cerca de 15 linhas sobre o codec já testado) entra no mesmo commit da migration, quando houver autorização específica.

**Prova do contrato.** `aft-store.server.test.ts` roda a mesma bateria contra a memória e contra um store que só troca JSON no formato das RPCs: ida e volta, isolamento da leitura por organização, compare-and-swap, guarda do catálogo (suspensão entre leitura e publicação), idempotência e revisão interna.

**Telas e METE.** O destaque fica abaixo do `LearningMoment`, e a próxima ação METE (`InstitutionalMap`, `resolveGuideEntry`) não foi alterada. "Começar" revalida no servidor e abre a experiência existente (`/academia/ciencia?estudo=…`). Referência desconhecida não abre nada. Nenhuma conclusão é registrada. O público do RH vem dos papéis do pack com escopo de organização, equipe ou pessoa, sem rótulos digitados.

**Testes executados**
- `bun test src` completo: 5111 passaram, 0 falharam.
- Testes AFT: motor (32), fronteira (10), contrato do store (13), telas ligadas ao servidor real com store em memória (10), destino de atividade (1).
- `bunx tsc --noEmit`, `bun run parity` e `bun run secret-scan`: OK. ESLint sem erros nos arquivos novos.
- `bun run gate`: as mesmas 8 falhas ambientais de `scripts/florencia-*` (CRLF), sem relação com esta etapa.
- Sem verificação no navegador: as telas ficam invisíveis com a capacidade desligada e exigem sessão real. O comportamento visível foi provado por testes de DOM.

**Limites**
- Banco não exercido: as RPCs nunca rodaram em Postgres. O ensaio obrigatório é a bateria do store contra as RPCs num banco descartável.
- A defesa `aft_scope_mismatch` não cobre eventos de material interno, que não têm organização na linha. O motor e o escopo do servidor seguem protegendo.
- Leitura do estado inteiro por organização: adequada ao piloto, não a um catálogo grande.

## 10. Manual do RH · painel real (texto provisório até haver capturas)

1. **Onde:** painel do RH, seção "Academia Felicidade para Todos". Ela só aparece quando a Academia AFT está habilitada para o ambiente.
2. **O que aparece:** edições do catálogo que a origem aprovou e que a licença da sua organização cobre. "Em revisão", "Suspensa pela origem" e "Revisão vencida" não podem ser publicadas.
3. **Selecionar:** "Selecionar edição" inclui a edição na curadoria da organização. Isso ainda não publica nada.
4. **Publicar:** escolha o público (papéis da organização), o início e o fim, depois "Publicar". O destaque aparece no painel de quem está no público, apenas dentro do período.
5. **Retirar:** "Retirar" tira o destaque do feed na próxima consulta, inclusive de quem já estava com ele aberto. A biblioteca do catálogo continua disponível conforme a licença.
6. **Quando a origem suspende:** a publicação fica "Bloqueada pela origem" e some para todos. O RH não reverte suspensão.
7. **Ação recusada:** "A curadoria mudou desde a sua última leitura" significa que outra pessoa alterou algo antes. A lista é recarregada; confira e repita.
8. **O que o painel não mostra:** quem abriu, quem concluiu, notas ou respostas. Abrir uma atividade não é conclusão.

O `GUIA_RH_AFT.pdf` segue com as capturas do laboratório. Ele será substituído quando a capacidade for habilitada num ambiente autorizado e as capturas puderem ser feitas na jornada real.

## 11. Etapa 3 · migration na branch e store do banco (14/12/2026)

- **Autorização:** a fundadora confirmou no thread e no Claude Code a inclusão do arquivo na branch `codex/aft-onda53`. Merge, deploy e aplicação em ambiente compartilhado continuam dependendo de autorização específica. **O PR #90 aponta para a main: merge = o Lovable aplica a migration.**
- `supabase/migrations/20261215120000_aft_curation.sql` · tabelas em `institutional`, RPCs `aft_read`, `aft_find_request` e `aft_commit` só para `service_role`, `CHECK` de módulo ampliado para `AFT`. O `CHECK` antigo é localizado pelo conteúdo, não por um nome presumido.
- `src/lib/academia/aft-store.server.ts` · `createSupabaseAftStore`, com nomes literais nas chamadas `.rpc()` para que `bun run parity` as cobre, e `readAftLicense`, que distingue habilitada, ausente, desabilitada e falha. Por padrão, o servidor usa o store do banco. `store: null` desliga o armazenamento explicitamente.
- `src/lib/academia/aft-store.supabase.server.test.ts` · store do banco sobre um cliente falso que implementa as RPCs com o motor, mais erro e resposta fora do formato virando "indisponível".
- **Ensaio em Postgres (15/12/2026):** executado localmente num container descartável e sem rede, com a imagem `public.ecr.aws/supabase/postgres:17.11.0.002`, que já estava na máquina (nada foi baixado). A cadeia inteira de migrations foi aplicada, inclusive a AFT, e a conferência de privilégios da própria migration passou. O ensaio achou um erro real: em `aft_commit`, a variável `result` colidia com a coluna `result` de `aft_requests`, e toda gravação falhava. A variável foi renomeada e as colunas foram qualificadas. Depois da correção:
  - a bateria do armazenamento rodou contra as RPCs reais, com 8 de 8 testes, inclusive dois pedidos simultâneos (um grava e o outro conflita);
  - `anon` e `authenticated` não executam as RPCs, e ninguém além do dono lê ou grava as tabelas, nem `service_role`;
  - mutação com organização diferente do escopo é recusada (`aft_scope_mismatch`);
  - edição gravada não pode ser alterada (`aft_immutable`);
  - a licença `AFT` é aceita pelo `CHECK`, e módulo desconhecido é recusado.

  Para reproduzir: `sh scripts/aft53/ensaio-pg/run.sh`. **Não testado:** `readAftLicense` pela API REST (PostgREST), o caminho navegador→servidor→banco e as permissões efetivas de um projeto Supabase real.
- **Licença pelo painel (15/12, branch `claude/aft-licenca-modulos`):** o painel de módulos da plataforma passou a listar **AFT · Academia Felicidade para Todos** ao lado de Q1 e Q2.
  - **Quem concede:** só o administrador de plataforma (`verifyPlatformAdmin`) concede ou retira. O pedido usa o mesmo caminho de Q1 e Q2: `org_module_changes`, gatilho `change_module`, revisão e repetição idempotente.
  - **O que não muda:**
    - AFT não vira instrumento: `moduleSchema` e os gates de onda continuam só com Q1 e Q2;
    - a visão institucional do RH continua mostrando só Q1 e Q2;
    - a curadoria aparece no painel do RH quando a capacidade estiver ligada.
  - **Sem a migration:** o `CHECK` recusa `AFT`, e o painel responde que o ambiente ainda não aceita a licença, sem gravar nada.
  - **Testes:** `src/lib/identity/module-license-aft.test.ts`.
  - **Para habilitar:** licença e capacidade continuam desligadas em todos os ambientes. Os passos que pedem autorização estão em `PLANO_AUTORIZACOES_AFT.md`.

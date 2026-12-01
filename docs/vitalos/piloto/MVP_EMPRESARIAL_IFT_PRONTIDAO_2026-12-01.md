# MVP Empresarial do IFT · pré-voo, cobertura do roteiro e decisão de prontidão (01/12/2026)

**Decisão objetiva hoje: o IFT AINDA NÃO pode testar.** Nenhum ambiente nem versão foi homologado, o CI remoto não confirmou o candidato e a devolutiva para a equipe está incompleta (§3). Este documento é a base de trabalho das quatro ondas; o que está "feito" está marcado, o resto é lacuna ou decisão.

Fronteira com o Codex (do pedido): Bem-Estar TV, Diplominha, FT, Banco de Ideias e a curadoria dos 18 drivers não são tratados aqui. A branch local `feat/bem-estar-tv` (não enviada) é uma implementação anterior e fica intocada, à espera de decisão.

## 1. Pré-voo do candidato (verificado em 01/12/2026)

| Item                              | Resultado                                                                                                                                                                                                                                                                                                                                                |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Candidato (topo da pilha enviada) | `docs/cadeia-de-evidencia-aprendizagem` @ `628ab49`; esta correção de pouso está em `fix/pouso-login-por-papel` @ `a770874` (local, não enviada), sobre o mesmo `628ab49`                                                                                                                                                                                |
| Pilha de PRs aberta               | #84 (base `main`) → #85 → #86 (rascunhos). As 6 branches novas **não têm PR**                                                                                                                                                                                                                                                                            |
| `20261128120000`                  | **Ausente na `main`**. Presente no #86 **sem** o `COALESCE`; presente **com** o `COALESCE` (accept e provision) em `fix/accept-invite-identidade-local` e nas que a contêm. Diff de migrations do candidato contra a `main`: 1 arquivo, 452 linhas (só essa migration)                                                                                   |
| CI remoto                         | **#84** (`968c63c`, 28/11): job `gate` **falhou** (2 testes em `src/lib/evolucao`: "esperava rejeição, resolveu"). **#85 e #86: nenhum check rodou.** Branches novas: nenhum check (sem PR)                                                                                                                                                              |
| Reprodução da falha do #84        | Não reproduz: gate completo em contêiner Linux (bun 1.3.14, variáveis inertes de CI, `--frozen-lockfile`, `build:ci` antes) em `968c63c` (4799 testes, 0 falhas) e no candidato `628ab49` (4972, 0 falhas). O mesmo job registrou timeout ao baixar `setup-bun`, o que sugere instabilidade do runner. **Não confirmado**: precisa de novo run no GitHub |
| Gate local                        | `bun run gate` no `a770874`: 4981 testes, 0 falhas, paridade ok, `tsc` limpo, sem segredos                                                                                                                                                                                                                                                               |
| Provas locais (pilha descartável) | `bun run e2e:integ:full`: onboarding 18, mo2 54, q1-review 16, invite-revoke 12, ondas-authz 13, navegador 46 = 159 PASS, saída 0                                                                                                                                                                                                                        |

## 2. Cobertura do roteiro (quem provou o quê)

Legenda: **N** observado em navegador local · **T** coberto por teste/servidor local · **P** pendente de ambiente · **L** lacuna de produto.

### Onda 1 · Ativação e papéis

| Passo                                                              | Estado                 | Evidência                                                                                                                                                                      |
| ------------------------------------------------------------------ | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Operador IFT → organização limpa → convite do primeiro RH → aceite | T                      | `onboarding-journey.ts` (18; dois organizações). A tela `/plataforma` não foi percorrida em navegador nesta pilha                                                              |
| Painel correto depois do login, por papel                          | **N** (corrigido hoje) | Achado de 30/11: liderança, SST real, CHRO, C-Level e holding pousavam em `/colaborador`. `fix(acesso)` `a770874`; jornada confere o pouso de colaborador, liderança, RH e SST |
| RH convida liderança, SST e colaboradores; aceite                  | T + N parcial          | `invite-revoke-journey.ts` (12), `mo2-journey.ts`; aceite público no navegador em 29/11 (matriz §1, 0.2)                                                                       |
| Menu e acesso direto por papel                                     | N                      | Matriz §7–§8 (30/11): menus por papel, recusas por rota, aviso de fronteira; jornada de navegador cobre síntese e `/lider`                                                     |
| Isolamento entre duas organizações                                 | T + N parcial          | Jornadas com Alfa e Beta; Beta sem leitura da Alfa                                                                                                                             |

### Onda 2 · Q1 e Q2 até a devolutiva

| Passo                                                                | Estado        | Evidência                                                                                                                                                                                                                                                                                                                                                                |
| -------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Q1: RH prepara, SST revisa, COPSOQ pendente                          | T + N parcial | `q1-review-journey.ts` (16); COPSOQ pendente visto em navegador em 29/11                                                                                                                                                                                                                                                                                                 |
| Q2: link FIB-T, respostas, publicação, proteção abaixo do mínimo     | T + N parcial | `mo2-journey.ts` (54): Alfa publicada, Beta protegida (4 respostas); navegador em 29/11                                                                                                                                                                                                                                                                                  |
| Agir: prioridade, teste, responsável, prazo, sinal, evidência        | **N**         | Liderança registra evidência em `/ivo-integral/acoes` e a vê na síntese (jornada de navegador)                                                                                                                                                                                                                                                                           |
| Evoluir: devolutiva para a equipe e recepção na conta do colaborador | N parcial     | **Já existe** a devolutiva coletiva C2 ("O que a organização está fazendo", `MemberPlanFeedback`, em `/diario` e `/ivo-integral/q2`): projeção fechada para todo membro (decisão D3 do operador). O colaborador a recebe (jornada de navegador, passo D1). **Faltam** "o que foi observado", "o que ainda precisa ser avaliado" e a publicação explícita pelo RH. Ver §3 |

### Onda 3 · Contrato de contexto com a Academia

Estado: **não implementado**. Proposta mínima em §4. O piloto Ciência em prática (branch `feat/academia-ciencia-em-pratica`) já tem a entrada pela Academia e o cartão na visão do colaborador; depende da ordem dos PRs.

### Onda 4 · Visão geral e manual

| Item                                                          | Estado                                                                                                                 |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Próxima tarefa por papel                                      | Liderança: feito (próximo passo antes do texto). Colaborador: cartão Meu aprendizado (no piloto). RH e SST: a conferir |
| Mapa Mensurar · Educar · Transformar · Evoluir na visão geral | **Não feito.** `/painel` usa Medir · Agir · Provar · Certificar                                                        |
| Manual do IFT (procedimentos, cliques, prova, recuperação)    | **Não escrito**                                                                                                        |

## 3. Devolutiva para a equipe: o que já existe e o que falta

**Correção de 01/12/2026.** A primeira versão deste documento dizia que o colaborador não tinha nenhuma tela de devolutiva. Isso estava incompleto: a **devolutiva coletiva C2** já existe e já chega ao colaborador.

**O que existe (provado em navegador na pilha local).** "O que a organização está fazendo": projeção FECHADA montada no servidor (`member-plan-feedback.server.ts`), para **todo membro** (decisões D1 a D4 do operador, `Q2_C2_COLLABORATOR_FEEDBACK_PROPOSAL`). Mostra, por ação, o recorte, o fator, o estado, só o mês do prazo e se há registro de execução; o título só aparece para ações escritas sob o aviso ao RH. Não sai responsável, descrição, indicador, evidência nem linha do tempo. Aparece em `/diario` e em `/ivo-integral/q2`. A jornada de navegador confere a recepção na conta de um colaborador (D1).

**O que o pedido do IFT acrescenta e hoje não existe:**

1. **Publicação explícita pelo RH** ("Publique a devolutiva"): hoje a visibilidade é automática quando o plano está ativo, sem ato de publicação nem trilha de quem publicou e quando.
2. **"O que foi observado"** e **"o que ainda precisa ser avaliado"**: a síntese do Q5 já separa essas fases (`/ivo-integral/sintese`, só para RH e liderança), mas o colaborador não as recebe.

**Decisão em aberto (reconfirmar).** A decisão "A: RH publica" foi tomada com base na minha afirmação incompleta. Com o que existe, as opções são:

| Opção                   | O que é                                                                                                                                                                                                          | Exige                                               |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| A                       | RH **publica** um registro (autor, data, conteúdo derivado das fases do Q5 e, se quiser, uma mensagem curta); o colaborador lê o publicado. Convive com a C2 ou a substitui                                      | Migration nova e autorização de SQL (escrita local) |
| B'                      | **Estender a C2**: acrescentar à projeção fechada duas seções, "Mudança observada" e "Ainda não avaliado" (as mesmas frases do contrato do Q5, sem número fora do k ≥ 5). Mantém a visibilidade automática da D3 | Só código; sem migration                            |
| C                       | Manter a C2 como está e provar só a recepção (já provada)                                                                                                                                                        | Nada; não entrega as duas seções                    |
| Nenhum SQL foi escrito. |

## 4. Contrato mínimo com a Academia (proposta; Onda 3)

Direção 1, empresarial → Academia (contexto autorizado, derivado **no servidor** da sessão, nunca do payload):
`{ etapa: "Q1"|"Q2"|"Q5", referenciaDaLeitura: id estável, fatorOuDimensaoPublicavel: string | null, açãoPermitidaAoPapel: "explorar"|"propor"|"registrar", origem: "leitura_publicada"|"plano_ativo"|"nenhuma" }`. Leitura ausente, protegida ou sem publicação ⇒ `origem = "nenhuma"` e a Academia oferece só exploração educativa geral.
Direção 2, Academia → plano: uma **minuta** que a pessoa escolheu encaminhar (`{ estudoId, título, textoDaMinuta }`). Quando houver permissão, o RH ou a liderança revisa e a vincula ao plano existente. Conclusão de aula, FT, respostas de quiz e reflexão privada **não** entram na evidência do plano (camada L0 da cadeia de evidência).
Reuso: Estúdio de Co-design e o fluxo de ações já existentes.

## 5. Critério de entrega (estado)

| Critério                              | Estado                                                                                                                                               |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Operador provisiona a organização     | T                                                                                                                                                    |
| Perfis chegam aos painéis corretos    | N (4 papéis)                                                                                                                                         |
| Isolamento entre organizações         | T + N parcial                                                                                                                                        |
| RH e SST concluem a preparação do Q1  | T (COPSOQ pendente)                                                                                                                                  |
| Colaborador recebe a devolutiva do Q2 | N parcial: recebe a devolutiva coletiva C2 (o que está sendo feito); faltam as seções "observado" e "ainda não avaliado" e a publicação pelo RH (§3) |
| "IFT já pode testar"                  | **NÃO**: exige ambiente e versão homologados (D-04) e a devolutiva                                                                                   |

## 6. Pendências por tipo

- **Decisão sua:** devolutiva A × B' × C (§3, a reconfirmar); ambiente de homologação (D-04, runbook); ordem #84 → #85 → #86; destino da `feat/bem-estar-tv` local diante do Codex.
- **Autorização específica:** migration nova (se A), aplicar a `20261128120000` fora da pilha local, merge, publicação, homologação com contas reais.
- **GitHub:** abrir os PRs da pilha; novo run do check do #84 e primeiro run dos demais.
- **Construção (eu, sem autorização adicional):** contrato da Academia (§4), mapa Mensurar · Educar · Transformar · Evoluir e manual do IFT.

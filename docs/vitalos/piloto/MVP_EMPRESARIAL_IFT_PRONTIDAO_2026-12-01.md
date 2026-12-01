# MVP Empresarial do IFT · pré-voo, cobertura do roteiro e decisão de prontidão (01/12/2026)

**Decisão objetiva hoje: o IFT AINDA NÃO pode testar.** Nenhum ambiente nem versão foi homologado, o CI remoto não confirmou o candidato e há uma lacuna de produto na devolutiva para a equipe. Este documento é a base de trabalho das quatro ondas; o que está "feito" está marcado, o resto é lacuna ou decisão.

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

| Passo                                                                    | Estado        | Evidência                                                                                      |
| ------------------------------------------------------------------------ | ------------- | ---------------------------------------------------------------------------------------------- |
| Q1: RH prepara, SST revisa, COPSOQ pendente                              | T + N parcial | `q1-review-journey.ts` (16); COPSOQ pendente visto em navegador em 29/11                       |
| Q2: link FIB-T, respostas, publicação, proteção abaixo do mínimo         | T + N parcial | `mo2-journey.ts` (54): Alfa publicada, Beta protegida (4 respostas); navegador em 29/11        |
| Agir: prioridade, teste, responsável, prazo, sinal, evidência            | **N**         | Liderança registra evidência em `/ivo-integral/acoes` e a vê na síntese (jornada de navegador) |
| Evoluir: devolutiva **para a equipe** e recepção na conta do colaborador | **L**         | Ver §3                                                                                         |

### Onda 3 · Contrato de contexto com a Academia

Estado: **não implementado**. Proposta mínima em §4. O piloto Ciência em prática (branch `feat/academia-ciencia-em-pratica`) já tem a entrada pela Academia e o cartão na visão do colaborador; depende da ordem dos PRs.

### Onda 4 · Visão geral e manual

| Item                                                          | Estado                                                                                                                 |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Próxima tarefa por papel                                      | Liderança: feito (próximo passo antes do texto). Colaborador: cartão Meu aprendizado (no piloto). RH e SST: a conferir |
| Mapa Mensurar · Educar · Transformar · Evoluir na visão geral | **Não feito.** `/painel` usa Medir · Agir · Provar · Certificar                                                        |
| Manual do IFT (procedimentos, cliques, prova, recuperação)    | **Não escrito**                                                                                                        |

## 3. Lacuna de produto: devolutiva para a equipe (Evoluir)

**O que existe.** `/devolutiva` mostra, para conta real, conteúdo rotulado "Q3 PERMA+V · demonstração" (IVO 618). A "cerimônia" real (RH abre, registra presença e votos) depende da capability `DEVOLUTIVA` e não é o mesmo que uma devolutiva recebida pelo colaborador. `/ivo-integral/sintese` (execução, decisão, aprendizagem, mudança observada, efeito avaliado) **recusa o colaborador**.
**O que falta.** Uma visão para o colaborador que mostre, em linguagem de equipe: o que a leitura publicada indicou (só recorte com k ≥ 5), o que foi feito (ações e evidências de execução, sem texto livre de terceiros), o que foi observado e o que ainda precisa ser avaliado. Nada individual.
**Decisão que bloqueia.** Quem decide que a equipe vê isso? Sem um estado de "devolutiva publicada pela organização", o padrão seria compartilhar por omissão, o que é decisão de privacidade, não de código. Opções:

| Opção                                                                    | O que é                                                                                                     | Exige                                                            | Veredito                                                                                          |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| A                                                                        | RH **publica** a devolutiva (registro com data, autor e conteúdo derivado); o colaborador lê só o publicado | Migration nova (tabela de publicação + RLS) e autorização de SQL | **Recomendada**: o RH controla e há trilha                                                        |
| B                                                                        | Derivar do plano ativo e da leitura publicada, sem registro novo                                            | Só servidor e tela; sem migration                                | Compartilha por omissão; só serve se a organização aceitar que ativar o plano equivale a publicar |
| C                                                                        | Adiar e provar a recepção só na simulação                                                                   | Nada                                                             | Não atende o critério de entrega ("o colaborador recebe a devolutiva do Q2")                      |
| Nenhum SQL foi escrito. Preciso da sua decisão A × B antes de construir. |

## 4. Contrato mínimo com a Academia (proposta; Onda 3)

Direção 1, empresarial → Academia (contexto autorizado, derivado **no servidor** da sessão, nunca do payload):
`{ etapa: "Q1"|"Q2"|"Q5", referenciaDaLeitura: id estável, fatorOuDimensaoPublicavel: string | null, açãoPermitidaAoPapel: "explorar"|"propor"|"registrar", origem: "leitura_publicada"|"plano_ativo"|"nenhuma" }`. Leitura ausente, protegida ou sem publicação ⇒ `origem = "nenhuma"` e a Academia oferece só exploração educativa geral.
Direção 2, Academia → plano: uma **minuta** que a pessoa escolheu encaminhar (`{ estudoId, título, textoDaMinuta }`). Quando houver permissão, o RH ou a liderança revisa e a vincula ao plano existente. Conclusão de aula, FT, respostas de quiz e reflexão privada **não** entram na evidência do plano (camada L0 da cadeia de evidência).
Reuso: Estúdio de Co-design e o fluxo de ações já existentes.

## 5. Critério de entrega (estado)

| Critério                              | Estado                                                             |
| ------------------------------------- | ------------------------------------------------------------------ |
| Operador provisiona a organização     | T                                                                  |
| Perfis chegam aos painéis corretos    | N (4 papéis)                                                       |
| Isolamento entre organizações         | T + N parcial                                                      |
| RH e SST concluem a preparação do Q1  | T (COPSOQ pendente)                                                |
| Colaborador recebe a devolutiva do Q2 | **L** (§3)                                                         |
| "IFT já pode testar"                  | **NÃO**: exige ambiente e versão homologados (D-04) e a devolutiva |

## 6. Pendências por tipo

- **Decisão sua:** devolutiva A × B (§3); ambiente de homologação (D-04, runbook); ordem #84 → #85 → #86; destino da `feat/bem-estar-tv` local diante do Codex.
- **Autorização específica:** migration nova (se A), aplicar a `20261128120000` fora da pilha local, merge, publicação, homologação com contas reais.
- **GitHub:** abrir os PRs da pilha; novo run do check do #84 e primeiro run dos demais.
- **Construção (eu, sem autorização adicional):** contrato da Academia (§4), mapa Mensurar · Educar · Transformar · Evoluir e manual do IFT.

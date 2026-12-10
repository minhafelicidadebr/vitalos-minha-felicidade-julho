# Candidato integrado do eixo empresarial (02/12/2026)

**Estado: candidato local, não publicado. MVP não pronto para homologação.** Branch `integ/empresarial-candidato-2026-12-02`, só nesta máquina. Nada foi enviado, mesclado, publicado, aplicado em banco remoto nem executado em homologação.

Três estados de prova usados aqui: **local** (esta máquina, pilha descartável, dados sintéticos), **CI** (GitHub, no código que ele avaliou) e **homologação** (nada).

## 1. Composição

| Parte | Referência | Observação |
| --- | --- | --- |
| `main` | `78ed5d5dfaa5e4f7048942de7cf3d2b8a03cfb65` | Base comum; sem commits novos desde a montagem da pilha |
| Topo da pilha (#84 → #85 → #86 → A … Z) | `6eef2121d29e9b150d6689d3cf2804fb1f53eaf3` | Cadeia linear que contém as cabeças de #84 (`968c63c`), #85 (`6e9c8aa`) e #86 (`6fce2ac`) |
| #87, correção do teste de login | `ff8e77977a096b48237815f83b05360f9668df78` | Um arquivo de teste; o PR segue em rascunho |
| Branch I, contrato da Academia | `dc74e36` | **Não está no topo da pilha** (I e J são irmãs sobre H). Sem este merge o candidato não teria o contrato |
| Acréscimos desta rodada | `2ce04c2`, `00612f6`, `3a155ae` | Validação da proposta da Academia; jornada de isolamento e correções do roteiro; correção do teste e do controle C6 |

**SHA de código do candidato: `3a155aeaf8a5e687a4e4757a319a77f8b52e9db6` (curto `3a155ae`).** O commit que traz este documento vem depois e muda só documentação; as provas abaixo não foram repetidas sobre ele.

Fora do candidato: os 9 commits de `codex/academia-hero-ux` (`69935f0`) que não estão no topo da pilha (parte deles tem conteúdo equivalente a commits da pilha, e três não têm equivalente exato: `be911a4`, dos cartões de revisão, e `7ac46bd` e `69935f0`, da Bem-Estar TV) e o trabalho sem commit nesse checkout; `origin/claude/bem-estar-tv-motor` (`8aab193`) e `origin/claude/cool-planck-x67rmk` (`1bee4c9`), que partem da `main` e são conteúdo da Bem-Estar TV; os rascunhos antigos #65, #74, #81 e #82.

## 2. Regra de CI: que base dispara o `gate`

Lido do `gate.yml` de cada ramo. Em `pull_request`, o GitHub usa o workflow do merge de teste (base + cabeça).

| PR | Dispara? | Observado no GitHub |
| --- | --- | --- |
| #84 (`main` ← ativação Q1) | Sim (`branches: [main]`) | #271 **falhou**; causa não confirmada |
| #85, #86, A | **Não**: base diferente de `main` e o filtro ainda existe | Nenhuma execução em #85 e #86 |
| B em diante | Sim: `bf997a2` removeu o filtro de `pull_request` | **Esperado, nunca observado** |
| #87 (`main` ← teste de login) | Sim | #272 **success** em `ff8e779` (código: merge `5c0495d`, mesma árvore) |
| `push` | Só na `main` | `main` `78ed5d5` verde (#270) |

- Um check verde no PR X avalia a cabeça de X sobre a base: é evidência **cumulativa** de tudo até X, não prova que os estados anteriores (#85 sozinho, #86 sozinho) passam.
- Mudar a base de um PR **não** dispara por si: os tipos padrão são abertura, novo commit e reabertura.
- O candidato (`integ/…`) não tem nenhuma evidência de CI.

## 3. Migration `20261128120000`: efeito por ramo

| Ramo | Conteúdo do arquivo | Efeito se chegar à `main` sozinho |
| --- | --- | --- |
| #84, #85 | Não existe | Nenhum |
| #86 | Colunas `revoked_*`, `revoke_member_invite`, `reissue_member_invite`, `reserve_member_invite` e `accept_member_invite` ignorando revogados | A sincronização do Lovable aplicaria **esta** versão. O código depende dela para cancelar e reenviar (e tolera a ausência) |
| D | **Edita o mesmo arquivo**: `accept_member_invite` e `provision_organization_from_invite` falham fechados sem claims JWT; manifesto regravado | Ver abaixo |
| Candidato | Versão final (a de D) | Aplica a versão final, **se for a primeira aplicação** |

**Dependência que muda a ordem de fusão (D-08).** Se o #86 entrar na `main` antes de D, a migration é registrada como aplicada pela versão do nome. A edição que D faz no mesmo arquivo **não seria reaplicada**: o repositório e o manifesto diriam que a correção existe, e o banco não a teria. (É o comportamento padrão do histórico de migrations do Supabase; o mecanismo de sincronização do Lovable não foi verificado.) Não há regressão em relação a hoje, porque a lacuna já existe nas funções vigentes e o `EXECUTE` é só de `service_role`; o que se perderia é a correção.

Saídas, para decisão:

1. **Recomendada:** não fundir o #86 isolado; fundir um candidato único que já contenha D (o arquivo chega pronto).
2. Se a fusão tiver de ser por etapas: antes, transformar a alteração de D em uma **migration nova**, posterior. Exige autorização para escrever a migration.

## 4. Percursos e o que cada um prova

Tudo **local**: `build:ci`, gate e varredura de segredos com o ambiente inerte da CI; orquestrador `bun run e2e:integ:full` em pilha descartável com dados sintéticos. **Não é CI remota nem homologação.**

### 4.1 Resultados por SHA (não se somam)

| SHA | `build:ci` | gate | varredura | orquestrador |
| --- | --- | --- | --- | --- |
| `05f65f1` (pilha + #87) | ok | 5005 pass, 0 fail | ok | **não executado** |
| `00612f6` (+ contrato I, validação, isolamento) | ok | **falhou: 5027 pass, 2 fail** | ok | **falhou**: isolamento 35 PASS, 1 FAIL (C6); demais jornadas sem falha |
| `3a155ae` (correções) | ok | 5029 pass, 0 fail | ok | **todas as etapas passaram**, 255 verificações |

Falhas de `00612f6`, com a primeira saída preservada (`gate-00612f6.log`, `e2e-00612f6/isolation.log`):

- **Gate, 2 testes:** roteiro de teste. O teste novo não injetava identidade e fronteira e herdava `mock.module` de outro arquivo (reproduzido com `lead-capture.server.test.ts`).
- **C6:** roteiro da jornada. Tentava emitir link num setor que já tinha um ativo; o servidor recusou corretamente. Passou a usar um setor próprio.

Nenhuma das duas era defeito do produto.

### 4.2 Percursos em `3a155ae`

| Jornada | Verificações | Cobre |
| --- | --- | --- |
| `onboarding`, `first-rh` | 18, 9 | Operador ativa; primeiro RH aceita; recusas a conta errada |
| `q1-review` | 16 | RH prepara, SST revisa; papéis |
| `invite-revoke`, `ondas-authz` | 12, 13 | Convites; autoridade sobre ondas |
| `mo2`, `respondent` | 54, 14 | Coleta, publicação, proteção abaixo do limiar; link inválido, revogado e expirado |
| `isolation` | 36 | Empresa recém-ativada × Alfa no servidor, controles positivos e proposta da Academia |
| `browser` | 64 | Pouso por papel, Agir, síntese, devolutiva, Academia |
| `removal` | 19 | Remoção ordenada e aposentadoria |

"Navegador" é Edge sem janela, conduzido por script. Ninguém conferiu as telas visualmente nesta rodada.

### 4.3 Contrato da Academia (branch I)

**Presente** no candidato (`academia-context.ts`, `academia-handoff.ts`, `academia-context.functions.ts`, `academia-context.server.ts`). **Não há consumidor funcional:** nenhuma tela nem script chama `loadAcademiaContextFn` (só testes de unidade); `validateAcademiaProposalFn` é chamada apenas pela jornada `isolation`; `signalFromContext` não tem chamador e a tabela de vínculos está vazia. A composição com o pacote educacional do Codex é **etapa própria**.

### 4.4 Migration em `3a155ae`

`20261128120000` é a versão de D (mesmo blob), com as duas recusas sem claims; `sha256 499161d58751ff87ab4a9c895f6a7f4d69a6e1ddbb9333e7d2bc23394893a121` e 20186 bytes batem com o manifesto; é a única migration além da `main`; `bun run parity` ok. Antes de integrar: pacote de decisão §11.

## 5. Dependências para integrar e decisões abertas

- D-04 a D-08 pendentes (`PACOTE_DE_DECISAO_HOMOLOGACAO_2026-12-01.md`); D-07: o operador continua pousando em `/onboarding`.
- #84: causa do vermelho não confirmada. Falta nova execução do job ou o log completo.
- Academia: pacote do Codex sem commit; ver `../academia/PONTO_DE_COMPOSICAO.md`.
- COPSOQ: a aplicação continua indisponível (licenciamento; *em 10/12/2026 a licença deixou de bloquear — `../decisions/DECISAO_INSTRUMENTOS_USO_LIVRE_2026-12-10.md`; seguem correspondência da versão e gates operacionais*). O Q1 vai até a preparação e a revisão técnica.
- `AppShell`, `routeTree.gen.ts`, `academia.tsx` e dashboards são tocados pelos dois eixos: revisar em conjunto (inclusive com o Lovable).

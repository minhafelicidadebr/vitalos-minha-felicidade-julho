# Auditoria da demonstração empresarial · 15/12/2026

**Candidata:** a branch `claude/mvp-demo-2026-12-15`. O PR em rascunho é aberto contra a `main`.

**Rollback:** `codex/vitalos-experiencias-lovable`, commit `4aeb901`.

## Caminho do CTA

1. A página inicial `/` tem o botão **Explorar demonstração**, no rodapé e em `LandingCtaSection`.
2. O botão abre o diálogo de senha, que chama `/api/apresentacao?scope=demo`. A rota é `src/lib/demo/demo-access.server.ts`: verificador scrypt e cookie `vitalos_demo` com validade de 8 h.
3. Com a senha certa, abre o `/painel`. O banner "Modo demonstração" aparece e o seletor de perfil vem com Colaborador e o pack Empresa.

O caminho é idêntico na `main`, em `4aeb901` e na candidata.

## O que foi feito na candidata

- Juntei a linha mais recente (`codex/evidencias-transversais`) com a `main`. As skills ECC ficaram na versão canônica da main.
- Retirei as duas migrations e o código que dependia delas: cancelar e reenviar convite, e criação atômica de onda. A pasta `supabase/` ficou idêntica à da main (74 migrations).
- Trouxe o Game da Felicidade e a CriativaMENTE de `4aeb901` numa prévia isolada em `/previa/experiencias`. O desafio e a oferta de famílias ficaram de fora.
- Trouxe as duas versões mais novas da proposta institucional (`b17600a` e `9168084`).
- Usei uma única empresa fictícia, **TechCorp Ltda**, nos dashboards, na Central de demonstração, na demo Q2, na demo Q3 e no plano de ação. "Horizonte Verde" ficou nos packs Escola e Condomínio, que são outros setores.

## Verificação

| Verificação | Resultado |
| --- | --- |
| `bun test src` | 5039 passam, 0 falham |
| `bunx tsc --noEmit` | 0 erros |
| `bun run build` | verde |
| `bun run parity` | OK; o manifesto é igual ao da main |
| `bun run secret-scan` | nenhuma credencial nem identificador real |
| Rotas: `/painel`, `/central`, `/colaborador`, `/lider`, `/rh`, `/clevel`, `/academia`, `/academia/ciencia`, `/ivo`, `/ivo-integral`, `/temporada`, `/previa/experiencias`, `/apresentacao/empresas`, `/proposta`, `/metodologia`, `/programa`, `/guia-empresarial`, `/sst`, `/panorama`, `/q3-demo` | todas respondem 200 |
| Do CTA até o `/painel` | conferido no navegador em 1366×768 e em 1920×1080 |

Ambiente da verificação: servidor local inerte (`scripts/demo-local.ts`), porta 8094.
- O Supabase aponta para `https://ci.invalid` e a execução usa `--no-env-file`.
- A senha de teste foi gerada só para o ensaio.

As capturas estão em `capturas/`. Algumas aparecem escurecidas porque foram tiradas com a aba em segundo plano, no meio da animação de entrada. O conteúdo foi conferido também pelo texto da página.

## Segurança

- Só há dados sintéticos. Os e-mails no diff são `*.test` e `*.invalid`, de testes de integração locais.
- O RBAC não foi enfraquecido. As vozes de demonstração da Central continuam entregues só pelo servidor.
- Nenhum convite real, nenhuma comunicação e nenhuma migration.
- A `.env` da checkout principal aponta para produção, e a demo local **não** a usa.

## Riscos para a reunião

1. **A Central de Implementação pede conta institucional** e não abre só com a senha da demo. Não inclua a Central no roteiro. Isso vale para todas as versões.
2. **O primeiro clique no CTA antes de a página carregar não abre o diálogo.** Espere a página terminar de carregar.
3. **A candidata ainda não foi publicada.** Se não for aprovada a tempo, a reunião usa `4aeb901`. Essa versão já tem o Game e a CriativaMENTE dentro da Academia, mas não tem a linha mais recente (Ciência em prática, Q5, FlorêncIA tutoria) nem a empresa fictícia única.
4. **A publicação pelo Lovable de uma branch com migration aplicaria a migration.** A candidata não tem nenhuma, mas o PR #91 (AFT) tem e não deve ir junto.
5. **Diff grande:** 494 arquivos, +44 mil linhas. Todo esse código já está testado, mas é bastante para revisar.

## Respostas às 10 perguntas

1. **Qual versão abre hoje pelo CTA?** A da branch `codex/vitalos-experiencias-lovable`, commit `4aeb901` (08/12), que é a sincronizada no Lovable. O CTA pede a senha e leva ao `/painel`.
2. **Quais melhorias desenvolvidas ainda estão ausentes?** Na versão publicada faltam 180 commits da linha mais recente: Ciência em prática, Q5, Central atualizada, tutoria e biblioteca da FlorêncIA, proteções do IVO, devolutiva C2, visão real do líder e a proposta institucional refinada. Ficaram fora de qualquer versão para a reunião: convites (cancelar e reenviar), criação atômica de onda, AFT, Q1 NR-1 ondas 1 e 2, Bem-Estar TV, Rede IFT e os benefícios para famílias.
3. **Quais apresentações mais recentes foram encontradas?** A apresentação empresarial está igual em todas as linhas (`968d6d6`). A proposta tem duas versões mais novas, `b17600a` (IVO, NR-1 e Brasília) e `9168084` (identidade institucional), já trazidas para a candidata. Os logos de terceiros (`f4c3d13`) ficaram fora por questão de marca. Não há vídeos no repositório.
4. **Quais funcionalidades foram incorporadas?** Toda a linha mais recente sem migration (Grupo A), mais a prévia do Game e da CriativaMENTE, as duas versões da proposta e a empresa fictícia única.
5. **Quais funcionalidades permanecem simuladas?** Todos os dados da demonstração: dashboards, IVO, Pulse, Q2 e Q3, Game, CriativaMENTE, Academia (salva só no navegador) e FlorêncIA (aterrada em conteúdo fixo, sem modelo externo). Nada é gravado no banco.
6. **Quais riscos podem comprometer a reunião?** Os cinco riscos listados acima. Os principais são a Central exigir conta institucional e a candidata ainda não estar publicada.
7. **Qual PR recomendo aprovar?** O PR em rascunho de `claude/mvp-demo-2026-12-15`. O ideal é publicá-lo pelo Lovable **sem merge na main**: basta apontar a sincronização para essa branch e manter `4aeb901` como rollback.
8. **Existe migration ou efeito indireto?** Não. A pasta `supabase/` é idêntica à da `main`. Não há mudança de secrets, de configuração nem de banco. O único efeito é trocar o código servido.
9. **Qual endereço está disponível para revisão?** A branch `claude/mvp-demo-2026-12-15` no GitHub, com o PR em rascunho. Ainda não há endereço publicado: o preview do Lovable continua servindo `4aeb901` até a fundadora trocar a branch.
10. **A candidata está apta para uma apresentação empresarial?** Sim, tecnicamente: testes, tipos e build verdes, sem migration, só dados fictícios. A apresentação ainda depende da publicação autorizada pela fundadora e de seguir o roteiro sem a Central.

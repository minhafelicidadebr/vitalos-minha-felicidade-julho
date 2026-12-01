## O que muda e por quê

<!-- Uma frase para o quê, outra para o motivo. Link para a decisão ou o prompt de origem, se houver. -->

## Pilha de PRs

- Base desta PR: `____` (se não for `main`, diga qual PR vem antes)
- Ordem de merge combinada: `____`

## Evidência (só o que foi de fato executado)

| Verificação                                                               | Resultado | SHA |
| ------------------------------------------------------------------------- | --------- | --- |
| `bun run gate` (testes, paridade de schema, `tsc`, varredura de segredos) |           |     |
| Jornada de navegador (`bun run e2e:integ`), se tocou tela                 |           |     |
| CI do GitHub                                                              |           |     |

**Comprovado em navegador:** …
**Coberto só por teste:** …
**Depende de homologação:** …

## Checklist

- [ ] Texto da interface em português
- [ ] Quatro estados da tela: vazio, carregando, erro e celular; foco, teclado e contraste conferidos
- [ ] Papel e organização vêm da sessão, nunca do corpo da requisição; dados institucionais só depois do contexto resolvido
- [ ] k-anonimato (k ≥ 5) e respostas individuais fora do cliente, quando aplicável
- [ ] Conteúdo científico: fonte conferida (resumo ou texto), limite escrito, hipótese rotulada; sem efeito afirmado sem fonte
- [ ] Direitos de conteúdo de terceiros (capa, player, transcrição, uso em IA) registrados por ativo
- [ ] Sem alegar conformidade automática (NR-1) nem ranking de pessoas

## Limites desta PR (marque o que se aplica e explique)

- [ ] **Não** contém migration nem SQL
- [ ] Contém migration/SQL: arquivo `____`; **não aplicar na `main` sem autorização** (a sincronização do Lovable aplica migrations)
- [ ] **Não** altera secrets, variáveis de ambiente nem acesso a banco
- [ ] **Não** toca produção

## Reversão

<!-- Como desfazer: revert do commit, flag, ou "não aplicável" com motivo. -->

## Pendências e decisões humanas

<!-- O que depende de autorização, homologação ou revisão específica (por exemplo: Lovable no AppShell). -->

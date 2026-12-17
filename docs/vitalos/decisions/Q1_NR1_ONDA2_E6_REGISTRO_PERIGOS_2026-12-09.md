# Q1 · NR-1 · Onda 2 · E6 Registro revisável de perigos fora do catálogo · 09/12/2026

## 1. Item, pergunta, evidência de sucesso

- **Item:** NR-1 1.5.4.3 (identificação de perigos). A listagem do guia do MTE é exemplificativa (P-E4-5).
- **Pergunta:** "Como a organização registra um perigo psicossocial próprio, que não está na lista do guia, sem expor quem relatou?"
- **Sucesso:** RH, liderança e SST designado propõem; escuta coletiva entra só pelo SST designado e sem autor; só o SST designado revisa, valida ou recusa, sempre com justificativa; versões e histórico somente-acréscimo; gestão vê sem autor, descrição, evidência nem grupo protegido nomeado; cada recusa tem teste.

## 2. Três abordagens

| | Abordagem |
|---|---|
| A | Tabela mutável de perigos com coluna de estado (UPDATE) |
| B | **Eventos somente-acréscimo por organização e ciclo; motor puro reconstrói o estado e decide as regras; RPC só anexa com sequência esperada** |
| C | Perigos como controles extras dentro da preparação Q1 existente |

## 3. Notas ponderadas

| Critério (peso) | A | B | C |
|---|---|---|---|
| Defensabilidade ×3 | 2 | 5 | 3 |
| Rigor ×3 | 3 | 5 | 3 |
| Privacidade ×3 | 3 | 5 | 3 |
| Aprendizagem ×2 | 3 | 4 | 3 |
| Simplicidade ×2 | 5 | 3 | 3 |
| Custo ×1 | 5 | 3 | 4 |
| Reversibilidade ×1 | 2 | 5 | 2 |
| **Total** | 52 | **73** | 50 |

## 4. Poda

A eliminada (histórico apagável: perde a trilha do que o SST decidiu e por quê). C eliminada (mistura o registro de perigos com a preparação do RH, cujo dono e ciclo de revisão são outros). Escolhida B.

## 5. Desenho

- Motor puro: `src/engine/nr1/hazard-register-engine.ts`. Estados `proposto → em_revisao → validado | recusado`, `validado → arquivado`. Edição gera versão n+1 só antes da decisão, com versão-base (stale = recusa). Validar exige evidência registrada. Catálogo e grupos declarados entram por parâmetro (Engine ≠ Domínio).
- Recusas: `role_not_allowed`, `not_designated`, `origin_not_allowed`, `duplicate_catalog`, `duplicate_hazard`, `personal_data` (e-mail, CPF, telefone, matrícula), `invalid_content`, `unknown_group`, `unknown_hazard`, `invalid_transition`, `stale_version`, `evidence_required`, `rationale_required`.
- Banco (só pilha descartável): `supabase/migrations/20261209160000_q1_org_hazard_register.sql`. Tabela `institutional.q1_org_hazard_events` sem privilégio direto para ninguém, gatilho que bloqueia UPDATE/DELETE, RPC `q1_org_hazard_register` (SECURITY DEFINER, `search_path` fixo, EXECUTE só service_role) que trava a organização, exige Q1 habilitado e vínculo do ator, compara a sequência-base e devolve eventos **sem actor_id**. Conferência de privilégios no rodapé do arquivo.
- Servidor: `src/lib/nr1/hazard-register.server.ts` (o papel vem do contrato de acesso; o id do perigo novo é gerado no servidor) e `src/lib/api/hazard-register.functions.ts` (POST, esquema `.strict()`).
- Projeções: SST designado vê conteúdo, origem, evidência, papel de quem propôs e histórico com justificativas, sem id de pessoa. RH e liderança veem nome, consequência, estado, versão e grupos visíveis; grupo protegido vira o marcador "um grupo protegido". Trabalhador não recebe a seção.

## 6. Casos de borda → testes

`src/engine/nr1/hazard-register-engine.test.ts` (10), `src/lib/nr1/hazard-register.server.test.ts` (9), `src/components/nr1/Q1Onda2Panels.test.tsx` (5): quem propõe; escuta coletiva sem autor; catálogo normalizado (acento, caixa, espaços); dado pessoal; grupo não declarado; duplicado ativo; revisão só pelo SST designado; justificativa curta; validar sem evidência; edição com versão velha; troca de origem na edição; revogação no meio da revisão (estado preservado, novo SST continua); replay com buraco = corrompido (nunca "nenhum perigo"); outra empresa; outro ciclo; corrida entre leitura e escrita (stale); campos extras no esquema (id, autor, papel, organização).

## 7. Banca — objeção mais forte

- **Encarregado LGPD:** "Texto livre pode identificar pessoas mesmo sem e-mail ou CPF (um nome, um apelido)." Resposta: o filtro de padrões é a primeira barreira; a segunda é a revisão humana do SST designado, que pode recusar e pedir reescrita. Fica pendente (P-O2-3) decidir se nomes próprios devem ser bloqueados por lista.
- **SST:** "Se só existe um grupo protegido, o marcador o identifica por eliminação." Resposta: o marcador diz a que grupo o **perigo** se refere, não quantas pessoas responderam nem o que responderam. Registrado como P-O2-4.
- **Jurídico:** "Validar um perigo aqui não é o inventário do PGR." Resposta: a tela diz que só os validados poderão entrar no inventário; a ligação ao quadro é pendência (P-O2-2).

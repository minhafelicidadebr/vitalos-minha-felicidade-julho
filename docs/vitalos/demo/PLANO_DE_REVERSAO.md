# Plano de reversão · demonstração de 15/12/2026

## O que está publicado hoje

- O projeto Lovable "VitalOS - Minha Felicidade - 13.07.2026" está ligado à branch `codex/vitalos-experiencias-lovable`.
- O último commit sincronizado é **`4aeb901958f276e427b0f0f583e043e3c27ac452`**. O PR #88 continua aberto.
- Essa branch **não foi alterada** durante a preparação da demonstração.

## Situação da candidata

A candidata fica em `claude/mvp-demo-2026-12-15`.

- Ainda não foi publicada.
- Não tem migration: a pasta `supabase/` é idêntica à da `main`.
- Não altera banco, secrets nem a configuração do Lovable.

## Se a candidata for aprovada e publicada, como voltar

1. Em Lovable → Git, aponte a sincronização de volta para `codex/vitalos-experiencias-lovable`. Esse é o caminho preferido, porque não reescreve histórico.
2. Se a publicação tiver sido feita por merge numa branch, reverta o merge com `git revert -m 1 <sha-do-merge>` e envie com push normal. Nunca use force-push na `main`.
3. Confirme que a versão publicada voltou a mostrar o commit `4aeb901`. Depois teste o CTA "Explorar demonstração" e o `/painel`.

## O que não precisa de reversão

- Nenhuma migration foi aplicada.
- Nenhum convite real nem comunicação foi enviado.
- Nenhum dado real foi tocado.
- A senha local de teste ficou só na pasta ignorada `.demo.local/` e não vale em nenhum ambiente publicado.

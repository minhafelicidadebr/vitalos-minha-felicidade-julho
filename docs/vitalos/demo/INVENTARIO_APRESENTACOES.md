# Inventário das apresentações institucionais · 15/12/2026

| Material | Onde vive | Versão mais nova encontrada | Está na candidata? |
| --- | --- | --- | --- |
| Apresentação empresarial (`/apresentacao/empresas`) | `src/features/presentation/*` | `968d6d6` (25/11). Idêntica em main, `4aeb901` e na cadeia | Sim |
| Proposta institucional (`/proposta`, `/proposta/ecossistema`) | `src/features/proposal/*` | Refino IVO/NR-1/Brasília (`codex/proposta-isg-v4`, `b17600a`, PR #74) e identidade institucional (`codex/handoff-2026-12-11/codex-proposta-identidade-institucional`, `9168084`, de 11/12) | **Sim. Ambas foram trazidas agora** (`fa1f02d`, `f2c802f`). Os 58 testes da proposta e da apresentação passam. |
| Logos de terceiros na proposta (Heineken, Oxford, World Wellbeing Movement) | `codex/handoff-2026-12-11/feat-proposta-v3` | `f4c3d13` | **Não.** O uso de marca de terceiros precisa de autorização documentada (ver `PROCEDENCIA.md` daquela branch). |
| Guia empresarial (`/guia-empresarial`), Programa (`/programa`), Metodologia (`/metodologia`) | rotas do app | Linha mais recente | Sim |
| Vídeos | — | Não há vídeo versionado no repositório (nenhum `.mp4`, `.webm` ou `.pptx`). Os vídeos institucionais vivem fora do Git. | Fora do escopo do repositório |

## Data da apresentação

- Não há referência a 16/12 no código nem nos textos do app.
- A data de 15/12/2026 vale para a branch candidata (`claude/mvp-demo-2026-12-15`) e para estes documentos.

## Senhas

- A apresentação empresarial e a demonstração usam **senhas separadas**: verificadores `VITALOS_PRESENTATION_*` e `VITALOS_DEMO_VERIFIER`, configurados no ambiente publicado.
- No ensaio local só a senha da demonstração foi configurada, por isso a apresentação mostrou "Não conseguimos confirmar o acesso". É o comportamento esperado.

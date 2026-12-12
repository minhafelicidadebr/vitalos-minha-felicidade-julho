---
name: strategic-compact
description: Resuma uma etapa concluída e prepare a retomada da VitalOS sem recarregar o histórico inteiro.
---

# strategic-compact · VitalOS

1. Use ao encerrar uma decisão ou um conjunto de testes. Enquanto uma falha estiver sendo isolada, preserve a reprodução até documentá-la.
2. Confira branch, SHA e alterações locais com git status -sb e git rev-parse HEAD. Recupere apenas o trecho do diff relevante.
3. Prepare uma passagem com objetivo, decisões e motivo, contratos e caminhos, verificações com resultados, pendências e primeiro comando seguro de retomada. Separe alterações locais do que está no remoto.
4. Omita logs extensos, tokens de acesso e dados identificáveis. Guarde o resumo no relatório da tarefa ou, quando couber, em docs/vitalos. Ao retomar, compare SHA e estado atual antes de reutilizar conclusões.

Esta adaptação é manual. A compactação da conversa pertence ao cliente Codex. Nenhum hook lê a sessão.

Adaptação do ECC sob licença MIT. Consulte references/ECC.md apenas para detalhes do método. Exemplos de comandos de outros ambientes são ilustrativos.

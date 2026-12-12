---
name: code-tour
description: Crie ou revise um roteiro CodeTour em .tours para explicar a arquitetura da VitalOS por pontos reais do código.
---

# code-tour · VitalOS

1. Defina leitor, pergunta e percurso. Confirme arquivos e símbolos com git grep -n. Use a sequência interface, autorização, regra, destino e teste quando aplicável.
2. Gere um arquivo JSON .tour em .tours com title e steps. Cada passo tem file relativo à raiz, line iniciada em 1 e description em português. Explique o que se vê, por que importa e qual passo vem depois.
3. Para onboarding deixe ref ausente. Se usar revisão fixa confirme que todos os arquivos existem nela. Não inclua comandos executáveis ou dados de usuários.
4. Valide JSON, caminhos e linhas. Use .tours/central-mete.tour como exemplo. Preserve o código operacional ao produzir um roteiro.

Adaptação do ECC sob licença MIT. Consulte references/ECC.md apenas para detalhes do método. Exemplos de comandos de outros ambientes são ilustrativos.

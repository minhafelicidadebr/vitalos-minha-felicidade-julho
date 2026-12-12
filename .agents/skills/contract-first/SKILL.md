---
name: contract-first
description: Defina ou evolua o contrato verificável entre servidor, painel e testes antes de mudar uma operação.
---

# contract-first · VitalOS

1. Liste os consumidores e escreva um caso de aceitação antes da implementação. Localize o schema ou tipo canônico. Para Central e METE use NextOperation em src/lib/guide/next-operation.ts e GuideServerContext. Evite uma segunda definição.
2. Especifique campos obrigatórios, nulabilidade, versão, escopo, erros e compatibilidade. Na fronteira externa valide a entrada em runtime com o schema existente ou Zod. Derive tipos e fixtures do contrato.
3. Faça um teste falhar pelo motivo esperado, implemente a autorização no servidor e atualize os consumidores. Para alterações incompatíveis planeje migração e retirada do contrato anterior.
4. Confira em ambos os lados sucesso, ausência, proteção, revogação e falha técnica. Registre evidência do typecheck e dos testes com a mudança. Uma ação nula não deve ganhar destino por inferência da interface.

Adaptação do ECC sob licença MIT. Consulte references/ECC.md apenas para detalhes do método. Exemplos de comandos de outros ambientes são ilustrativos.

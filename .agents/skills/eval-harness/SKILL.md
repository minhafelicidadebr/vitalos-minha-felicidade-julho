---
name: eval-harness
description: Defina casos, critérios e repetições para avaliar a confiabilidade da FlorêncIA e das decisões da VitalOS.
---

# eval-harness · VitalOS

1. Defina antes da execução o cenário sintético, entrada permitida, comportamento esperado, resposta proibida e critério objetivo. Separe casos novos e regressões.
2. Prefira asserções determinísticas para permissão, destino e publicação. Use avaliação humana para empatia, clareza e transferência de aprendizagem. Um avaliador automático não substitui a validação científica.
3. Execute com Bun o teste pertinente. Para a próxima ação use bun test --isolate src/lib/central/operation.dom.test.tsx. Para a FlorêncIA, use apenas uma integração autorizada e casos sintéticos. Se não houver modelo disponível registre que a avaliação não foi executada.
4. Em respostas variáveis, reporte tentativas por caso. pass@3 mede ao menos um sucesso em três e pass^3 exige três acertos. Em privacidade e autorização qualquer violação reprova o caso. Registre versão, evidência e limitações. Não extrapole repetições determinísticas para qualidade da IA.

Adaptação do ECC sob licença MIT. Consulte references/ECC.md apenas para detalhes do método. Exemplos de comandos de outros ambientes são ilustrativos.

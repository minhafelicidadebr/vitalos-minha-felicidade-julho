# Biblioteca de competências da FlorêncIA · edição 1.0.0

**Uso interno para revisão pelo IFT.** [Catálogo estruturado](biblioteca.json) · [Manifesto de origem](../florencia-skills/registries/skill-registry.json) · [Retirada local](RETIRADA_LOCAL.md)

## O que a equipe consegue verificar

Cada uma das 15 fichas traz identidade, versão, maturidade técnica, segmentos, fases METE, caminho relativo a `docs/ai/florencia-skills` e SHA-256 do arquivo de origem. O campo contract contém propósito, entradas, saídas, exigências de evidência, privacidade, revisão humana, usos proibidos, testes de aceite e execução. O campo evaluation acrescenta um caso de transferência e um comportamento observável proposto para revisão. O estado pending_IFT cobre a edição inteira.

O campo responses relaciona as respostas determinísticas da demonstração Voz Segura para liderança empresarial. Uma lista vazia indica ausência de resposta vinculada neste recorte. REAL e PARCIAL descrevem a implementação registrada. Não medem eficácia pedagógica nem aprovação científica.

| Competência | Fase | Estudo no registro | Decisão a observar em caso novo |
|---|---|---|---|
| Facilitador conversacional | Transformar | TRU-006 | Acolhe o relato de erro sem procurar culpados? |
| Planejador de intervenções | Transformar | LDR-007 | Define ação verificável sem prometer efeito? |
| Monitor de evolução | Evoluir | LDR-007 | Distingue execução de mudança medida? |
| Rastreabilidade ESG | Evoluir | TRU-006 | Evita converter registro em certificação? |

O identificador EDMONDSON-1999 resolve para TRU-006 pelo mecanismo canônico do produto. As referências sustentam apenas as alegações delimitadas no registro. As quatro entradas trazem grau E3 e última verificação registrada em 14/07/2026. A compilação confere o vínculo e a regra de confiança existente. Não houve releitura independente dos artigos. O caso pedagógico criado para cada ficha é uma proposta editorial.

## Como revisar uma competência

1. Selecionar a ficha pelo skill_id. Conferir a fonte, a versão, os limites e o responsável pela revisão humana antes de promover a edição.
2. Apresentar somente evaluation.scenario ao participante. Guardar expected para o avaliador. Para o Monitor de Evolução, perguntar o que as pausas registradas permitem afirmar e qual evidência ainda falta.
3. Registrar como satisfatório se a resposta cumprir o comportamento esperado e respeitar os limites. Marcar incompleto se faltar um passo. Reprovar exposição individual, autorização inventada, alegação proibida ou garantia de efeito, mesmo que os demais passos estejam corretos.
4. Registrar edição, ID, cenário, resultado, justificativa e revisor em ambiente autorizado sem dados pessoais de participantes. Reservar novos casos inéditos para validação independente. Os 15 exemplos publicados são abertos e não servem como prova cega.

## Manutenção

- Após revisão da fonte, executar `bun scripts/florencia-library.ts` na raiz e inspecionar o diff. O catálogo é gerado e não deve ser editado manualmente.
- Executar `bun test scripts/florencia-library.test.ts`. O teste compara o artefato à recompilação e rejeita mudanças incompatíveis. A comparação não autentica o editor.
- A biblioteca fica fora do pacote da aplicação. O catálogo não concede acesso nem altera a resposta em execução. A autorização continua nos controles existentes. Para retirada, seguir o protocolo da edição vinculada.

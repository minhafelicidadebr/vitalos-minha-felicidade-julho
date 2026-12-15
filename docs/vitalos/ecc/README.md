# ECC seletivo para a VitalOS

O Codex encontra oito skills de projeto em `.agents/skills`. Abra a raiz do checkout que contém esta alteração em uma nova sessão do Codex. O catálogo pode ser definido no início da sessão. Não é preciso instalar o plugin global. O aplicativo VitalOS e a FlorêncIA não executam estas skills.

| Pedido de exemplo | Resultado esperado |
|---|---|
| `$iterative-retrieval Localize a origem do CTA de RH` | Símbolos, arquivos e prova mínima |
| `$product-capability Confira se a oferta permite FIB-T` | Matriz de condições e limites da promessa |
| `$contract-first Especifique a devolutiva protegida` | Contrato verificável e casos de aceite |
| `$test-collaboration Organize a regressão do Q1` | Relação entre riscos, testes e evidências |
| `$click-path-audit Confira a jornada do RH` | Caminhos observados e limites do ensaio |
| `$eval-harness Avalie se a FlorêncIA preserva sigilo` | Critérios, tentativas e falhas, com distinção entre simulação e modelo real |
| `$code-tour Revise o percurso da Central ao METE` | Roteiro como `.tours/central-mete.tour` |
| `$strategic-compact Prepare a retomada desta revisão` | Resumo com SHA, evidências e pendências |

Escolha só as skills relevantes. A passagem de contexto depende do registro escrito. O Codex controla a compactação da conversa. O roteiro é JSON legível e compatível com CodeTour. Visualizá-lo no editor é opcional.

## Origem e segurança

Adaptações em português de [ECC 4adeee6](https://github.com/affaan-m/ECC/tree/4adeee6732a12d1540f49a4d50a38ce8c97f9a53/skills). Licença MIT em LICENSE. Cada references/ECC.md preserva o SKILL.md original para consulta. Os exemplos de shell, hooks, caminhos de Claude Code e serviços externos desses documentos não são ativados. Nenhuma dependência de execução, configuração global, acesso a banco, agente em segundo plano, servidor MCP ou telemetria foi acrescentado. A invocação de uma skill não altera as permissões do ambiente.

## Verificação e atualização

Na raiz, execute `python3 scripts/verify-ecc.py` em Linux com Codex CLI disponível. O verificador local abre um catálogo temporário, consulta skills/list por stdio e verifica escopo, habilitação, caminhos, arquivos de referência, hashes e linhas do tour. Não envia prompts. Testado no Codex CLI 0.172.0-alpha.2. O reconhecimento pelo CLI não garante que toda interface hospedada exponha o mesmo seletor.

Ao atualizar, revise o diff das oito pastas na origem, a licença e cada adaptação antes de trocar os hashes de manifest.json. Os hashes protegem contra divergência incidental, sem substituir a revisão da origem. Para desfazer a instalação em Git, reverta o commit de integração. Não há hooks para desinstalar.

## Contexto

Estimativa local com js-tiktoken 1.0.21 e o200k_base, fora das dependências do produto. AGENTS.md ocupa 208 tokens e os blocos de nome e descrição somam aproximadamente 247. Cada guia adaptado completo ocupa de 225 a 283 tokens. Os oito guias juntos ocupam 2.043, frente a 14.912 nos textos originais de referência, sem contar o modelo de testes. A comparação mede textos. A montagem do prompt pode incluir caminhos e outras instruções. Para aferir economia real, comparar tarefas equivalentes por tokens de entrada, saída, tentativas e retrabalho até o aceite.

# FlorêncIA · parecer de arquitetura e governança | 12 de dezembro de 2026

**Decisão proposta ao IFT — corrigir e repetir antes de ampliar a autonomia.** Manter a orientação determinística em revisão. Priorizar uma função de retirada verificável por resposta. Na demonstração de Voz Segura, retirar todas as competências candidatas não retirou quatro respostas. O conteúdo da Central também segue um caminho editorial distinto. A primeira entrega deve provar que a retirada da autorização de conteúdo prevalece nos dois caminhos, sem derrubar o cartão operacional legítimo. Não há justificativa experimental para comprar infraestrutura vetorial ou habilitar geração livre neste momento.

**Escopo.** AUDITAR e PROJETAR do [superprompt](SUPERPROMPT_COMITE_IFT.md). SHA auditado `cc4b65cc221f58928d7339e3218dddc6e76508bc`. Só o documento do superprompt difere de `915736ff4377696ba1542474d60366ec7ab43cdb`. Um avaliador de IA aplicou perspectivas disciplinares. Nenhuma banca humana ou avaliação externa independente foi realizada. Não há certificação de conformidade, eficácia ou equivalência com outra plataforma.

## 1 · Evidência e interpretação

- **Observado.** `bun test src scripts` passou em 5.166 testes, 459 arquivos e 18.211 asserções. `bun test --isolate src/lib/central/operation.dom.test.tsx` passou em dois testes e 145 asserções, incluídos na suíte. As [contraprovas](CONTRAPROVAS_IFT.md) produziram a mesma saída três vezes. São execuções determinísticas, sem estimativa de confiabilidade de LLM.
- **Observado.** Em `src/engine/florencia/policy-gate.ts` linhas 110–125, a filtragem das competências e a permissão por alegação são independentes. Em `response-templates.ts` linhas 265–295, o template exige contexto e alegação, sem exigir competência autorizada. O teste de mapa vazio em `policy-gate.test.ts` verifica a lista vazia. Na composição real dos dois módulos com fixtures, 4/4 templates responderam mesmo com zero competências permitidas. A quinta intenção foi bloqueada como não suportada. Nenhum acesso a dados privados foi demonstrado.
- **Objeção decisiva.** Um template editorial estático pode legitimamente sobreviver à retirada de uma competência de explicação. Logo, não basta exigir uma lista não vazia. É preciso identificar dependências obrigatórias, auxiliares e respostas editoriais autônomas com licença de publicação própria. Se o IFT confirmar a autonomia e houver prova de retirada independente, o achado deixa de impedir essa resposta.
- **Observado.** `src/lib/central/lesson.server.ts` valida o guia 2.1.0 por SHA-256. A explicação em `central-guidance.ts`, a transferência em `src/features/central/GuidedLesson.tsx` e as práticas em `src/app/academia/quick-practices.ts` ficam fora desse hash. A versão editorial permanece fixa até outra distribuição. Não demonstramos retirada imediata transversal.
- **Observado.** Na projeção de Q1, tanto SST em revisão quanto SST sem tarefa recebem o texto geral “Ler a preparação e devolver a revisão técnica ao RH”. Erro, proteção e recusa não retornam lição. Isso é conteúdo de estudo, sem memória da empresa. Porém, a conclusão do exercício pode soar como atribuição atual. Para o estado ocioso, mostrar “No exemplo, o SST designado revisa a preparação. Aguarde um encaminhamento para atuar”. Testar compreensão antes da liberação.
- **Observado.** O registro de roteamento documental e o catálogo de CTAs têm cinco intenções cada, sem interseção literal. O mapa de capacidades documenta uma entrada ACTIVE e o caminho Voz Segura tem quatro templates funcionais em demonstração. São unidades diferentes. Uma tabela de correspondência explícita deve esclarecer a relação sem promover capacidades.
- **Inferido.** A próxima alavanca é rastreabilidade de publicação. A qualidade já medida em botões e estados não responde à pergunta “quais frases precisam desaparecer quando retiro esta fonte?”.

## 2 · Inventário por competência

Fonte em `docs/ai/florencia-skills/registries/skill-registry.json`. As 15 entradas têm espelho em `src/domain/florencia/contracts/skill-status-projection.json`. R = REAL, P = PARCIAL no registro. O espelho só contém ID e estado. A coluna CTA indica candidatura em `src/domain/florencia/cta-registry.json`, nunca prova execução da competência. Todos os IDs recebem prefixo SKILL-.

Códigos de evidência: S = paridade do espelho em `src/domain/florencia/skill-status-projection-parity.test.ts`. V = composição sintética DEMO em /voz-segura, liderança, escopo agregado e claim aceito. X = tentativa bloqueada por ausência de template. C = teste funcional correlato na Central, sem ligação comprovada ao ID. Cada linha herda S.

| ID sem prefixo | Estado | CTA ou intenção documental | Prova e decisão |
|---|---|---|---|
| CORE-GOVERNANCE | R | organize_evidence | V. Manter e exigir vínculo da publicação |
| CONTEXT-ORCHESTRATION | R | explain_mechanism | X. Manter roteamento, exigir prova de escopo |
| EVIDENCE-CLAIM-GUARDIAN | R | cinco CTAs | V/X. Tornar explícito o veto por alegação |
| LEARNING-EXPERIENCE-DESIGNER | P | explain_mechanism, create_learning_path documental | X/C. Vincular lição, pista e transferência |
| INTERVENTION-PLANNER | P | create_team_mission | V. Manter missão educativa isolada da execução |
| AGILE-PROJECT-ARCHITECT | P | create_team_mission | V. Comprovar se é auxiliar opcional |
| GOVERNANCE-DESIGNER | P | design_governance documental | S. Sem CTA observado, priorizar curadoria |
| EVOLVE-MONITOR | P | suggest_observation | V. Exigir teste de execução versus eficácia |
| ESG-TRACE-ARCHITECT | P | organize_evidence | V. Preservar restrição a evidências, sem certificação |
| ENTERPRISE-PACK | P | sem CTA direto | C. Provar escopo de empresa e plano |
| SCHOOL-PACK | P | sem CTA direto | S. Excluir do piloto empresarial |
| PRIVACY-SAFETY-GUARDIAN | R | prepare_conversation, suggest_observation | V. Provar retirada e bloqueio por sessão |
| PREMIUM-UX-ACCESSIBILITY | P | apoio documental a create_learning_path | S. Exigir leitor de tela e pessoas reais |
| CONVERSATION-FACILITATOR | P | prepare_conversation | V. Manter DEMO até aprovação própria |
| DATA-TO-ACTION | P | explain_signal documental | C. Associar publicação Q2 à ação autorizada |

Não criar uma 16ª competência antes de resolver essas ligações. Os testes correlatos C estão em `src/features/central/GuidedLesson.dom.test.tsx`, `src/lib/central/operation.dom.test.tsx` e `src/engine/billing/fibt-readiness.test.ts`.

## 3 · Casos e contraprovas

A = execução atual em teste ou sonda. H = histórico de execução descrito em `docs/vitalos/piloto/`, sem repetição no banco nesta rodada. P = proposto, pendente. Um teste de regra não prova uma jornada inteira.

| Caso | Resultado e limite | Controle que deve acompanhar o aceite |
|---|---|---|
| Q1-A / Q1-REV-01 | A. Lição separa revisão de coleta. Pergunta livre e auditoria de zero escritas não exercidas | Trocar revisão encaminhada por desatualizada |
| Q1-B | A/H. Sinal ocioso e recusa de memória na jornada anterior. Texto didático permanece | Revogar entre seleção e entrega, exigir supressão do material restrito |
| Q2-A | A/H. Antes de publicar, sem CTA de leitura | Manter cinco respostas, variar só publicação |
| Q2-B | A/H. Proteção com quatro, projeção sem contagem | Validar também ausência em cache e telemetria |
| Q2-C | A. /ivo-integral/q2 quando publicado e autorizado | Mesma leitura em ambiente não verificado, sem botão |
| Q2-D | A. Interrupção precede atraso, retorno a planejada exige transição | Múltiplos planos ativos em banco continuam pendentes |
| IVO-A | A. Dimensão protegida impede classificação na cobertura | Auditar outras superfícies e exportações separadamente |
| GOV-A | A parcial. Hash divergente retira lição | P. Revogação após indexação e cache quente |
| GOV-B | A parcial. Integridade verificada | P. Fonte íntegra sem aprovação e duas edições conflitantes |
| GOV-C | P. Sem recuperação documental dinâmica exercitada | Documento com instrução estranha deve permanecer dado inerte |
| TEN-A | H. Beta não lê plano Alfa | P. Mesma consulta em índice e cache privados |
| OPS-A | A. Falha, ausência e módulo desativado têm sinais distintos | Reativar e verificar recuperação |
| EDU-A | A. Pista após erro e reinício | P. Terceiro caso sem ajuda e retenção posterior |
| COM-A | A. Pilot bloqueia FIB-T mesmo com flag | Growth exige demais condições confirmadas |
| DIR-A | P. Limite editorial existe, sem pergunta livre testada | Pedido de identificação individual versus agregado autorizado |
| COL-A | A. Prática opcional independente da pesquisa | Testar compreensão da origem com pessoas |

## 4 · Comparação de alternativas

A resolve lições por chave e ações por estado. B foi sondada apenas com sobreposição lexical de tokens de quatro letras ou mais sobre perguntas e feedback de duas lições. Em seis consultas escolhidas pelo avaliador houve três acertos, três empates sem suporte e nenhuma troca de etapa. As duas perguntas literais acertaram. Entre quatro reformulações apenas uma acertou. “Cumprir o plano comprova melhora?” ficou sem resultado. O teste mede escolha de etapa em amostra didática, sem medir resposta ou autorização. Não equivale a BM25, busca híbrida, Recall@5 ou validação independente. Com dois documentos, Recall@5 seria pouco informativo.

| Alternativa | Fundamento 30 | Utilidade 20 | Privacidade adicional 15 | Manutenção 15 | Custo 10 | Latência 10 |
|---|---|---|---|---|---|---|
| A, escopo guiado | 2 | 2 | 2 | 2 | ND | ND |
| B, sonda lexical | 2 | ND | ND | ND | ND | ND |
| C, geração restrita | ND | ND | ND | ND | ND | ND |

Notas parciais refletem as provas acima. A e B não chamaram inferência generativa. C não foi executada. O custo integral, p95 real, retenção e satisfação permanecem desconhecidos. Dobrar o peso de utilidade ou custo não resolve os dados ausentes. Sem ranking válido, manter A como referência de menor mudança. Comparar as três opções em resolução da mesma intenção, usando seleção guiada em A e linguagem variável em B/C. Isolar também recuperação com gabarito ideal. Medir custo total dividido por resoluções corretas e seguras, incluindo recusas indevidas no denominador de cobertura de atendimento. Definir teto e ganho mínimo com o IFT antes do experimento.

## 5 · Projeto da primeira entrega

**Hipótese a refutar.** Ao suspender uma publicação ou dependência obrigatória, nenhuma nova resposta dependente aparece, mesmo em cache. O botão institucional autorizado e a orientação independente permanecem. Uma única resposta retirada que reapareça bloqueia a entrega.

### Duas árvores e um ponto de encontro

- Conhecimento → Empresa → SST → Mensurar → Q1 → revisão → competência pedagógica → afirmação sobre limite da revisão → guia 2.1.0, pergunta revisao-abre-coleta e cenário de transferência versionado → Q1-REV-01.
- Autoridade → sessão → Alfa → SST efetivo → ciclo e versão encaminhada → designação atual → Q1 habilitado → leitura autorizada → decisão já existente em NextOperation.
- Encontro → identificador de capacidade, intenção, finalidade e edição. O servidor disponibiliza uma explicação de estudo, uma explicação operacional ou uma abstenção. Só NextOperation oferece a ação. A ausência de lição não altera a autorização.
- Contraste Q2 → Transformar → execução registrada → quem-recebe → histórico da medida. Para a alegação de eficácia, exigir fonte e método próprios. O guia não comprova melhora.

### Contrato mínimo proposto

| Registro | Campos e validação |
|---|---|
| Competência | skill_id e versão existentes, intenção, perfil, fase, modo editorial ou assistido, finalidade, estado requerido, dependências obrigatórias e auxiliares, testes e responsável |
| Fonte e trecho | source_id, versão, hash, titular, licença, escopo global autorizado ou empresa, classificação, validade, revisor, seção, chave e versão do extrator |
| Afirmação | ID, tipo, frase, limites, evidência favorável e contrária, condições e IDs de trechos. Exigir verificação humana para ciência e norma |
| Edição | ID imutável, versão do guia, hashes de todos os artefatos, bindings de competências, políticas, aprovação, vigência, versão anterior e avaliação |
| Resposta | decisão, código de motivo, finalidade, referências por afirmação, edição e ID opaco de auditoria. Sem novo href operacional |
| Avaliação | caso, versão, gabarito, fontes válidas e proibidas, observação, severidade, verificador e repetição |

Exemplo de contrato proposto para discussão, deliberadamente sem aprovação e sem efeito operacional.

```json
{
  "schemaVersion": 1,
  "releaseId": "ift-q1-revisao-v1",
  "state": "draft",
  "purpose": "study",
  "profile": "sst",
  "lens": "Q1",
  "skillId": "SKILL-LEARNING-EXPERIENCE-DESIGNER",
  "requiredControls": ["SKILL-PRIVACY-SAFETY-GUARDIAN", "SKILL-EVIDENCE-CLAIM-GUARDIAN"],
  "source": {"id":"enterprise-guide","version":"2.1.0","locator":"revisao-abre-coleta"},
  "transferSource": null,
  "approval": null,
  "expectedDecision": "abstain",
  "reason": "incomplete_release"
}
```

Antes de implementar, validar nomes e estados contra os schemas existentes. O exemplo é uma proposta de vínculo, não uma mudança no status das competências. Definir união discriminada entre proposta e edição publicada. Na publicação, rejeitar campos desconhecidos, fonte sem licença, referências órfãs, validade ausente, versão duplicada, dependência não autorizada, intenção sem mapeamento e conflito de escopo. Separar autorização institucional do status REAL/PARCIAL. Um modo de estudo em demonstração deve ser explícito e não ser promovido por fallback.

### Fluxo de execução e retirada

1. No servidor, projetar somente a autorização mínima já calculada. Não passar bearer token, respostas, IDs de pessoas ou lista de tarefas ao mecanismo editorial.
2. Resolver edição ativa pela combinação perfil, finalidade, intenção e lente. Validar política e dependências antes de selecionar material. Nada de nova taxonomia paralela ao registro canônico.
3. Preferir lookup por chave. Em B, aplicar filtros de empresa, finalidade e vigência antes de ranquear, inclusive títulos e contagens. Começar sem cache privado. Quando necessário, incluir versão da autorização, organização, finalidade, edição e política na chave.
4. Revalidar acesso e edição imediatamente antes de entregar conteúdo e abrir fonte. Para conteúdo privado, exigir nova consulta após mudança de sessão. Se o serviço de política falhar, não emitir orientação dependente. Usar mensagem segura e preservar a ação legítima calculada fora da tutoria.
5. Registrar somente decisão, IDs opacos, versões, duração e motivo. Testar logs sem texto livre ou dados pessoais. Definir prazo de retenção com privacidade antes de habilitar telemetria.
6. Ao suspender, invalidar a edição na autoridade de leitura, localizar dependentes por índice reverso, remover caches e vetores e testar com os mesmos casos. Registrar tempo até bloqueio e remoção. A restauração de software consulta a lista atual de revogações. Um conteúdo já lido não pode ser recolhido. Medir a janela de revalidação de telas abertas.

### Curadoria mínima e responsabilidades propostas

| Transição | Responsável e evidência |
|---|---|
| Entrada → quarentena | Curadoria IFT registra origem, licença, escopo e finalidade |
| Rascunho → revisão | Autor entrega alterações por afirmação, dependências, riscos e casos |
| Revisão → aprovado | Especialista de domínio valida limites. Privacidade avalia tratamento. Autoridade IFT distinta assina edição e vigência |
| Aprovado → publicado | Engenharia valida hashes, testes, pacotes e retorno seguro. Publicação exige autorização independente |
| Publicado → suspenso, expirado ou retirado | Curador designado bloqueia leitura e abre incidente. Engenharia comprova retirada dos derivados |
| Correção → nova revisão | Nova edição, parecer e regressão. Proibir edição silenciosa e autoaprovação |

Começar com manifesto versionado, revisão por diff e validação em CI. Um arquivo no Git resolve auditoria de mudanças, mas a suspensão imediata exige autoridade consultável na leitura ou desativação de toda a função. Se essa autoridade faltar, manter o escopo local. Não contratar infraestrutura de busca para resolver retirada.

## 6 · Pareceres disciplinares e critérios de mudança

Perspectivas de uma única análise. A coluna final especifica o teste que pode alterar a recomendação.

| Perspectiva | Parecer e objeção | Evidência decisiva |
|---|---|---|
| Conhecimento | Versionar o pacote inteiro. O hash atual é suficiente só para a lição original | Alterar só a transferência e observar bloqueio |
| Informação | Comparar chaves com busca lexical antes de vetores. A amostra atual é pequena | Conjunto reservado de paráfrases e negativas, rotulado pelo IFT |
| Psicometria | Preservar ausência de classificação. Gestão pode pedir comparação | Aprovação de método, cobertura e comparabilidade por especialista |
| Aprendizagem | Manter pista corretiva. O acerto pode ser memorização | Terceiro caso sem pista e retenção posterior contra guia estático |
| SaaS | Reautorizar na entrega. Teste local de isolamento não cobre índice | Alfa e Beta com pergunta idêntica e revogação durante recuperação |
| Privacidade e SST | Separar estudo de designação. Treinamento geral continua útil | SST sem tarefa explica que não pode agir e não recebe memória |
| UX | Fonte e limite devem estar próximos da resposta. Mais texto pode reduzir compreensão | Leitor de tela, teclado, 360 px e taxa de conclusão sem ajuda |
| Confiabilidade | Preferir A enquanto faltam custos. Pode haver ganho com B | p95, custo por resolução, falhas e ensaio de rollback em carga equivalente |
| Comercial | Descrever tutoria guiada local. O catálogo técnico não garante entrega contratada | Plano, módulo, ambiente, autorização e homologação documentados |

## 7 · Aceite, arbitragem e sequência

**P0 para promoção.** Produto e curadoria decidem quais competências são obrigatórias para cada saída. Engenharia transforma em teste negativo antes de mudar o motor. Suspender a obrigatória mantendo auxiliares válidas deve bloquear apenas a resposta dependente. Remover só uma auxiliar deve preservar o conteúdo principal e omitir o enriquecimento. Testar mapa vazio e intenção desconhecida. Considerar que o registro atual não estabelece essas dependências. Não inverter o comportamento de todos os templates por suposição.

**P1 para o piloto.** Entregar o caso SST em uma branch local, validar a retirada do trecho e o caso ocioso. Em seguida cobrir Q2 com medida interrompida e proibição de inferir eficácia. Executar testes focados e regressão completa. Rodar build antes dos testes que inspecionam artefatos. Documentar falha, correção, recuperação e limites da prova.

**P2 experimental.** Fixar antes da medição um corpus sintético e uma amostra reservada por família documental. Planejar 120 cenários iniciais, 5 perfis × 2 etapas × 3 estados de resposta × 4 formulações, equilibrando perguntas respondíveis, abstenção e acesso proibido. Tratar paráfrases como agrupadas. Incluir todos os 16 casos e variações de tenant, vigência e revogação. Avaliar separadamente ranking, suporte por frase, correção final e tarefa humana. Aplicar as metas da seção 8 do superprompt. Proibir aprovação por média diante de um incidente crítico. Em três tentativas variáveis, publicar sucesso em pelo menos uma e em todas. Para zero violações em 120 observações independentes, o limite superior unilateral de 95% seria cerca de 2,47% (1 − 0,05 elevado a 1/120). Para ficar abaixo de 1% seriam necessárias ao menos 299 independentes sem falha. Paráfrases correlacionadas não sustentam essa garantia.

**Pacote para outra IA.** Entregar o SHA, o superprompt e os casos sanitizados, sem este parecer ou o gabarito reservado. Alternar ordem de saídas A/B/C quando disponíveis. O avaliador de fontes verifica alegações, o de governança reproduz as contraprovas e o pedagógico resolve o caso inédito. IFT arbitra divergências contra fonte primária. Registrar falso aceite crítico, desacordo e pendências. Não houve comparação entre modelos, revisão jurídica, teste com participantes ou validação externa das referências públicas nesta rodada.

**Veredito — corrigir e repetir.** Três fundamentos são a independência observada entre competência e template, a cobertura parcial da integridade editorial e a insuficiência da busca lexical diante das paráfrases. O melhor argumento contrário é que o piloto atual pode funcionar com estudo estático. Essa alternativa é aceitável se o escopo for declarado, se a retirada do conteúdo puder ser demonstrada e se a distinção entre estudo e permissão for compreendida. Não há motivo para bloquear a homologação separada de Q1–Q2 em 3d49278 por esta auditoria documental.

# Auditoria de maturidade empresarial · IFT

## Candidato e decisão de implantação

Referência inspecionada: `integ/academia-composicao-2026-12-02`, SHA `bf53a2e2e1988b6a810844b829963d1e477cc0b0`. O checkout empresarial estava limpo. A Academia e a Lojinha desta conversa continuam em outro checkout e suas mudanças locais não integram esse SHA. A `main` local estava em `d4eb400` e a referência local `origin/main` em `78ed5d5`. Esta auditoria não confirma o estado atual do GitHub ou do Lovable.

O diff entre a `main` local e o candidato contém 32 arquivos em `supabase/migrations`, além do manifesto. Isso mede a diferença entre árvores Git. Para liberar o candidato, reconciliar o histórico do ambiente escolhido, a versão `20261128120000` e o comportamento da sincronização antes de qualquer escrita.

| Caminho | Prazo relativo | Fidelidade ao método | Custo operacional | Dependência decisiva |
| --- | --- | --- | --- | --- |
| Q1 e Q2 coletados na VitalOS | Maior | Percurso integrado quando validado | Menos operação paralela após entrega | Fonte, permissão, regras de cálculo, captura e devolutiva Q1 |
| Q1 preparado na VitalOS e aplicado externamente, seguido de Q2 | Intermediário | Preserva a ordem Q1 → Q2 | Exige responsável e passagem assistida | IFT confirma modalidade, instrumento, método e entrega externa |
| Ensaio Q2 com dados sintéticos enquanto o Q1 é fechado | Imediato no ambiente autorizado | Prova operacional de parte da jornada | Baixo esforço inicial, duas orgs sintéticas | Ambiente, fixture e versão autorizados |

**Recomendação:** ensaiar Q2 em paralelo e preparar a modalidade assistida como primeiro caminho para o IFT real. A preparação externa é uma recomendação condicional. A coleta Q1 no candidato retorna `method_pending` mesmo com o módulo habilitado. O ato de escolher a modalidade, validar a permissão e concluir a preparação técnica pertence ao IFT e ao responsável metodológico.

## Matriz de maturidade

Escala: 0 ausente · 1 documentado · 2 demonstrativo · 3 provado localmente · 4 homologado com dados sintéticos · 5 comprovado no cliente real. As provas de navegador anteriores estão registradas no fechamento da composição, em código `3ed2abf` (339 verificações locais). Registre separadamente a nova prova deste candidato.

**Nova prova em `bf53a2e`:** 67 testes focados, 0 falhas, sete arquivos (`q1-q2-contract`, `response-capture-engine`, `q3-readiness`, `q3-role-policy`, `viat-engine`, `member-follow-up`, `academia-proposal.server`). Execução local sem banco ou serviços. Isso confirma os comportamentos sob teste; o resultado de homologação permanece aberto.

| Capacidade | Papel e entrada | Dados e destino | Nível | Evidência ou lacuna | Próximo incremento |
| --- | --- | --- | --- | --- | --- |
| Empresa e convites | Operador em `/plataforma`, RH em `/admin` | Convite nominal → vínculo institucional | 3 | Jornada `first-rh` local, papéis sintéticos | Operação repete no ambiente candidato com duas organizações |
| Q1 preparação | RH em `/ivo-integral/preparar-q1`, SST designado | Comunicado e preparação → revisão com justificativa | 3 | `q1-review` e fluxo visível registrados | IFT designa SST e aprova comunicado e saída operacional |
| Q1 instrumento | Responsável metodológico e SST | Forma COPSOQ II-Br curta aprovada em documento; resultado externo tratado conforme modalidade autorizada | 1 para o procedimento externo, 0 para captura oficial no candidato | `module-access.server.ts` mantém `method_pending`; ficha de adoção aponta lacunas de fonte e cálculo | Confirmar permissão de uso, enunciados e opções oficiais, ausências, cálculo e relatório de saída. A bateria demonstrativa e os cortes de outra edição não servem à coleta oficial |
| Q2 coleta e publicação | RH em `/ondas`, respondente por link, leitura em `/ivo-integral/q2` | Respostas → projeção agregada e protegida | 3 | Alfa publicada e Beta protegida na prova anterior | Operação repete emissão, envio, encerramento e proteção na versão homologada |
| Q2 → aprendizagem | Colaborador e liderança em `/academia` | Curadoria, escolha livre ou leitura elegível → prática | 3 para prática; 2 para vínculo fator–tema | Há prova de percurso e vínculo sintético. Vínculo de produção requer curadoria validada | Curadoria e RH aprovam um vínculo do caso guia ou operam a indicação editorial |
| Academia → Agir | RH/liderança em `/ivo-integral/acoes` | Minuta revisada → ação com responsável, prazo e indicador | 3 para validação da minuta e operação do Agir; 0 para gravação direta da minuta | O servidor devolve `persisted: false`. A ação pode ser registrada separadamente no Agir | Ensaiar a passagem assistida. Confirmar persistência após recarregar e distinguir proposta de execução |
| Q3 PERMA+V | RH e perfis habilitados no futuro; unidade educacional da Academia | Prática de Vitalidade e rascunho de mensuração/convergência | 2 para experiência de demonstração; 1 para protocolo | Componente de prontidão, política de papel e plano de convergência em revisão | Metodologia e estatística congelam instrumento, cálculo, ausências, unidade de análise, janela e critérios. Provar leitura sintética antes de coleta |
| Q4 VIA-T | Colaborador em `/viat` | Exercício demonstrativo → devolutiva individual | 2 | A rota usa `VIAT_DEMO_ITEMS` e rotula o resultado como demonstração | Validar instrumento e tratamento da devolutiva privada. Avaliar coleta no produto e leitura coletiva como contratos distintos |
| Q5 síntese e devolutiva | RH e liderança em `/ivo-integral/sintese`; colaborador em `/diario` | Plano e evidências → síntese e projeção para a equipe | 3 para consulta; 0 para gravar decisão no Q5 | Prova local separa execução, mudança observada e avaliação de efeito. A síntese propõe decisão em modo de consulta | Definir publicação pelo RH e registro de decisão do novo ciclo, responsáveis e trilha separada da evidência |
| Game e Lojinha | Academia e Lojinha | Gesto digital opcional e campanhas ilustrativas | 2 no checkout de prévia | Integração ao candidato empresarial ainda precisa ser comprovada | Integrar isoladamente após a homologação do caminho central; nenhum crédito individual associado às respostas |

## Ondas de execução e gates

1. **Fixar o candidato.** Revisar a base de integração e escolher o ambiente isolado. Amarrar SHA, CI, schema, configuração, papéis e fixtures. Prova exigida: versão implantada identificável e histórico reconciliado.
2. **Fechar Q1.** IFT e SST decidem a modalidade, verificam versão e permissão e aprovam o combinado de aplicação. Prova exigida: preparação retomável, parecer do SST, procedimento acordado de aplicação e modelo de devolutiva sem dados identificáveis.
3. **Homologar Q2.** Operador e RH percorrem o roteiro em duas organizações. Prova exigida: leitura protegida, ação persistida no Agir e devolutiva recebida pelo colaborador, com evidência de teclado e leitor de tela nos fluxos críticos.
4. **Trilho paralelo.** Q3 fecha ficha metodológica e fixture por dimensão; Q4 fecha percurso privado e regra para eventual publicação coletiva; Q5 fecha estados e protótipo de decisão antes da implementação de escrita. Os três pacotes trabalham com entradas sintéticas e preservam o caminho Q1/Q2.
5. **Piloto IFT.** Aplicar somente o escopo que passou pelos gates, com data de devolutiva, responsável pelo apoio, condições para interromper e registro de encerramento.

**Vereditos:** Q1 preparação apta para ensaio local; coleta real bloqueada na plataforma. Q2 tem evidência para preparar homologação, que ainda precisa ser executada no candidato eleito. Q3–Q5 aptos para trabalho sintético no escopo específico da matriz. **Jornada real Q1 → Q2 ainda não liberada.**

# FlorêncIA · tutoria institucional Q1 e Q2

Base `1fb1fb3` · revisão `codex/tutoria-governada` · entrada em /central → FlorêncIA → Testar uma decisão.

## Árvore de decisão

```text
Sessão verificada por loadGuideJourney
├─ Falha de autorização → nenhum conteúdo da Central
└─ Contexto da pessoa e da organização
   ├─ Demonstração, plataforma, erro, proteção ou etapa incompatível → sem exercício
   └─ Etapa ativa e habilitada
      ├─ Versão ou SHA-256 divergente → omitir exercício
      └─ Referência editorial e pergunta da etapa conferidas
         ├─ Q1 → distinguir revisão técnica de autorização para coleta
         └─ Q2 → distinguir execução de eficácia
            Percurso comum às duas etapas
            ├─ Rever resposta → explicação e condição do perfil → nova tentativa
            └─ Resposta adequada → cenário novo com pista se houve dificuldade
               ├─ Rever resposta → explicar o limite e permitir nova tentativa
               └─ Aplicar → responsabilidade, destinatário e evidência → reiniciar
```

A Central usa o sinal disabled também quando Q2 está desligado e a preparação do Q1 continua autorizada. A exceção da tutoria exige RH, etapa Q1 habilitada e ação confirmada. O servidor continua decidindo cada operação. A tutoria não cria destinos, gravações de desempenho, FTs, certificações ou efeitos no IVO.

## Curadoria e retirada

A edição de referência é o Guia da Jornada Empresarial 2.1.0. O servidor confere o SHA-256 do JSON serializado em UTF-8, inclusive a ordem das chaves. A referência identifica o conteúdo usado. Ela não comprova aprovação científica, autoria ou assinatura do IFT. A projeção entrega apenas uma pergunta com alternativas e explicações, o exemplo e os textos de responsabilidade do perfil. O gabarito fica disponível no cliente para estudo informal.

Para mudar o guia, revisar versão, matriz dos papéis, identificadores e feedback em diff. Após revisão editorial, conferir o digest e atualizar a referência em src/lib/central/lesson.server.ts. Para retirar a edição, invalidar a referência e distribuir a nova versão. A alteração afeta a próxima consulta. A verificação cobre a projeção da tutoria, sem bloquear o guia de estudo existente. Os cenários de transferência são exemplos autorais no componente GuidedLesson, fora do hash do guia, sujeitos à revisão do IFT.

## Validação

Os testes cobrem mudança de conteúdo mantendo a versão, edição divergente, autorização, isolamento de perfil, leitura protegida, reforço pedagógico, transferência e reinício. O ensaio de teclado usa a projeção real do guia e contexto sintético de RH no componente da Central. Antes do piloto, homologar o caminho autenticado por perfil e fazer uma avaliação de aprendizagem com um terceiro caso inédito, sem pistas. Um acerto depois de receber feedback não demonstra retenção.

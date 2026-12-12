# Primeira entrega das ondas 1, 2, 3 e 8

Branch `codex/jornada-perfis-ift` sobre `3d49278`. Para homologar a versão anterior, mantenha o checkout da equipe em `3d49278`. As alterações desta branch precisam de revisão antes da integração.

| Condição | Comportamento esperado | Evidência desta rodada |
| --- | --- | --- |
| RH sem campanha e com preparação autorizada | Conferir comunicado e controles do Q1 | Testes de componentes da Central e METE |
| SST sem tarefa | Aguardar encaminhamento, sem botão de revisão | Testes de componentes |
| Liderança com dois prazos | Primeiro prazo civil das medidas abertas, sem títulos no cartão | Teste da regra com e sem capacidade |
| Plano encerrado mais recente e plano ativo com interrupção e atraso | Listar o plano ativo e priorizar a interrupção, como no mapa | Regressão reproduzida e corrigida em leader-work |
| Colaborador sem pesquisa | Prática geral de dois cenários, feedback, aplicação e reinício | DOM e Chromium isolado, Tab e Enter a 360 e 1280 px, sem rolagem horizontal, botões com altura mínima de 44 px |
| IFT compara planos | Exibir bloqueios e lacunas de configuração | Testes unitários e simulação local |

A atividade é um exercício editorial sobre pausas e organização do trabalho. Não lê pesquisa, não registra respostas e não emite FTs. O tempo é estimado. Antes da oferta comercial, revisar o conteúdo com o IFT e testar compreensão com usuários. Conferir as duas páginas autenticadas de liderança e colaborador com contas sintéticas, inclusive mudança de sessão e mais de um plano ativo. O ensaio anterior no banco pertence à base de homologação.

## Conferência comercial local

Execute na raiz do repositório com parâmetros de cenário. Use true ou false. Omita a variável para indicar informação pendente. O processo herda variáveis exportadas no shell.

```sh
IFT_CONTRACTED=true IFT_Q2=true VITE_FIBT_PILOT_ENABLED=true IFT_VERIFIED=true bun --no-env-file scripts/integ-local/fibt-readiness.ts
```

Mesmo nesse cenário simulado, pilot bloqueia FIB-T. Growth e enterprise incluem o instrumento. A ferramenta aplica o catálogo técnico e a flag, sem consultar uma empresa nem atestar contrato ou homologação. Ela não verifica identidade, quotas, publicação, elegibilidade de recortes ou autorização de operação. Essas decisões continuam com o servidor.

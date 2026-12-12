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

## Prova integrada dos quatro perfis · 12/12/2026

Branch `codex/prova-quatro-perfis` sobre `8b38160`. A pilha local e o [roteiro de reprodução](../../../scripts/integ-local/README.md#central-e-mete-no-chromium) usam apenas organizações fictícias e sessões GoTrue. A aplicação lê o PostgreSQL local via PostgREST. O roteiro executa as mudanças de estado pelo servidor e abre a Central e os painéis no Chromium.

| Perfil | Evidência observada na pilha local |
| --- | --- |
| RH | Preparação, proteção, publicação, plano ativo, bloqueio do Q2, falha de leitura com recuperação e revisão da interrupção |
| SST | Acesso à versão encaminhada, recusa de leitura e escrita após revogação, novo encaminhamento obrigatório |
| Liderança | A medida atribuída abriu por ambas as origens. O painel passou a mostrar o título da ação para diferenciar medidas no mesmo fator |
| Colaborador | O cartão de devolutiva abriu a projeção coletiva. O título da medida apareceu sem o texto privado de execução nem a descrição sintética |

Os testes de teclado partem de um foco programático próximo ao controle e usam Shift+Tab, Tab e Enter. Conferem foco visível e altura mínima de 44 px nos links de destino exercitados. A prova de privacidade verifica campos específicos das contas sintéticas. Ela não substitui auditoria de segurança, avaliação com usuários ou homologação da oferta empresarial.

Resultado em 360 px para os quatro perfis. Em 1280 px, repetimos a prática com transferência e reinício, a devolutiva do colaborador e a medida interrompida da liderança. Ao voltar da execução, a liderança encontrou o título atribuído e não viu a medida exclusiva do RH. Foram 15 pares Central e painel, contando as repetições por largura. A suíte de regressão passou com 5.155 testes. O ensaio com vários planos ativos permanece pendente.

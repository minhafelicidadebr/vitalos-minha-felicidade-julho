# Decisão operacional da Central e do METE · 12/12/2026

Branch local `codex/revisao-acao-central-mete`. A ponta publicada de
`codex/handoff-2026-12-11/feat-central-implementacao-q1q5` era
`4f95b563e3ec9fe5f82d4f2516916ce98b39a802`, descendente de `bf53a2e`.
Implementação em `bb9c5fd118f33e7a8d813dd88a25dfcdd0b3d175`.

## Como revisar

O servidor de Central usa o contexto do Guia. O RH e demais perfis recebem
a mesma decisão na Central e no componente institucional do mapa. A navegação
editorial permanece disponível para estudo. A troca de perfil da demonstração
não concede permissão. Cada destino volta a autorizar leitura e execução.
A consulta do cartão não avança publicação.

| Fato confirmado | Orientação |
|---|---|
| Q2 sem onda ou desabilitado | Explicar a condição. Oferecer preparação Q1 apenas se o módulo, o diário da mesma organização e o ambiente permitirem. |
| Coleta, ausência de publicação, proteção ou erro | Distinguir as situações. Sem link de análise nem dados de recorte no cartão. Erro oferece nova consulta. |
| Leitura publicada sem plano correspondente | Analisar em `/ivo-integral/q2`. A leitura publicada de um setor não libera os restantes. |
| Plano da onda autorizada | Rascunho e plano ativo vão a `/ivo-integral/acoes`. Interrupção pede revisão do motivo. Plano encerrado não recebe comando de execução. |
| Liderança | Somente ações próprias no escopo autorizado. Sem atribuição não há chamada para executar. |
| SST | Somente o profissional designado com cópia encaminhada da versão vigente e sem devolução recebe `/ivo-integral/preparar-q1`. Nova consulta ao recuperar foco. |
| Devolutiva | Somente se a projeção de membro devolver planos. O acesso à projeção sozinho não demonstra publicação. |

A referência do RH é a última onda da organização retornada pelo leitor do Q2.
O vínculo de um plano com essa onda usa a fonte das ações. Uma interrupção
em outra onda não muda essa decisão. O Q1 usa o ciclo corrente da mesma
função da rota. A designação é validada pela RPC de revisão, inclusive na
rota de destino. Não se infere autorização do Q2 por conclusão do Q1.

## Evidências e reprodução local

Suíte final com 5.151 testes aprovados em 455 arquivos e 18.114 verificações. Typecheck e build concluídos sem erro. Paridade e varredura de credenciais aprovadas.

- `bun test src scripts`, `node_modules/.bin/tsc --noEmit`, `bun run parity`,
  `bun run secret-scan` e `bun run build:ci`. O teste de expedição NR-1
  passou a restaurar o substituto de histórico para não contaminar testes posteriores.
- `bun test src/lib/central/operation.dom.test.tsx` compara razões e links,
  incluindo perda de designação, onda distinta, permissão recusada, perfil de
  produção, preparação da mesma organização e ação interrompida.
- Após o build, iniciar `bun scripts/integ-local/next-operation-review.tsx`.
  Em outro terminal executar `python scripts/integ-local/next-operation-browser.py`
  com Playwright e Chromium em /usr/bin. Reiniciar o servidor para cada rodada.
  O ensaio usa loopback, o CSS compilado e os cartões renderizados isoladamente.
  No mesmo navegador a 360 px, as duas páginas concordaram sem onda, sob
  proteção, com falha, módulo desligado e após publicação sintética. Tab e
  Enter acionaram ambos os links, de altura mínima 44 px, até IvoQ2Detail.
- A organização Alfa, sessão RH, módulos e armazenamento são sintéticos.
  O gestor FIB-T e o leitor são os do produto. O avanço da publicação
  substitui a RPC por uma função em memória. Este ensaio não comprova login
  Supabase, políticas de banco, publicação persistente, navegação no aplicativo
  completo ou revogação ao vivo. O download de PostgREST da pilha de integração
  retornou Forbidden inclusive em nova tentativa. As provas de banco do
  fechamento de 02/12 são históricas.

## Limites de janeiro

O catálogo em src/engine/billing/plan-engine.ts recusa FIB_T em pilot.
Growth é a menor opção atual que permite o instrumento, sujeito aos limites
de 4 ondas/mês, 500 convites/onda e 5 administradores. Enterprise também o
permite. Confirmar contratação e limites efetivos. Exigir Q2 habilitado,
VITE_FIBT_PILOT_ENABLED=true no build, identidade cloud, papel administrativo,
cotas e publicação elegível. Para preparar Q1, contratar e ativar Q1 separadamente.

O perfil HML recusa IVO. Os testes sintéticos em ivo-runtime-profile.server.test.ts
validam o perfil staging com projeto explicitamente autorizado, distinto da
produção, referências cliente/servidor iguais e organização na lista permitida.
O perfil habilita o plano de ação nesse escopo. A disponibilidade dos botões
exige ainda ambiente verificado em guide-availability.json. Hoje só local
consta para essas operações. Não declarar staging como local. Homologar os
destinos antes de registrar evidência para outro ambiente.

Antes de operar com empresa, repetir com usuários sintéticos e duas organizações
na pilha completa autorizada, demonstrar publicação pela RPC real, proteção,
persistência após recarregar, perda da designação e negativa no destino.
Sem Q2, limitar a oferta à orientação de implantação, preparação e revisão
Q1 autorizadas e práticas educativas revisadas. Excluir coleta oficial do
COPSOQ, leitura Q2, certificação e alegações de eficácia. Nenhuma alteração
em plano comercial, deploy, migrations compartilhadas ou coleta real.

## Arquivos da implementação

- scripts/integ-local/browser-journey.ts
- scripts/integ-local/next-operation-browser.py
- scripts/integ-local/next-operation-review.tsx
- src/app/dashboards/InstitutionalMap.tsx
- src/app/dashboards/MeteMapCard.dom.test.tsx
- src/app/dashboards/MeteMapCard.tsx
- src/app/dashboards/colaborador/ColaboradorDashboard.tsx
- src/app/dashboards/lider/RealLiderDashboard.dom.test.tsx
- src/app/dashboards/lider/RealLiderDashboard.tsx
- src/app/dashboards/rh/RHDashboard.tsx
- src/app/dashboards/useCycleProgress.ts
- src/components/identity/EnterpriseModules.tsx
- src/components/ivo/SstQ1ReviewShortcut.tsx
- src/domain/guide/guide-availability.json
- src/engine/season/mete-map.test.ts
- src/engine/season/mete-map.ts
- src/features/central/CentralScreen.tsx
- src/features/central/NextStepCard.dom.test.tsx
- src/features/central/NextStepCard.tsx
- src/features/central/OperationNotice.tsx
- src/lib/central/central-context.server.test.ts
- src/lib/central/central-seal.test.ts
- src/lib/central/operation.dom.test.tsx
- src/lib/central/operation.fixture.ts
- src/lib/guide/guide-context.server.ts
- src/lib/guide/guide-entry.ts
- src/lib/guide/next-operation.ts
- src/lib/guide/operation.server.ts
- src/lib/ivo/ivo-journey.fixture.ts
- src/lib/ivo/ivo-journey.server.test.ts
- src/lib/nr1/expedition-real.server.test.ts
- src/routes/central.tsx

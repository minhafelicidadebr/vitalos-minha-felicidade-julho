# FlorêncIA nos painéis empresariais · revisão local

## O que mudou

O mapa institucional mantém a resposta de loadCentralFn da sessão. DashboardCycle apresenta a operação recebida e reutiliza CentralGuidance. A consulta não é repetida para abrir a tutoria. A retomada de foco da janela ainda revalida o ciclo e pode reiniciar a prática local. O painel não cria uma nova regra de recomendação nem consulta o catálogo editorial pendente. As respostas são pré-escritas.

| Painel | Orientação a conferir | Limite |
|---|---|---|
| RH | Preparação ou uso de leitura coletiva | A abertura do exercício não libera coleta |
| SST | Versão encaminhada para revisão | Designação e permissão continuam no servidor |
| Liderança | Execução da medida atribuída | Registro não comprova eficácia |
| Colaborador | Devolutiva coletiva e prática voluntária | Sem inferência de saúde ou desempenho |

A prática geral existente do colaborador fica fora do mapa. O tema Prioridades usa dois exemplos de negociação de prazos e passagem de turno. Continua disponível sem pesquisa publicada e não grava a escolha. A Central mantém seu próprio acesso a essa prática.

## Verificação reproduzível

Na raiz, executar `bun test src/lib/central/operation.dom.test.tsx src/app/dashboards/colaborador/PracticeBreak.dom.test.tsx src/features/central/GuidedLesson.dom.test.tsx`.

1. Na sessão sintética de RH, comparar o texto e o endereço do cartão da Central e do mapa. Antes da publicação, verificar a leitura protegida. Após a publicação simulada, confirmar o único botão operacional para /ivo-integral/q2.
2. Abrir Testar uma decisão. Conferir que o botão operacional não se altera. Resolver os exemplos do guia e o desafio opcional. Conferir que reiniciar limpa a prática.
3. Repetir com falha de leitura, acesso negado, módulo desabilitado, ação interrompida e perda da designação SST. Em erro de transporte, conferir a nova tentativa. Não exibir a mensagem bruta do servidor.
4. Simular divergência entre painel e perspectiva confirmada. O componente retira o mapa e oferece a consulta do perfil em /central. Antes da promoção, verificar também perfis secundários. Os mapeamentos de CHRO e CIPA_MEMBRO em meteRoleFor e perspectiveForRole diferem. Esta entrega não amplia permissões nem redefine essas equivalências.

## Evidência de navegador e limites

Ensaio local no Chromium com componentes isolados, CSS do projeto compilado pelo Vite e resposta publicada de syntheticCycle em memória. Em larguras de 320 e 1280 pixels, o primeiro Tab no recorte alcançou o botão Q2. Tab e Enter abriram o exercício. O caso adicional foi concluído e o tema Prioridades foi selecionado no componente de prática montado separadamente na mesma página de teste. A largura do documento permaneceu dentro da janela durante a sequência.

A montagem não reproduz o menu global ou uma sessão empresarial autenticada. O ensaio verificou o href do botão, sem navegar para uma leitura real. A etapa seguinte em homologação deve confirmar a sessão, o destino, a autorização na rota, a perda de acesso após atualização e o anúncio por leitor de tela. Nenhuma conclusão sobre eficácia pedagógica ou ganho percentual decorre desses testes.

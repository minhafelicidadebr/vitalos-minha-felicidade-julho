# Nota ao Lovable — rotas restritas por papel (achado da prova local 0.3b, 28/11/2026)

## O que foi observado
Com uma conta real de **colaborador** (e persona "RH" salva no navegador), digitar a URL abre
`/ondas`, `/experimentos`, `/devolutiva`, `/lider`, `/clevel`. Conteúdo é demonstrativo (sem dado real
da organização) e o servidor recusa os dados reais de `/rh`, mas a tela abre. Causa: em
`src/app/shell/AppShell.tsx`, `DEMO_ROUTE_POLICIES` cobre só `/sst` e `/pipeline-dados`; os demais itens
do pack restritos por papel apenas somem do menu.

## Entregue neste PR (sem tocar no AppShell)
- `src/engine/rbac/route-policy.ts`: `routeGuardNavId(navigation, navRoutes, pathname)` e `buildRoutePolicy`.
  Derivam a política do `roles` de cada item do pack (fonte única). Puro, sem importar de `domain/`.
- `src/app/identity/route-policy.test.ts`: trava o contrato com o pack e o `NAV_ROUTES` reais.

## Mudança pedida no AppShell (uma linha)
```ts
// antes
const guardedNavId = DEMO_ROUTE_POLICIES[pathname];
// depois
const guardedNavId = routeGuardNavId(pack?.navigation, NAV_ROUTES, pathname);
```
Importar `routeGuardNavId` de `@/engine/rbac/route-policy`; `DEMO_ROUTE_POLICIES` pode ser removida.
O `DemoRouteGuard` não muda (continua usando `canSeeNavItem` e o papel efetivo).

## Antes de fazer merge: QA obrigatório (o guarda passa de 2 para ~45 rotas)
1. Percorrer cada persona do seletor pelo menu: nenhum item visível pode abrir "Acesso negado".
2. Links internos entre telas (cartões, CTAs, "Ver radar completo") que apontam para rota fora do `roles`
   do papel passam a bloquear: ajustar o link ou incluir o papel no pack.
3. Conta real: colaborador em `/ondas`, `/experimentos` e `/atlas` deve ver "Acesso negado".
4. Itens sem rota em `NAV_ROUTES` (`evidences`, `living_map`, `admin`, `settings`) ficam fora do guarda.
5. 4 estados e mobile do bloco "Acesso negado" já existem no `DemoRouteGuard`; só conferir.

## Fora do escopo desta nota (decisão pendente)
- `/ondas`: o servidor aceita `actorRole` vindo do cliente e opera dados de demonstração em memória.
  Sem risco a dado real hoje; endurecer exige decidir se a demonstração para visitante continua aberta.
- Dashboards-casa (`/rh`, `/lider`, `/clevel`): vêm do item `overview` (todos os papéis). O servidor já
  protege o dado real; restringir a casca é decisão de produto.
- Esta política é fronteira de experiência. Não substitui `requireOrgAdmin`/RLS.

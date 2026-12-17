import { createFileRoute, Link } from "@tanstack/react-router";
import { Suspense } from "react";
import { z } from "zod";
import { AppShell, EmbeddedInShell } from "@/app/shell/AppShell";
import { PainelShell, keepPainelSearch } from "@/components/nr1/painel/PainelShell";
import { PainelGuiaHeader } from "@/components/nr1/painel/PainelGuiaHeader";
import { PainelTodoModule } from "@/components/nr1/painel/PainelTodoModule";
import { painelModulePage } from "@/components/nr1/painel/painel-module-content";
import { usePainelModules } from "@/components/nr1/painel/use-painel-modules";
import { usePainelView } from "@/components/nr1/painel/use-painel-view";
import { PAINEL_COPY, PAINEL_ROUTE } from "@/domain/nr1/painel-copy";

// Módulo interno do Painel do Ciclo GRO (W1). A funcionalidade abre DENTRO do layout do painel:
// a tela da rota original é renderizada sem a casca dela (EmbeddedInShell). A política de papel é a
// mesma do menu: só abre módulo que `usePainelModules` (route-policy da rota original) mostra; o
// servidor de cada tela continua sendo a fronteira do dado.
export const Route = createFileRoute("/nr1_/painel_/$modulo")({
  // passthrough: parâmetros próprios das telas (ex.: `cenario` do inventário) seguem até elas.
  validateSearch: z
    .object({
      ciclo: z.string().regex(/^(20[0-9]{2}|2100)-T[1-4]$/).optional(),
      // `.catch`: um `?demo=` malformado vira "sem demo" em vez de derrubar a página.
    demo: z.union([z.literal(1), z.literal("1"), z.literal(true)]).optional().catch(undefined),
    })
    .passthrough(),
  head: () => ({ meta: [{ title: PAINEL_COPY.pageTitle }] }),
  component: PainelModulePage,
});

function ModuleLoading() {
  return (
    <div role="status" aria-live="polite" className="space-y-4">
      <span className="sr-only">{PAINEL_COPY.modulo.loading}</span>
      <div className="h-28 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />
      <div className="h-64 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />
    </div>
  );
}

function PainelModulePage() {
  const { modulo } = Route.useParams();
  const search = Route.useSearch();
  const modules = usePainelModules();
  const { view } = usePainelView(search.demo !== undefined, search.ciclo);
  const module = modules.find((m) => m.id === modulo && m.id !== "visao");
  const Page = module?.destination.kind === "rota" ? painelModulePage(module.destination.to) : null;

  return (
    <AppShell>
      <PainelShell modules={modules} activeId={module?.id ?? modulo} orgName={view?.orgName}>
        {module && <PainelGuiaHeader moduleId={module.id} />}
        {module?.destination.kind === "a_fazer" ? (
          <PainelTodoModule module={module} />
        ) : Page ? (
          <EmbeddedInShell>
            <Suspense fallback={<ModuleLoading />}>
              <Page />
            </Suspense>
          </EmbeddedInShell>
        ) : (
          <section role="alert" className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <h1 className="font-serif text-2xl font-semibold">{PAINEL_COPY.modulo.notFoundTitle}</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{PAINEL_COPY.modulo.notFoundBody}</p>
            <Link
              to={PAINEL_ROUTE}
              search={keepPainelSearch as never}
              className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground"
            >
              {PAINEL_COPY.trailOverview}
            </Link>
          </section>
        )}
      </PainelShell>
    </AppShell>
  );
}

// Moldura de toda página interna do Painel do Ciclo GRO (W1/W3/W4): AppShell + PainelShell com o
// módulo ativo, cabeçalho do Guia MTE e a MESMA política de papel do menu (o módulo precisa estar
// entre os que `usePainelModules` mostra). Sem módulo visível → aviso, nunca a tela.
import type { ReactNode } from "react";
import { Link, useSearch } from "@tanstack/react-router";
import { AppShell } from "@/app/shell/AppShell";
import { PAINEL_COPY, PAINEL_ROUTE } from "@/domain/nr1/painel-copy";
import { PainelGuiaHeader } from "./PainelGuiaHeader";
import { PainelShell, keepPainelSearch } from "./PainelShell";
import { usePainelModules } from "./use-painel-modules";
import { usePainelView } from "./use-painel-view";

export function PainelModuleFrame({ moduleId, children }: { moduleId: string; children: (module: ReturnType<typeof usePainelModules>[number]) => ReactNode }) {
  const search = useSearch({ strict: false }) as { demo?: unknown; ciclo?: string };
  const modules = usePainelModules();
  const { view } = usePainelView(search.demo !== undefined, search.ciclo);
  const module = modules.find((m) => m.id === moduleId && m.id !== "visao");
  return (
    <AppShell>
      <PainelShell modules={modules} activeId={module?.id ?? moduleId} orgName={view?.orgName}>
        {module ? (
          <>
            <PainelGuiaHeader moduleId={module.id} />
            {children(module)}
          </>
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

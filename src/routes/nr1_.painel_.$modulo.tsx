import { createFileRoute } from "@tanstack/react-router";
import { Suspense } from "react";
import { z } from "zod";
import { EmbeddedInShell } from "@/app/shell/AppShell";
import { PainelModuleFrame } from "@/components/nr1/painel/PainelModuleFrame";
import { PainelTodoModule } from "@/components/nr1/painel/PainelTodoModule";
import { painelModulePage } from "@/components/nr1/painel/painel-module-content";
import { PAINEL_COPY } from "@/domain/nr1/painel-copy";

// Módulo interno do Painel do Ciclo GRO (W1). A funcionalidade abre DENTRO do layout do painel:
// a tela da rota original é renderizada sem a casca dela (EmbeddedInShell). A política de papel é a
// mesma do menu (PainelModuleFrame); o servidor de cada tela continua sendo a fronteira do dado.
export const Route = createFileRoute("/nr1_/painel_/$modulo")({
  // passthrough: parâmetros próprios das telas (ex.: `cenario` do inventário) seguem até elas.
  validateSearch: z
    .object({
      ciclo: z.string().regex(/^(20[0-9]{2}|2100)-T[1-4]$/).optional(),
      // `.catch`: um `?demo=` malformado vira "sem demo" em vez de derrubar a página.
      demo: z.union([z.literal(1), z.literal("1"), z.literal(true)]).optional().catch(undefined),
      // W5 · abre a /matriz direto na lente de importância (link do Mundo do Driver e do atalho).
      lente: z.literal("importancia").optional().catch(undefined),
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
  return (
    <PainelModuleFrame moduleId={modulo}>
      {(module) => {
        if (module.destination.kind === "a_fazer") return <PainelTodoModule module={module} />;
        const Page = painelModulePage(module.destination.to);
        if (!Page) return null;
        return (
          <EmbeddedInShell>
            <Suspense fallback={<ModuleLoading />}>
              <Page />
            </Suspense>
          </EmbeddedInShell>
        );
      }}
    </PainelModuleFrame>
  );
}

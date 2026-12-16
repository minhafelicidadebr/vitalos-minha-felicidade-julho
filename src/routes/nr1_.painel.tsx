import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { AppShell } from "@/app/shell/AppShell";
import { PainelShell } from "@/components/nr1/painel/PainelShell";
import { PainelTodoModule } from "@/components/nr1/painel/PainelTodoModule";
import { PainelHero } from "@/components/nr1/painel/PainelHero";
import { usePainelModules } from "@/components/nr1/painel/use-painel-modules";
import { PAINEL_COPY } from "@/domain/nr1/painel-copy";

// Painel do Ciclo GRO (RH e SST designado). Casca com 4 fases e 14 módulos; módulos que ainda não
// existem abrem aqui (`?modulo=`) no estado "a fazer". O servidor resolve papel e organização.
export const Route = createFileRoute("/nr1_/painel")({
  validateSearch: z.object({
    ciclo: z.string().regex(/^(20[0-9]{2}|2100)-T[1-4]$/).optional(),
    modulo: z.string().max(40).optional(),
  }),
  head: () => ({ meta: [{ title: PAINEL_COPY.pageTitle }] }),
  component: PainelPage,
});

function PainelPage() {
  const search = Route.useSearch();
  const modules = usePainelModules();
  const todo = modules.find((m) => m.id === search.modulo && m.destination.kind === "a_fazer");
  return (
    <AppShell>
      <PainelShell modules={modules} activeId={todo?.id ?? "visao"}>
        {todo ? (
          <PainelTodoModule module={todo} />
        ) : (
          <PainelHero orgName={PAINEL_COPY.orgFallback} referenceDate={new Date().toISOString().slice(0, 10)} demo={false} onRoteiro={() => undefined} />
        )}
      </PainelShell>
    </AppShell>
  );
}

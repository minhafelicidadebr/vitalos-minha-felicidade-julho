import { createFileRoute, Link } from "@tanstack/react-router";
import { PlayCircle } from "lucide-react";
import { useEffectiveRole } from "@/app/identity/useEffectiveRole";
import { usePack } from "@/engine/pack";
import { AppShell } from "@/app/shell/AppShell";
import { Q2DemoWalkthrough, parseQ2DemoSearch } from "@/features/guide/Q2DemoWalkthrough";
import { ColaboradorDashboard } from "@/app/dashboards/colaborador/ColaboradorDashboard";

export const Route = createFileRoute("/colaborador")({
  validateSearch: parseQ2DemoSearch,
  head: () => ({
    meta: [{ title: "Dashboard — 4 Lentes VitalOS™" }],
  }),
  component: ColaboradorPage,
});

function ColaboradorPage() {
  const role = useEffectiveRole();
  const { packId } = usePack();
  return (
    <AppShell>
      <Q2DemoWalkthrough step="equipe" search={Route.useSearch()} />
      {packId === "enterprise" && role.source !== "pending" && role.roleId === "COLABORADOR" && (
        <aside aria-labelledby="pilula-bem-estar" className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/25 bg-card p-4">
            <div>
              <p className="text-sm font-semibold text-primary">Pílula da ciência da felicidade · Sugestão editorial</p>
              <h2 id="pilula-bem-estar" className="mt-1 font-serif text-xl">Como criar espaço para se concentrar?</h2>
            </div>
            <Link to="/bem-estar-tv" search={{ episodio: "flow" }} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-ring">
              <PlayCircle aria-hidden className="size-4 shrink-0" /> Explorar na Bem-Estar TV
            </Link>
          </div>
        </aside>
      )}
      <ColaboradorDashboard />
    </AppShell>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { WellbeingTv } from "@/app/academia/WellbeingTv";
import { AppShell } from "@/app/shell/AppShell";
import { useEffectiveRole } from "@/app/identity/useEffectiveRole";

export const Route = createFileRoute("/bem-estar-tv")({
  validateSearch: (search: Record<string, unknown>): { episodio?: string } => ({
    episodio: typeof search.episodio === "string" ? search.episodio : undefined,
  }),
  head: () => ({ meta: [{ title: "Bem-Estar TV — VitalOS" }] }),
  component: WellbeingTvPage,
});

function WellbeingTvPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const role = useEffectiveRole();

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-6 sm:px-6">
        <Link to="/academia" className="inline-flex min-h-11 items-center rounded text-sm font-semibold text-primary focus-visible:ring-2 focus-visible:ring-ring">
          ← Voltar à Academia
        </Link>
        <WellbeingTv
          episodeId={search.episodio}
          effectiveRole={role.source === "pending" ? "" : role.roleId === "LIDER_EQUIPE" ? "lideranca" : role.roleId === "COLABORADOR" ? "colaborador" : ""}
          onEpisodeChange={(episodio) => { void navigate({ search: { episodio } }); }}
        />
      </div>
    </AppShell>
  );
}

import { TvReflection } from "@/features/florencia/TvReflection";
import { stills } from "@/features/florencia/cine-stills";
import { TvSeasons, tvFilm } from "@/features/florencia/TvSeasons";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/app/shell/AppShell";
import { useEffectiveRole } from "@/app/identity/useEffectiveRole";
import { usePack } from "@/engine/pack";
import { episodes, tv, tvEnabled } from "@/domain/wellbeing-tv";
import { WellbeingTv } from "@/features/florencia/WellbeingTv";
import hero from "@/assets/academia-lab-q3.webp";
export const Route = createFileRoute("/bem-estar-tv")({
  validateSearch: (s: Record<string, unknown>) => ({
    episodio: typeof s.episodio === "string" ? s.episodio : undefined,
  }),
  component: Page,
});
function Page() {
  const navigate = Route.useNavigate();
  const role = useEffectiveRole();
  const { status, index, packId, reload } = usePack();
  const id = Route.useSearch().episodio ?? (role.roleId === "LIDER_EQUIPE" ? "retorno" : "flow");
  const film = tvFilm(id);
  const openEpisode = (episodio: string) => {
    void navigate({ search: { episodio }, hash: "tv-episode" }).then(() =>
      document.getElementById("tv-episode")?.focus(),
    );
  };
  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-5 px-4 py-6">
        <Link className="inline-flex min-h-11 items-center underline" to="/academia">
          ← {tv.back}
        </Link>
        <h1 className="relative isolate overflow-hidden rounded-2xl bg-black px-6 py-12 sm:py-16 font-serif text-4xl sm:text-5xl text-white">
          <img
            alt=""
            className="absolute inset-0 -z-10 size-full object-cover opacity-50"
            src={stills[tvFilm(id)?.id ?? ""] ?? hero}
          />
          <span className="absolute inset-0 -z-10 bg-gradient-to-r from-black/90 to-transparent" />
          {tv.title}
        </h1>
        {role.source === "pending" || status.state === "loading" || status.state === "idle" ? (
          <p role="status">{tv.loading}</p>
        ) : status.state === "error" || !index ? (
          <div role="alert">
            {tv.error} <button onClick={() => void reload()}>{tv.retry}</button>
          </div>
        ) : tvEnabled(packId, role.source) ? (
          <>
            <p>{tv.intro}</p>
            <nav aria-label={tv.title} className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {episodes.map((e) => (
                <Link
                  key={e.id}
                  to="/bem-estar-tv"
                  search={{ episodio: e.id }}
                  hash="tv-episode"
                  activeOptions={{ exact: true }}
                  className={
                    "flex min-h-11 items-center rounded-xl border p-3 font-semibold " +
                    (id === e.id || (tvFilm(id) && tvFilm(id) === tvFilm(e.id))
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-accent")
                  }
                >
                  {e.title}
                </Link>
              ))}
            </nav>
            <TvSeasons key={role.roleId} id={id} open={openEpisode} />
            <div id="tv-episode" tabIndex={-1} className="scroll-mt-24 space-y-4">
              <WellbeingTv key={role.roleId} id={id} />
              {film && <TvReflection key={film.id} film={film} open={openEpisode} />}
            </div>
          </>
        ) : (
          <p>{tv.unavailable}</p>
        )}
      </div>
    </AppShell>
  );
}

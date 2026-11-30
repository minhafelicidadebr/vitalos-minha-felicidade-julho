import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/app/shell/AppShell";
import { TvPage, type TvSearch } from "@/app/bem-estar-tv/TvPage";

// Bem-Estar TV · Academia Viva 2.0. Filtros e episódio aberto ficam na URL: voltar ao catálogo restaura a posição.
const KEYS = ["e", "q", "lens", "dim", "prof", "dur", "cap", "editorial"] as const;

export const Route = createFileRoute("/bem-estar-tv")({
  head: () => ({ meta: [{ title: "Bem-Estar TV · Academia — 4 Lentes VitalOS™" }] }),
  validateSearch: (raw: Record<string, unknown>): TvSearch => {
    const out: TvSearch = {};
    for (const k of KEYS) {
      const v = raw[k];
      if (typeof v === "string" && v.length > 0 && v.length <= 120) out[k] = v;
    }
    return out;
  },
  component: BemEstarTvRoute,
});

function BemEstarTvRoute() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/bem-estar-tv" });
  return (
    <AppShell>
      <TvPage
        search={search}
        onSearch={(next) => void navigate({ search: next, replace: false })}
      />
    </AppShell>
  );
}

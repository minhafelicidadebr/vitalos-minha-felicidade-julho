import { ArrowLeft, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { labRoleForEffectiveRole } from "@/app/academia/effective-lab-role";
import { useEffectiveRole } from "@/app/identity/useEffectiveRole";
import { FIRST_LOT } from "@/domain/bem-estar-tv/first-lot";
import { searchCatalog, type CatalogFilters } from "@/engine/bemestar-tv/catalog";
import { recommend, type AggregateSignal } from "@/engine/bemestar-tv/recommend";
import type { Lens, Profile } from "@/engine/bemestar-tv/types";
import { EpisodePanel, EpisodePlayer } from "./EpisodePanel";
import { EpisodeCard, PROFILE_LABEL, secondaryBtn, TvHero, WhyDialog } from "./TvParts";
import { EMPTY_PROGRESS, loadProgress, saveProgress, type TvProgress } from "./tv-state";

export interface TvSearch {
  e?: string;
  q?: string;
  lens?: string;
  dim?: string;
  prof?: string;
  dur?: string;
  cap?: string;
  editorial?: string;
}

const EPISODES = FIRST_LOT;
const LENSES: Lens[] = ["Q1", "Q2", "Q3", "Q4", "Q5"];
const DIMENSIONS = ["relacionamentos", "engajamento", "significado", "realizacao"];
type SignalDemo = "none" | "authorized" | "protected";

function previewEnabled(search: TvSearch): boolean {
  return (
    search.editorial === "1" ||
    Boolean((import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV)
  );
}

export function TvPage({
  search,
  onSearch,
}: {
  search: TvSearch;
  onSearch: (next: TvSearch) => void;
}) {
  const role = useEffectiveRole();
  const profile: Profile | null = useMemo(() => {
    const r = labRoleForEffectiveRole(role.roleId);
    return r === "gestor" || r === null ? null : r;
  }, [role.roleId]);
  const now = useMemo(() => new Date(), []);
  const preview = previewEnabled(search);
  const [progress, setProgress] = useState<TvProgress>(EMPTY_PROGRESS);
  const [signalDemo, setSignalDemo] = useState<SignalDemo>("none");
  const [theme, setTheme] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const catalogRef = useRef<HTMLElement>(null);
  const recRef = useRef<HTMLElement>(null);
  const lastOpened = useRef<string | null>(null);

  useEffect(() => setProgress(loadProgress()), []);
  const update = (p: TvProgress) => {
    setProgress(p);
    saveProgress(p);
  };

  const filters: CatalogFilters = {
    query: search.q ?? "",
    lens: (LENSES as string[]).includes(search.lens ?? "") ? (search.lens as Lens) : null,
    dimension: search.dim ?? null,
    profile: (["colaborador", "lideranca", "rh", "sst"] as string[]).includes(search.prof ?? "")
      ? (search.prof as Profile)
      : null,
    duration: (["short", "medium", "long"] as string[]).includes(search.dur ?? "")
      ? (search.dur as "short" | "medium" | "long")
      : null,
    captions: search.cap === "unverified" ? "unverified" : null,
  };
  const results = useMemo(
    () => searchCatalog(EPISODES, filters, now, { preview }),
    [search, now, preview],
  ); // eslint-disable-line react-hooks/exhaustive-deps
  const activeCount = [
    filters.query,
    filters.lens,
    filters.dimension,
    filters.profile,
    filters.duration,
    filters.captions,
  ].filter(Boolean).length;

  const signals: AggregateSignal[] =
    signalDemo === "none"
      ? []
      : [
          {
            dimension: "satisfacao_empresa",
            lens: "Q2",
            published: true,
            authorizedForSession: signalDemo === "authorized",
            suppressed: signalDemo === "protected",
          },
        ];
  const recs = useMemo(
    () =>
      recommend(EPISODES, {
        now,
        role: profile,
        moduleEnabled: true,
        phase: "Q2",
        signals,
        preferredTheme: theme,
        dismissed,
        preview,
      }),
    [now, profile, signalDemo, theme, dismissed, preview], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const open = EPISODES.find((e) => e.id === search.e) ?? null;
  const set = (patch: Partial<TvSearch>) => onSearch({ ...search, ...patch });

  // Ao voltar ao catálogo, devolve o foco ao cartão do episódio aberto.
  useEffect(() => {
    if (!open && lastOpened.current) {
      document.getElementById(`tv-card-${lastOpened.current}`)?.focus();
      lastOpened.current = null;
    }
  }, [open]);

  if (role.source === "pending") {
    return (
      <p role="status" aria-busy="true" className="mx-auto max-w-3xl px-4 py-10 text-sm">
        Verificando o seu perfil…
      </p>
    );
  }

  if (open) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-4 pb-28 pt-6 sm:px-6">
        <button
          type="button"
          onClick={() => {
            lastOpened.current = open.id;
            set({ e: undefined });
          }}
          className={secondaryBtn}
        >
          <ArrowLeft aria-hidden="true" className="size-4" /> Voltar à biblioteca
        </button>
        <header>
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            {open.id} · {open.tags.lenses.join(" · ")} · {open.year}
          </p>
          <h1 className="mt-1 font-serif text-3xl text-foreground">{open.titlePt}</h1>
          <p className="text-sm text-muted-foreground">{open.speaker}</p>
        </header>
        <div className="grid min-w-0 gap-5 lg:grid-cols-[1.15fr_1fr]">
          <EpisodePlayer ep={open} now={now} preview={preview} />
          <EpisodePanel
            ep={open}
            profile={profile}
            progress={progress}
            onProgress={update}
            now={now}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pb-28 pt-6 sm:px-6">
      <TvHero
        onExplore={() => {
          catalogRef.current?.scrollIntoView({ block: "start" });
          catalogRef.current?.focus();
        }}
        onRecommended={() => {
          recRef.current?.scrollIntoView({ block: "start" });
          recRef.current?.focus();
        }}
      />

      <section
        ref={recRef}
        tabIndex={-1}
        aria-labelledby="tv-rec"
        className="space-y-3 focus:outline-none"
      >
        <h2 id="tv-rec" className="font-serif text-2xl">
          Para o seu papel{profile ? ` · ${PROFILE_LABEL[profile]}` : ""}
        </h2>
        {!profile && (
          <p className="rounded-xl border border-border p-3 text-sm">
            Não há um perfil de estudo para a sua conta. Explore a biblioteca inteira abaixo.
          </p>
        )}
        {profile && recs.items.length === 0 && (
          <p className="rounded-xl border border-border p-3 text-sm">{recs.empty}</p>
        )}
        <ul className="grid gap-3 md:grid-cols-3">
          {recs.items.map((r) => (
            <li
              key={r.episode.id}
              className="flex min-w-0 flex-col gap-2 rounded-2xl border border-primary/30 bg-primary/5 p-4 text-sm"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                {r.basis === "sinal_agregado"
                  ? "Com base em leitura agregada autorizada"
                  : r.basis === "tema_escolhido"
                    ? "Tema escolhido"
                    : "Curadoria por fase e papel"}
              </p>
              <p className="font-serif text-lg leading-snug">{r.episode.titlePt}</p>
              <p className="text-muted-foreground">Você pratica: {r.competency}</p>
              <div className="mt-auto flex flex-wrap gap-2">
                <button
                  type="button"
                  className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
                  onClick={() => set({ e: r.episode.id })}
                >
                  Assistir e praticar
                </button>
                <button
                  type="button"
                  className="min-h-11 rounded-xl px-3 text-xs underline"
                  onClick={() => setDismissed((d) => [...d, r.episode.id])}
                >
                  Dispensar
                </button>
              </div>
              <WhyDialog rec={r} profile={profile!} />
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <label className="flex items-center gap-2">
            <span>Tema que prefiro:</span>
            <select
              value={theme ?? ""}
              onChange={(e) => setTheme(e.target.value || null)}
              className="min-h-11 rounded-xl border border-border bg-background px-3"
            >
              <option value="">Sem preferência</option>
              <option value="escuta">Escuta</option>
              <option value="confianca">Confiança</option>
              <option value="autonomia">Autonomia</option>
              <option value="forcas">Forças</option>
            </select>
          </label>
          {dismissed.length > 0 && (
            <button
              type="button"
              className="min-h-11 text-xs underline"
              onClick={() => setDismissed([])}
            >
              Restaurar indicações dispensadas
            </button>
          )}
        </div>
        {preview && (
          <fieldset className="rounded-xl border border-dashed border-amber-500/50 p-3 text-xs">
            <legend className="px-1 font-semibold">
              Prévia editorial · estado da leitura (dados sintéticos)
            </legend>
            <div className="flex flex-wrap gap-3">
              {(
                [
                  ["none", "Sem leitura publicada"],
                  ["authorized", "Leitura agregada autorizada"],
                  ["protected", "Leitura protegida"],
                ] as const
              ).map(([v, l]) => (
                <label key={v} className="flex min-h-11 items-center gap-2">
                  <input
                    type="radio"
                    name="sig"
                    checked={signalDemo === v}
                    onChange={() => setSignalDemo(v)}
                  />{" "}
                  {l}
                </label>
              ))}
            </div>
            <p className="mt-1 text-muted-foreground">
              A leitura institucional ainda não está conectada a esta biblioteca; os estados acima
              validam as regras antes da conexão.
            </p>
          </fieldset>
        )}
      </section>

      <section
        ref={catalogRef}
        tabIndex={-1}
        aria-labelledby="tv-cat"
        className="space-y-3 focus:outline-none"
      >
        <h2 id="tv-cat" className="font-serif text-2xl">
          Biblioteca
        </h2>
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Buscar por título, autor, tema ou competência</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              value={search.q ?? ""}
              onChange={(e) => set({ q: e.target.value || undefined })}
              placeholder="Buscar por título, autor, tema ou competência"
              className="min-h-11 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-sm"
            />
          </label>
          <button
            type="button"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((v) => !v)}
            className={`${secondaryBtn} md:hidden`}
          >
            <SlidersHorizontal aria-hidden="true" className="size-4" /> Filtros
            {activeCount ? ` (${activeCount})` : ""}
          </button>
        </div>
        <div
          className={`${filtersOpen ? "grid" : "hidden"} gap-2 sm:grid-cols-2 md:grid md:grid-cols-5`}
        >
          {(
            [
              ["Lente", "lens", LENSES.map((l) => [l, l])],
              ["Dimensão", "dim", DIMENSIONS.map((d) => [d, d])],
              [
                "Perfil",
                "prof",
                (Object.keys(PROFILE_LABEL) as Profile[]).map((p) => [p, PROFILE_LABEL[p]]),
              ],
              [
                "Duração",
                "dur",
                [
                  ["short", "Até 10 min"],
                  ["medium", "10 a 20 min"],
                  ["long", "Mais de 20 min"],
                ],
              ],
              ["Legenda", "cap", [["unverified", "Ainda não verificada"]]],
            ] as const
          ).map(([label, key, opts]) => (
            <label key={key} className="text-xs">
              <span className="font-medium">{label}</span>
              <select
                value={(search as Record<string, string | undefined>)[key] ?? ""}
                onChange={(e) => set({ [key]: e.target.value || undefined } as Partial<TvSearch>)}
                className="mt-1 block min-h-11 w-full rounded-xl border border-border bg-background px-2 text-sm"
              >
                <option value="">Todos</option>
                {opts.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        {activeCount > 0 && (
          <p className="flex flex-wrap items-center gap-2 text-sm" role="status">
            {results.length} episódio(s) com {activeCount} filtro(s) ativo(s).
            <button
              type="button"
              className="min-h-11 underline"
              onClick={() => onSearch({ editorial: search.editorial })}
            >
              Limpar filtros
            </button>
          </p>
        )}
        {results.length === 0 ? (
          <div role="status" className="rounded-xl border border-dashed border-border p-6 text-sm">
            <p className="font-medium">
              {EPISODES.length && activeCount === 0
                ? "A biblioteca está em revisão editorial."
                : "Nenhum episódio com esses filtros."}
            </p>
            <p className="mt-1 text-muted-foreground">
              {activeCount === 0
                ? "Os episódios aparecem aqui quando a curadoria os publica."
                : "Tente limpar os filtros ou buscar por outro tema."}
            </p>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((e) => (
              <EpisodeCard
                key={e.id}
                ep={e}
                watched={progress.watched.includes(e.id)}
                onOpen={(id) => set({ e: id })}
              />
            ))}
          </ul>
        )}
        <p className="text-xs text-muted-foreground">
          Os vídeos são do TED e abrem na fonte oficial. A VitalOS escreve a ficha, a prática e a
          revisão. Assistir não altera o seu índice.
        </p>
      </section>
    </div>
  );
}

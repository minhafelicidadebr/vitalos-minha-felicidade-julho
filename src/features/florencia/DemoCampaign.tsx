import { useState, type ReactNode } from "react";
import {
  campaignFilms,
  simulateCampaign,
  snapshot,
  useDemoCampaign,
  type Campaign,
} from "./demo-campaign";
import { dimensions, findFilms, type Film } from "./cine-search";
import { collections } from "./cine-progress";
import { stills } from "./cine-stills";

const field =
  "min-h-11 w-full min-w-0 rounded-xl border bg-background px-3 text-sm text-foreground focus-visible:ring-2";
const action =
  "min-h-11 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50 focus-visible:ring-2";

export function CampaignCard({
  campaign,
  children,
  preview = false,
}: {
  campaign: Campaign;
  children?: ReactNode;
  preview?: boolean;
}) {
  const films = campaignFilms(campaign);
  const first = films[0]!;
  return (
    <div className="overflow-hidden rounded-2xl border bg-card text-card-foreground [overflow-wrap:anywhere]">
      <div
        className="bg-cover bg-center p-5 text-white"
        style={{
          backgroundImage: `linear-gradient(100deg,#052922 5%,#072d27d9 52%,#06251f55),url("${stills[first.id] ?? Object.values(stills)[first.batch - 1]}")`,
        }}
      >
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-200">
          {preview ? "Prévia" : "Demonstração"} · Seleção do RH
        </p>
        <h3 className="my-3 max-w-[26ch] font-serif text-2xl leading-tight">{campaign.title}</h3>
        <p className="text-sm">
          Cine TED · {films.length} {films.length === 1 ? "aula" : "aulas"} · Participação opcional
        </p>
      </div>
      <div className="space-y-2 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Para começar
        </p>
        <p className="font-serif text-xl">{first.title}</p>
        <p className="text-sm">
          {first.author} · {first.labels.join(" · ")}
        </p>
        {children}
      </div>
    </div>
  );
}

export function DemoCampaignFeed({ children }: { children: ReactNode }) {
  const active = useDemoCampaign();
  return active ? <CampaignCard campaign={active}>{children}</CampaignCard> : null;
}

export function CampaignShelf({ open }: { open: (film: Film, origin: HTMLButtonElement) => void }) {
  const active = useDemoCampaign();
  if (!active) return null;
  return (
    <section
      id="cine-campanha"
      tabIndex={-1}
      className="scroll-mt-24 border-b p-4"
      aria-label="Campanha do RH"
    >
      <h3 className="break-words font-serif text-2xl">{active.title}</h3>
      <p className="my-2 text-sm">
        Seleção do RH · Demonstração · Siga a sequência sugerida ou escolha outra aula.
      </p>
      <div className="max-h-72 overflow-y-auto">
        {campaignFilms(active).map((f, i) => (
          <button
            type="button"
            aria-haspopup="dialog"
            key={f.id}
            className="flex min-h-11 w-full items-center gap-3 border-t p-3 text-left text-sm hover:bg-muted focus-visible:ring-2 focus-visible:ring-inset"
            onClick={(e) => open(f, e.currentTarget)}
          >
            <span className="rounded-full bg-primary px-2 py-1 text-primary-foreground">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span>
              {f.title}
              <span className="block text-xs text-muted-foreground">
                {f.author} · {f.id}
              </span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function DemoCampaignEditor() {
  const active = useDemoCampaign();
  const [title, setTitle] = useState(active?.title ?? "Semana da escuta e colaboração");
  const [ids, setIds] = useState<readonly string[]>(active?.ids ?? []);
  const [query, search] = useState("");
  const [pillar, filter] = useState("");
  const [batch, setBatch] = useState("");
  const matches = findFilms(query, pillar, batch);
  const draft = snapshot({ title, ids });
  const selected = campaignFilms({ ids, title });
  const same =
    active && draft && draft.title === active.title && draft.ids.join() === active.ids.join();
  function toggle(id: string) {
    setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }
  return (
    <details className="min-w-0 rounded-3xl border bg-card text-card-foreground shadow-sm">
      <summary className="cursor-pointer rounded-3xl bg-gradient-to-r from-[#06332b] to-[#165648] p-5 font-serif text-xl text-white focus-visible:ring-2">
        Curadoria educacional do RH · Cine TED{" "}
        <span className="block pt-2 font-sans text-sm text-amber-100">
          Demonstração ·{" "}
          {active ? "Campanha em destaque" : "Criar campanha com 45 palestras disponíveis"}
        </span>
      </summary>
      <div className="space-y-4 p-4 sm:p-6">
        <p className="text-sm">
          Apenas nesta demonstração empresarial. Use um título fictício. A seleção desaparece ao
          recarregar e não envia notificações.
        </p>
        <div
          aria-live="polite"
          className="rounded-xl bg-muted p-3 text-sm [overflow-wrap:anywhere]"
        >
          {active ? (
            <>
              <strong>No feed · {active.title}</strong> · {active.ids.length}{" "}
              {active.ids.length === 1 ? "aula" : "aulas"}
              {!same && " · Alterações em rascunho"}{" "}
              <button
                type="button"
                className="min-h-11 px-2 underline"
                onClick={() => simulateCampaign(null)}
              >
                Retirar do feed
              </button>
            </>
          ) : (
            "Nenhuma campanha no feed."
          )}
        </div>
        <label className="block text-sm font-semibold">
          Nome da campanha
          <input
            className={field + " mt-1"}
            value={title}
            maxLength={72}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <div className="grid min-w-0 gap-5 md:grid-cols-2">
          <div className="min-w-0 space-y-2">
            <h3 className="font-serif text-xl">1. Escolha as aulas</h3>
            <input
              className={field}
              type="search"
              aria-label="Pesquisar no catálogo do RH"
              placeholder="Tema, palestrante ou TED-039"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="Dimensão da campanha"
              className={field}
              value={pillar}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">Todas as dimensões</option>
              {Object.entries(dimensions).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <select
              aria-label="Coleção da campanha"
              className={field}
              value={batch}
              onChange={(e) => setBatch(e.target.value)}
            >
              <option value="">Todas as coleções</option>
              {collections.map((c) => (
                <option key={c.batch} value={c.batch}>
                  {c.title}
                </option>
              ))}
            </select>
            <p className="text-xs" aria-live="polite">
              {matches.length} de 45 aulas · {ids.length} na campanha
            </p>
            <div className="max-h-80 overflow-y-auto rounded-xl border">
              {!matches.length && (
                <p className="p-4 text-sm">
                  Nenhum resultado. Tente outro termo ou remova um filtro.
                </p>
              )}
              {matches.map((f) => (
                <label
                  key={f.id}
                  className="flex cursor-pointer items-start gap-3 border-b p-3 text-sm hover:bg-muted has-[:checked]:bg-primary/10"
                >
                  <input
                    type="checkbox"
                    checked={ids.includes(f.id)}
                    className="mt-1 size-4 shrink-0"
                    onChange={() => toggle(f.id)}
                  />
                  <span>
                    {f.title}
                    <span className="block text-xs text-muted-foreground">
                      {f.id} · {f.author}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </div>
          <div className="min-w-0 space-y-3">
            <h3 className="font-serif text-xl">2. Confira o feed</h3>
            {draft ? (
              <CampaignCard preview campaign={draft} />
            ) : (
              <p className="rounded-xl border border-dashed p-4">
                Informe um título e escolha pelo menos uma aula.
              </p>
            )}
            <ol className="max-h-60 overflow-y-auto">
              {selected.map((f, i) => (
                <li key={f.id} className="border-b py-2 text-sm">
                  <p>
                    {i + 1}. {f.title}
                  </p>
                  {i > 0 && (
                    <button
                      type="button"
                      className="min-h-11 pr-3 underline"
                      aria-label={"Destacar " + f.id}
                      onClick={() => setIds([f.id, ...ids.filter((x) => x !== f.id)])}
                    >
                      Destacar
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={"Remover " + f.id}
                    className="min-h-11 underline"
                    onClick={() => toggle(f.id)}
                  >
                    Remover
                  </button>
                </li>
              ))}
            </ol>
            <button
              type="button"
              className={action}
              disabled={!draft || !!same}
              onClick={() => {
                if (draft) simulateCampaign(draft);
              }}
            >
              {active ? "Atualizar campanha na demo" : "Exibir no feed da demo"}
            </button>
          </div>
        </div>
      </div>
    </details>
  );
}

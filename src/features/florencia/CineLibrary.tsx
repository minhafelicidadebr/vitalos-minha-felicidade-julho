import { cinePlayer } from "@/domain/cine-player";
import { TedPlayer } from "./TedPlayer";
import { useImperativeHandle } from "react";
import { useCinemaVisit } from "./CineVisit";
import { CampaignShelf } from "./DemoCampaign";
import { ImpactWheel } from "./ImpactWheel";
import { useWheelSound } from "./useWheelSound";
import { earnedCollection } from "./cine-progress";
import { Statement } from "./Statement";
import {
  Sun,
  Heart,
  Compass,
  Shield,
  Handshake,
  Target,
  Palette,
  Leaf,
  Briefcase,
} from "lucide-react";
import { CinePassport } from "./CinePassport";
import { collections } from "./cine-progress";
import { CineLab } from "./CineLab";
import { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { catalogue, dimensions, findFilms, related, officialImage, type Film } from "./cine-search";
import { Poster, posterUrl } from "./CinePoster";
import { talkUrl, embedUrl } from "./discoveries";
const field =
  "min-h-11 min-w-0 rounded-xl border bg-background px-3 text-sm text-foreground focus-visible:ring-2";
const cta =
  "min-h-11 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground focus-visible:ring-2";
export function CineLibrary({ openLab }: { openLab: (id: string) => void }) {
  const [limit, show] = useState(9);
  const [film, select] = useState<Film | null>(null);
  const [playing, play] = useState(false);
  const practice = useRef<HTMLHeadingElement>(null);
  const origin = useRef<HTMLButtonElement | null>(null);

  const [message, status] = useState("");
  const [busy, loading] = useState(false);
  const sound = useWheelSound(false);
  const [unlocked, setUnlocked] = useState<string | null>(null);
  const {
    marks,
    cards,
    setCards,
    covers,
    setCovers,
    toggleMark,
    open,
    query,
    setQuery,
    pillar,
    setPillar,
    batch,
    setBatch,
    labs,
    setLabs,
    interest,
    setInterest,
  } = useCinemaVisit();
  useImperativeHandle(open, () => openFilm);
  const results = useRef<HTMLDivElement>(null);
  function openFilm(f: Film, button: HTMLButtonElement) {
    setUnlocked(null);
    origin.current = button;
    play(false);
    select(f);
  }
  const heading = useRef<HTMLHeadingElement>(null);
  function visit(target: Film) {
    play(false);
    setUnlocked(null);
    select(target);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.closest("[role=dialog]")?.scrollTo?.(0, 0);
    });
  }
  const earned = film && earnedCollection(film.batch, marks);
  const Emblem = [Sun, Heart, Compass, Shield, Handshake, Target, Palette, Leaf, Briefcase][
    (film?.batch ?? 1) - 1
  ]!;
  const matches = findFilms(query, pillar, batch, labs);
  const next = film && related(film);
  const image = (f: Film) => posterUrl(f, covers);
  async function load() {
    loading(true);
    status("Consultando capas do TED…");
    const pending = catalogue.filter((f) => !image(f));
    let count = 0;
    async function run() {
      while (pending.length) {
        const f = pending.shift()!;
        try {
          const res = await fetch(
            "https://www.ted.com/services/v1/oembed.json?url=" + encodeURIComponent(talkUrl(f)),
            {
              credentials: "omit",
              referrerPolicy: "no-referrer",
              signal: AbortSignal.timeout(4500),
            },
          );
          if (!res.ok) {
            if (res.status === 403 || res.status === 429) pending.length = 0;
            continue;
          }
          const src = officialImage((await res.json()).thumbnail_url);
          if (src) {
            count++;
            setCovers((old) => ({ ...old, [f.id]: src }));
          }
        } catch {
          pending.length = 0;
        }
      }
    }
    await Promise.all([run(), run(), run()]);
    loading(false);
    status(
      count
        ? `Novas referências de capa recebidas: ${count}. Onde a imagem falhar, usamos arte da Academia.`
        : "O TED não forneceu novas capas. As imagens ilustrativas continuam disponíveis.",
    );
  }
  return (
    <section
      aria-label="Catálogo Cine TED"
      id="passaporte-cineted"
      tabIndex={-1}
      className="scroll-mt-24 min-w-0 overflow-hidden rounded-3xl border bg-card text-card-foreground"
    >
      <CampaignShelf open={openFilm} />
      <header className="bg-gradient-to-br from-[#062b24] to-[#145144] p-5 text-white sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-200">
          Academia Felicidade para Todos · Educar
        </p>
        <h2 className="my-2 font-serif text-3xl">Cine TED · 45 palestras</h2>
        <p className="text-sm">
          O que você quer experimentar no trabalho? Busque por tema ou escolha uma dimensão PERMA+V.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <input
            type="search"
            aria-label="Buscar palestra"
            placeholder="Título, tema, pessoa ou TED-039"
            className={field + " sm:col-span-2"}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              show(9);
            }}
          />
          <select
            className={field}
            aria-label="Dimensão PERMA+V"
            value={pillar}
            onChange={(e) => {
              setPillar(e.target.value);
              show(9);
            }}
          >
            <option value="">Todas as dimensões</option>
            {Object.entries(dimensions).map(([k, v]) => (
              <option key={k} value={k}>
                {k} · {v}
              </option>
            ))}
          </select>
          <select
            className={field}
            aria-label="Coleção"
            value={batch}
            onChange={(e) => {
              setBatch(e.target.value);
              show(9);
            }}
          >
            <option value="">Todas as coleções</option>
            {collections.map((c, i) => (
              <option key={i} value={i + 1}>
                {i + 1} · {c.title}
              </option>
            ))}
          </select>
        </div>
        <label className="mt-2 flex min-h-11 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={labs}
            onChange={(e) => {
              setLabs(e.target.checked);
              show(9);
            }}
          />
          Só as nove práticas da declaração
        </label>
        <CinePassport
          interest={interest}
          setInterest={setInterest}
          ids={marks}
          matches={matches}
          open={openFilm}
          filter={[
            pillar && dimensions[pillar as keyof typeof dimensions],
            batch && "Coleção " + batch,
            query.trim() && "Busca atual",
            labs && "Práticas da declaração",
          ]
            .filter(Boolean)
            .join(" · ")}
          choose={(n) => {
            setQuery("");
            setPillar("");
            setBatch(String(n));
            setLabs(false);
            show(9);
            requestAnimationFrame(() => {
              results.current?.focus();
              results.current?.scrollIntoView?.({ block: "start" });
            });
          }}
        />
        {cards.size > 0 && (
          <details className="mt-3 rounded-xl border border-amber-200/40 p-3">
            <summary className="cursor-pointer py-2">
              Meus cartões nesta visita · {cards.size}
            </summary>
            {catalogue
              .filter((f) => cards.has(f.id))
              .map((f) => (
                <div key={f.id} className="mt-2 rounded-xl bg-white/10 p-3 text-sm">
                  <p>{f.practice}</p>
                  <button
                    type="button"
                    className="min-h-11 text-amber-200 underline"
                    onClick={(e) => openFilm(f, e.currentTarget)}
                  >
                    Revisitar {f.id} · {f.title}
                  </button>
                </div>
              ))}
          </details>
        )}
      </header>
      <div ref={results} tabIndex={-1} className="space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span aria-live="polite">{matches.length} de 45 palestras</span>
          <button
            className="min-h-11 underline"
            onClick={() => {
              setQuery("");
              setPillar("");
              setBatch("");
              setLabs(false);
              show(9);
            }}
          >
            Limpar filtros
          </button>
        </div>
        {!matches.length && <p>Experimente buscar por escuta, foco ou propósito.</p>}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {matches.slice(0, limit).map((f) => (
            <button
              key={f.id}
              data-film={f.id}
              aria-haspopup="dialog"
              className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-background text-left hover:border-primary focus-visible:ring-2"
              onClick={(e) => {
                openFilm(f, e.currentTarget);
              }}
            >
              <span className="w-full">
                <Poster film={f} url={image(f)} />
              </span>
              <span className="p-3 font-serif text-lg leading-tight">{f.title}</span>
              <span className="mt-auto px-3 pb-3 text-sm">
                {f.author}
                <span className="mt-1 block text-xs text-muted-foreground">
                  {marks.has(f.id)
                    ? "✓ Reflexão marcada"
                    : f.lab
                      ? "Laboratório · Prática da declaração"
                      : "Laboratório · Caso profissional"}
                </span>
              </span>
            </button>
          ))}
        </div>
        {limit < matches.length && (
          <button className={cta} onClick={() => show(limit + 9)}>
            Mostrar mais palestras
          </button>
        )}
        <p className="text-xs text-muted-foreground">
          Demonstração · Palestras do TED. A reprodução depende do TED. As fotos da Academia são
          ilustrativas. O uso comercial requer licença.
        </p>
        <button disabled={busy} onClick={load} className="min-h-11 text-sm underline">
          Consultar capas adicionais no TED
        </button>
        <p className="text-xs" aria-live="polite">
          {message}
        </p>
      </div>
      <Dialog
        open={!!film}
        onOpenChange={(v) => {
          if (!v) {
            select(null);
            play(false);
          }
        }}
      >
        {film && (
          <DialogContent
            className="max-h-[90dvh] w-[calc(100vw-1.5rem)] max-w-3xl overflow-y-auto"
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              if (origin.current?.isConnected) origin.current.focus();
              else results.current?.focus();
            }}
          >
            <DialogHeader>
              <DialogTitle ref={heading} tabIndex={-1} className="pr-6 font-serif text-2xl">
                {film.title}
              </DialogTitle>
              <DialogDescription>
                {film.author} · {film.id} · {film.labels.join(" · ")}
              </DialogDescription>
            </DialogHeader>
            {playing && <p className="text-sm">{cinePlayer.hint}</p>}
            {playing ? (
              <TedPlayer
                src={embedUrl(film)}
                title={film.title + " · TED"}
                onSkip={() => {
                  play(false);
                  practice.current?.focus();
                }}
              />
            ) : (
              <button
                className="overflow-hidden rounded-xl text-left focus-visible:ring-2"
                onClick={() => play(true)}
              >
                <Poster key={film.id} film={film} url={image(film)} />
                <span className="block bg-[#07352e] p-3 text-center font-semibold text-white">
                  ▶ Assistir aqui com o player do TED
                </span>
              </button>
            )}
            <button
              type="button"
              className="min-h-11 text-sm underline"
              aria-pressed={sound.enabled}
              onClick={sound.toggle}
            >
              Som das coleções · {sound.enabled ? "ligado" : "desligado"}
            </button>
            <div className="space-y-2 rounded-xl border-l-4 border-amber-500 bg-muted p-4">
              <h3 ref={practice} tabIndex={-1} className="font-semibold">
                FlorêncIA · Da ideia à prática
              </h3>
              <p>{film.practice}</p>
              <p className="text-xs">Marcação voluntária nesta visita, sem nota ou certificado.</p>
              <button
                type="button"
                aria-pressed={marks.has(film.id)}
                className={cta}
                onClick={() => {
                  const updated = toggleMark(film);
                  const added = updated.has(film.id);
                  const won = added && earnedCollection(film.batch, updated);
                  setUnlocked(won ? film.id : null);
                  if (won) sound.play(updated.size === catalogue.length ? "complete" : "badge");
                }}
              >
                {marks.has(film.id) ? "Desfazer marcação" : "Fiz a reflexão"}
              </button>
              <p aria-live="polite" className="text-sm font-semibold">
                {marks.has(film.id) &&
                  (earned ? "Selo conquistado · " + earned.title : "Reflexão marcada no Cine TED")}
              </p>
            </div>
            {earned && (
              <div key={earned.batch} className="min-w-0">
                <div className="cine-award" data-new={unlocked === film.id}>
                  <span className="cine-medal" aria-hidden="true">
                    <Emblem size={38} strokeWidth={1.5} />
                  </span>
                  <p className="text-xs uppercase tracking-widest text-amber-200">
                    Coleção 0{earned.batch} · 5 de 5
                  </p>
                  <p className="font-serif text-2xl">{earned.title}</p>
                  <p className="text-sm">
                    Você marcou as cinco reflexões. Qual ideia quer levar para o próximo dia de
                    trabalho?
                  </p>
                </div>
                <Statement done={[...marks]} batch={earned.batch} />
                <ImpactWheel
                  key={film.id}
                  film={film}
                  marks={marks}
                  play={sound.play}
                  saved={cards.has(film.id)}
                  toggle={() =>
                    setCards((old) => {
                      const updated = new Set(old);
                      if (!updated.delete(film.id)) updated.add(film.id);
                      return updated;
                    })
                  }
                  visit={visit}
                />
              </div>
            )}
            <details key={film.id} className="rounded-xl border p-3">
              <summary className="cursor-pointer py-2 font-semibold focus-visible:ring-2">
                Praticar agora · 3 cartões e um desafio
              </summary>
              <p className="mb-3 text-xs text-muted-foreground">
                Atividade autoral da Academia, inspirada no tema. Você pode comparar respostas sem
                registrar nota.
              </p>
              <CineLab slug={film.slug} />
            </details>
            {film.lab && (
              <button
                className={cta}
                onClick={() => {
                  select(null);
                  play(false);
                  openLab(film.id);
                }}
              >
                Abrir prática do Passaporte
              </button>
            )}
            {next && (
              <button
                className="rounded-xl border p-3 text-left text-sm hover:bg-muted"
                onClick={() => visit(next)}
              >
                Continue em {film.labels[0]} · {next.title}
              </button>
            )}
            <a
              href={talkUrl(film)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm underline"
            >
              Fonte original no TED (nova aba)
            </a>
          </DialogContent>
        )}
      </Dialog>
    </section>
  );
}

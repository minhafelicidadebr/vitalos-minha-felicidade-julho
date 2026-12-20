import { CineLibrary } from "./CineLibrary";
import { stills } from "./cine-stills";
import { celebration } from "@/domain/cine-lessons";
import { LearningPassport } from "./LearningPassport";
import { discoveryKey, readMarks, writeMarks, type DiscoveryAccount } from "./discovery-progress";
import { readingMode, showcase } from "@/domain/cine-lessons";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CineLab } from "./CineLab";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  Compass,
  ExternalLink,
  HeartHandshake,
  Focus,
  Sprout,
  ChevronDown,
  Play,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { themes, talkUrl, invitation, coverUrl, embedUrl, type Discovery } from "./discoveries";

const icons = [HeartHandshake, Focus, Sprout] as const;
const total = themes.reduce((sum, t) => sum + t.items.length, 0);
export function DiscoveryMap({
  account,
  featured = false,
}: {
  account?: DiscoveryAccount;
  featured?: boolean;
}) {
  const storageKey = discoveryKey(account);
  return (
    <MapSession
      featured={featured && !account}
      key={storageKey ?? "temporary"}
      storageKey={storageKey}
    />
  );
}
function MapSession({ storageKey, featured }: { storageKey: string | null; featured: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [saved, setSaved] = useState(() => readMarks(storageKey));
  const [done, setDone] = useState<string[]>(saved.ids);
  const [notice, setNotice] = useState(saved.error);
  function save(ids: string[] | null) {
    if (!storageKey) return;
    if (!writeMarks(storageKey, ids)) {
      setNotice(
        ids === null
          ? "Não foi possível apagar as marcas."
          : "Não foi possível salvar as alterações. Elas ficam só nesta tela.",
      );
      return;
    }
    setSaved({ ids: ids ?? [], stored: ids !== null, error: "" });
    if (ids === null) setDone([]);
    setNotice(ids === null ? "Marcas apagadas." : "Marcas salvas neste navegador.");
  }
  function toggle(id: string) {
    const ids = done.includes(id) ? done.filter((x) => x !== id) : [...done, id];
    setDone(ids);
    if (saved.stored && !saved.error) save(ids);
    if (!featured || done.includes(id) || !active.items.every((x) => ids.includes(x.id)))
      return null;
    return { theme, final: ids.length === total };
  }

  const [theme, pickTheme] = useState(0);
  const [index, pick] = useState(0);

  const active = themes[theme]!;
  const item = active.items[index]!;
  const complete = done.includes(item.id);
  const remaining = themes.flatMap((t, i) => t.items.map((x, j) => ({ id: x.id, i, j })));
  const current = remaining.findIndex((x) => x.id === item.id);
  const next = [...remaining.slice(current + 1), ...remaining.slice(0, current)].find(
    (x) => !done.includes(x.id),
  );
  const opener = useRef<HTMLButtonElement>(null);
  const [playing, setPlaying] = useState(false);
  function browse(offset: number) {
    const target = remaining[(current + offset + total) % total]!;
    pickTheme(target.i);
    pick(target.j);
  }
  const map = (
    <details className="group/map min-w-0 rounded-2xl border border-primary/25 bg-card text-sm text-card-foreground shadow-sm [overflow-wrap:anywhere]">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-2xl p-4 focus-visible:ring-2 focus-visible:ring-ring">
        <span className="rounded-full bg-primary/10 p-2 text-primary">
          <Compass aria-hidden className="size-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-serif text-xl">Mapa de Descobertas</span>
          <span className="text-xs text-muted-foreground">
            Ciência da felicidade · {total} desafios e palestras TED
          </span>
        </span>
        <ChevronDown
          aria-hidden
          className="size-5 shrink-0 group-open/map:rotate-180 motion-safe:transition-transform"
        />
      </summary>
      <div className="space-y-4 px-3 pb-4 sm:px-5">
        <div className="rounded-xl bg-primary/5 p-3">
          <p role="status" className="font-semibold">
            {done.length} de {total} desafios nesta tela
            {done.length === total ? " · Mapa completo!" : ""}
          </p>
          <div aria-hidden className="mt-2 flex gap-1">
            {themes.flatMap((t) =>
              t.items.map((i) => (
                <span
                  key={i.id}
                  className={`h-2 flex-1 rounded-full motion-safe:transition-colors ${done.includes(i.id) ? "bg-primary" : "bg-primary/15"}`}
                />
              )),
            )}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Prática sem XP e sem nota.{" "}
            {saved.stored
              ? "Marcas locais desta conta e organização."
              : "As marcas somem ao sair da página."}
          </p>
          {storageKey && (
            <div className="mt-1 text-xs">
              {!saved.stored && <p>Em dispositivo compartilhado, evite guardar seu progresso.</p>}
              <button
                type="button"
                className="min-h-11 font-semibold text-primary underline focus-visible:ring-2"
                onClick={() => save(saved.stored ? null : done)}
              >
                {saved.stored ? "Apagar marcas deste navegador" : "Guardar neste navegador"}
              </button>
              <p aria-live="polite">{notice}</p>
            </div>
          )}
        </div>
        <div role="group" aria-label="Percursos" className="grid grid-cols-3 gap-1.5">
          {themes.map((t, i) => {
            const Icon = icons[i]!;
            return (
              <button
                key={t.name}
                type="button"
                aria-pressed={theme === i}
                onClick={() => {
                  if (i !== theme) {
                    pickTheme(i);
                    pick(0);
                  }
                }}
                className="flex min-h-11 flex-col items-center gap-1 rounded-xl border border-border py-3 text-xs font-semibold aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
              >
                <Icon aria-hidden className="size-5" />
                {t.name}
                <span className="font-normal">
                  {t.items.filter((x) => done.includes(x.id)).length} / 3
                </span>
              </button>
            );
          })}
        </div>
        <div role="group" aria-label="Desafios do percurso" className="flex flex-wrap gap-1">
          {active.items.map((x, i) => (
            <button
              key={x.id}
              type="button"
              onClick={() => pick(i)}
              aria-pressed={i === index}
              className="inline-flex min-h-11 items-center gap-1 rounded-full border border-transparent px-2 text-xs font-medium aria-pressed:border-primary/40 aria-pressed:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring sm:px-4 sm:text-sm"
            >
              {done.includes(x.id) && (
                <>
                  <Check aria-hidden className="size-4" />
                  <span className="sr-only">Praticado · </span>
                </>
              )}
              {x.topic}
            </button>
          ))}
        </div>
        <div className="space-y-3 rounded-xl border border-border p-4">
          <div aria-live="polite">
            <p className="text-xs font-semibold text-primary">FlorêncIA · Desafio opcional</p>
            <h3 ref={heading} tabIndex={-1} className="my-2 font-serif text-xl leading-tight">
              {item.question}
            </h3>
            <p className="leading-relaxed">{item.exercise}</p>
          </div>
          <PracticeMark
            key={`practice-${item.id}`}
            complete={complete}
            onToggle={() => toggle(item.id)}
          />
          {complete && next && (
            <button
              type="button"
              className="min-h-11 px-3 font-semibold text-primary underline focus-visible:ring-2"
              onClick={() => {
                pickTheme(next.i);
                pick(next.j);
                requestAnimationFrame(() => heading.current?.focus());
              }}
            >
              Próximo desafio
            </button>
          )}
          <Talk key={item.id} item={item} complete={complete} onToggle={() => toggle(item.id)} />
        </div>
      </div>
    </details>
  );
  if (!featured) return map;
  return (
    <div className="space-y-3">
      <section
        aria-label={showcase.label}
        className="overflow-hidden rounded-3xl border border-primary/25 bg-card text-card-foreground shadow-sm"
      >
        <button
          type="button"
          data-cine-start=""
          aria-haspopup="dialog"
          ref={opener}
          onClick={() => setPlaying(true)}
          className="aft-poster group grid w-full text-left focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring md:grid-cols-2"
        >
          <span className="relative block aspect-video overflow-hidden bg-gradient-to-br from-primary to-accent md:aspect-auto md:min-h-72">
            <Cover key={item.slug} item={item} />
            <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
            <span className="absolute inset-x-5 bottom-5 text-white">
              <span className="block text-xs font-semibold uppercase tracking-widest">
                {item.author}
              </span>
              <span className="mt-1 block font-serif text-xl leading-tight">{item.title}</span>
            </span>
          </span>
          <span className="flex flex-col items-start justify-center gap-3 bg-gradient-to-br from-primary/10 to-card p-5 sm:p-7">
            <span className="text-xs font-semibold uppercase tracking-widest">
              {showcase.label}
            </span>
            <span aria-live="polite" className="font-serif text-2xl leading-tight">
              {item.question}
            </span>
            <span className="text-sm leading-relaxed">
              <strong>{showcase.guide}</strong>
              <br />
              {item.watchFor}
            </span>
            <span className="text-xs text-muted-foreground">{showcase.format}</span>
            <span className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-primary-foreground motion-safe:transition-transform motion-safe:group-hover:scale-105">
              <Play aria-hidden className="size-4" />
              {showcase.start}
            </span>
          </span>
        </button>
        <div className="flex items-center justify-between border-t px-3 py-1 text-sm">
          <button
            type="button"
            aria-label={showcase.previous}
            onClick={() => browse(-1)}
            className="grid size-11 place-items-center rounded-full hover:bg-muted focus-visible:ring-2"
          >
            <ChevronLeft aria-hidden />
          </button>
          <span aria-live="polite">
            {current + 1} / {total} · {item.topic}
          </span>
          <button
            type="button"
            aria-label={showcase.next}
            onClick={() => browse(1)}
            className="grid size-11 place-items-center rounded-full hover:bg-muted focus-visible:ring-2"
          >
            <ChevronRight aria-hidden />
          </button>
        </div>
        <p className="px-5 pb-4 text-xs text-muted-foreground">
          <TedCredit item={item} />
        </p>
        <details className="border-t p-4">
          <summary className="min-h-11 cursor-pointer py-2 font-serif text-lg focus-visible:ring-2">
            Atalhos para os nove laboratórios
          </summary>
          <p className="mb-3 text-sm text-muted-foreground">
            Selecione um tema para ver a palestra em destaque. Fotografias ilustrativas da Academia.
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {remaining.map(({ id, i, j }, n) => {
              const film = themes[i]!.items[j]!;
              return (
                <button
                  key={id}
                  type="button"
                  aria-label={`Destacar ${film.topic}, ${film.author}`}
                  aria-pressed={current === n}
                  className="group relative isolate flex min-h-28 items-end overflow-hidden rounded-xl bg-[#07352e] p-3 text-left text-white focus-visible:ring-2 focus-visible:ring-offset-2 aria-pressed:outline-2 aria-pressed:outline-amber-500 sm:aspect-video"
                  onClick={() => {
                    browse(n - current);
                    opener.current?.focus({ preventScroll: true });
                    opener.current?.scrollIntoView?.({ block: "center" });
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-cover bg-center motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                    style={{
                      backgroundImage: `linear-gradient(0deg, #021510 0%, #021510bb 34%, transparent 85%), url("${stills[id]}")`,
                    }}
                  />
                  <span className="absolute left-2 top-2 rounded-full bg-black/75 px-2 py-1 text-xs text-[#ffda86]">
                    0{n + 1}
                    {current === n ? " · Em foco" : ""}
                  </span>
                  <span className="font-serif text-base sm:text-xl">{film.topic}</span>
                </button>
              );
            })}
          </div>
        </details>
        <CineDialog
          key={item.slug}
          item={item}
          open={playing}
          opener={opener}
          onOpenChange={setPlaying}
          complete={complete}
          onToggle={() => toggle(item.id)}
        />
      </section>
      <CineLibrary
        openLab={(id) => {
          const pos = remaining.findIndex((x) => x.id === id);
          if (pos >= 0) {
            browse(pos - current);
            setPlaying(true);
          }
        }}
      />
      <LearningPassport
        done={done}
        onChoose={(i, j) => {
          pickTheme(i);
          pick(j);
          opener.current?.focus();
          opener.current?.scrollIntoView({ block: "center" });
        }}
      />
      {map}
    </div>
  );
}
function Talk({
  item,
  complete,
  onToggle,
}: {
  item: Discovery;
  complete: boolean;
  onToggle: MarkPractice;
}) {
  const [result, setResult] = useState("");
  const opener = useRef<HTMLButtonElement>(null);
  const [cine, setCine] = useState(false);
  return (
    <div className="border-t pt-3">
      <p className="text-xs text-muted-foreground">
        Cine TED · {item.id} · {item.author}
      </p>
      <button
        type="button"
        ref={opener}
        onClick={() => setCine(true)}
        className="aft-poster group/cover mt-2 block w-full max-w-md overflow-hidden rounded-xl border border-border text-left focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="relative block aspect-video bg-gradient-to-br from-primary/40 to-accent/30">
          <Cover item={item} />
          <span className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover/cover:bg-black/40 motion-safe:transition-colors">
            <span className="flex size-14 items-center justify-center rounded-full bg-background/90 text-primary shadow">
              <Play aria-hidden className="ml-1 size-6" />
            </span>
          </span>
        </span>
        <span className="block p-3">
          <span className="block font-semibold">{item.title}</span>
          <span className="block text-xs text-muted-foreground">
            {item.author} · assistir aqui, com atividades antes e depois
          </span>
        </span>
      </button>
      <CineDialog
        item={item}
        open={cine}
        opener={opener}
        onOpenChange={setCine}
        complete={complete}
        onToggle={onToggle}
      />
      <a
        className="inline-flex min-h-11 items-center gap-2 py-2 font-medium text-primary underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring"
        href={talkUrl(item)}
        target="_blank"
        rel="noopener noreferrer"
      >
        Abrir no site do TED
        <ExternalLink aria-hidden className="size-4 shrink-0" />
        <span className="sr-only">em nova aba</span>
      </a>
      <p className="text-xs text-muted-foreground">
        <TedCredit item={item} />
      </p>
      <details className="mt-2">
        <summary className="cursor-pointer py-3 font-medium focus-visible:ring-2 focus-visible:ring-ring">
          Recomendar a um colega
        </summary>
        <p>Confira o que será copiado. Nada é enviado pela VitalOS.</p>
        <p className="my-2 select-all whitespace-pre-line rounded-lg bg-muted p-3">
          {invitation(item)}
        </p>
        <button
          type="button"
          className="min-h-11 font-semibold text-primary underline focus-visible:ring-2 focus-visible:ring-ring"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(invitation(item));
              setResult("Referência copiada.");
            } catch {
              setResult("Selecione o texto acima para copiar manualmente.");
            }
          }}
        >
          Copiar referência
        </button>
        <p aria-live="polite">{result}</p>
      </details>
    </div>
  );
}

/** Capa oficial do TED (thumbnail do oEmbed). Na falha, exibe a fotografia editorial do tema. */
function Cover({ item }: { item: Discovery }) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <span
        aria-hidden="true"
        data-editorial={item.id}
        className="absolute inset-0 bg-[#07352e] bg-cover bg-center"
        style={{ backgroundImage: `url("${stills[item.id]}")` }}
      >
        <span className="absolute top-2 left-2 rounded-full bg-black/80 px-2 py-1 text-[10px] font-medium text-white">
          Arte da Academia
        </span>
      </span>
    );
  return (
    <img
      src={coverUrl(item)}
      alt={`Capa da palestra ${item.title}, de ${item.author}`}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="absolute inset-0 size-full object-cover"
    />
  );
}

function TedCredit({ item }: { item: Discovery }) {
  return (
    <>
      Palestra e capa: TED ({item.author}, ted.com), exibidas pelo player oficial do TED, sob a
      política de uso do TED. Protótipo de demonstração; uso comercial exige licença do TED. As
      perguntas e os exercícios são da Academia VitalOS.
    </>
  );
}

const STEPS = ["Antes", "Assistir", "Depois"] as const;

/** Cine TED: janela própria com o player oficial e um percurso curto, sem nota e sem registro. */
function CineDialog({
  opener,
  item,
  open,
  onOpenChange,
  complete,
  onToggle,
}: {
  item: Discovery;
  opener: { current: HTMLButtonElement | null };
  open: boolean;
  onOpenChange: (open: boolean) => void;
  complete: boolean;
  onToggle: MarkPractice;
}) {
  const [reading, setReading] = useState(false);
  const [step, setStep] = useState(0);
  const [note, setNote] = useState("");
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) {
          setStep(0);
          setReading(false);
          setNote("");
        }
      }}
    >
      <DialogContent
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          opener.current?.focus({ preventScroll: true });
        }}
        className={`max-h-[92vh] w-[calc(100vw-1.5rem)] overflow-y-auto ${step === 1 ? "max-w-6xl" : "max-w-3xl"}`}
      >
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">{item.title}</DialogTitle>
          <DialogDescription>
            {item.author} · Cine TED da Academia · {item.topic}
          </DialogDescription>
        </DialogHeader>
        <ol aria-label="Etapas" className="grid grid-cols-3 gap-1.5">
          {STEPS.map((label, i) => (
            <li key={label}>
              <button
                type="button"
                aria-current={step === i ? "step" : undefined}
                onClick={() => setStep(i)}
                className="min-h-11 w-full rounded-lg border border-border px-2 text-sm font-semibold aria-[current=step]:border-primary aria-[current=step]:bg-primary aria-[current=step]:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                {i + 1}. {label}
              </button>
            </li>
          ))}
        </ol>
        {step === 0 && (
          <div className="space-y-3">
            <div className="relative aspect-video overflow-hidden rounded-xl bg-gradient-to-br from-primary/40 to-accent/30">
              <Cover item={item} />
            </div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Pergunta para levar ao vídeo
            </p>
            <p className="font-serif text-xl leading-snug">{item.question}</p>
            <button
              type="button"
              onClick={() => {
                setReading(false);
                setStep(1);
              }}
              className="min-h-11 rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              Assistir aqui
            </button>
            <button
              type="button"
              className="min-h-11 px-3 font-semibold underline"
              onClick={() => {
                setReading(true);
                setStep(1);
              }}
            >
              {readingMode.start}
            </button>
          </div>
        )}
        {step === 1 && (
          <div className="grid items-start gap-5 lg:grid-cols-[1.35fr_1fr]">
            <div className="min-w-0 space-y-3 lg:sticky lg:top-0">
              {reading ? (
                <>
                  <div className="relative aspect-video overflow-hidden rounded-xl">
                    <Cover item={item} />
                  </div>
                  <h3 className="font-serif text-xl">{item.question}</h3>
                  <p>{readingMode.guidance}</p>
                </>
              ) : (
                <>
                  {" "}
                  <div className="relative aspect-video overflow-hidden rounded-xl bg-black">
                    <iframe
                      src={embedUrl(item)}
                      title={`${item.title} · ${item.author} · player oficial do TED`}
                      className="absolute inset-0 size-full"
                      allow="fullscreen; encrypted-media; picture-in-picture"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                    />
                  </div>
                  <p className="rounded-lg bg-primary/5 p-3">
                    <span className="font-semibold">O que observar: </span>
                    {item.watchFor}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Ative as legendas no player, se precisar. Se o vídeo não carregar,{" "}
                    <a
                      href={talkUrl(item)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-primary underline"
                    >
                      abra no site do TED
                    </a>
                    .
                  </p>
                </>
              )}
              <button
                type="button"
                className="min-h-11 font-semibold underline"
                onClick={() => setReading(!reading)}
              >
                {reading ? readingMode.resume : readingMode.start}
              </button>
            </div>
            <div className="min-w-0 space-y-3">
              <CineLab slug={item.slug} />
              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-11 rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                Ir para a prática
              </button>
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Prática de hoje
            </p>
            <p className="leading-relaxed">{item.exercise}</p>
            <label className="block text-sm font-medium" htmlFor={`cine-nota-${item.id}`}>
              Uma frase para você (opcional)
            </label>
            <textarea
              id={`cine-nota-${item.id}`}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-input bg-background p-3 text-sm focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="O que vou experimentar e quando"
            />
            <p className="text-xs text-muted-foreground">
              A frase fica só nesta janela: não é salva, enviada nem lida por ninguém. Não há nota
              nem pontos por acerto.
            </p>
            <PracticeMark key={`practice-${item.id}`} complete={complete} onToggle={onToggle} />
          </div>
        )}
        <p className="border-t pt-3 text-xs text-muted-foreground">
          <TedCredit item={item} />
        </p>
      </DialogContent>
    </Dialog>
  );
}

type MarkPractice = () => { theme: number; final: boolean } | null;
function PracticeMark({ complete, onToggle }: { complete: boolean; onToggle: MarkPractice }) {
  const [earned, setEarned] = useState<ReturnType<MarkPractice>>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!complete) setEarned(null);
    else if (earned) panel.current?.scrollIntoView?.({ block: "nearest" });
  }, [complete, earned]);
  const Icon = earned ? icons[earned.theme] : null;
  const name = earned ? themes[earned.theme].name : "";
  return (
    <>
      <button
        type="button"
        aria-pressed={complete}
        onClick={() => setEarned(onToggle())}
        className="min-h-11 rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        {complete ? celebration.undo : celebration.mark}
      </button>
      <div aria-live="polite" aria-atomic="true" className="empty:hidden">
        {earned && complete && Icon && (
          <div
            ref={panel}
            className="aft-celebration mt-3 flex flex-col items-center gap-4 rounded-2xl p-5 text-center sm:flex-row sm:text-left"
          >
            <div aria-hidden className="aft-seal">
              <Icon size={36} />
              {Array.from({ length: 10 }, (_, i) => (
                <i key={i} style={{ transform: `rotate(${36 * i}deg) translateY(-49px)` }} />
              ))}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-200">
                {celebration.label}
              </p>
              <h4 className="my-1 font-serif text-2xl">{celebration.title(name)}</h4>
              {earned.final && (
                <p className="mb-2 font-semibold text-amber-200">{celebration.final}</p>
              )}
              <p className="text-sm leading-relaxed">
                {earned.final
                  ? celebration.next
                  : celebration.prompts[name as keyof typeof celebration.prompts]}
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

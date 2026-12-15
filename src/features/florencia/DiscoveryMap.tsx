import { discoveryKey, readMarks, writeMarks, type DiscoveryAccount } from "./discovery-progress";
import { useRef, useState } from "react";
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
export function DiscoveryMap({ account }: { account?: DiscoveryAccount }) {
  const storageKey = discoveryKey(account);
  return <MapSession key={storageKey ?? "temporary"} storageKey={storageKey} />;
}
function MapSession({ storageKey }: { storageKey: string | null }) {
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
  return (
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
          <button
            type="button"
            aria-pressed={complete}
            onClick={() => toggle(item.id)}
            className="min-h-11 rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            {complete ? "Praticado · desfazer" : "Fiz o exercício"}
          </button>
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
}
function Talk({
  item,
  complete,
  onToggle,
}: {
  item: Discovery;
  complete: boolean;
  onToggle: () => void;
}) {
  const [result, setResult] = useState("");
  const [cine, setCine] = useState(false);
  return (
    <div className="border-t pt-3">
      <p className="text-xs text-muted-foreground">
        Cine TED · {item.id} · {item.author}
      </p>
      <button
        type="button"
        onClick={() => setCine(true)}
        className="group/cover mt-2 block w-full max-w-md overflow-hidden rounded-xl border border-border text-left focus-visible:ring-2 focus-visible:ring-ring"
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

/** Capa oficial do TED (thumbnail do oEmbed). Sem internet, fica o fundo da marca com o tema. */
function Cover({ item }: { item: Discovery }) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <span className="absolute inset-0 flex items-end p-3 font-serif text-lg text-primary-foreground">
        {item.topic}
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
  item,
  open,
  onOpenChange,
  complete,
  onToggle,
}: {
  item: Discovery;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  complete: boolean;
  onToggle: () => void;
}) {
  const [step, setStep] = useState(0);
  const [note, setNote] = useState("");
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) setStep(0);
      }}
    >
      <DialogContent className="max-h-[92vh] w-[calc(100vw-1.5rem)] max-w-3xl overflow-y-auto">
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
              onClick={() => setStep(1)}
              className="min-h-11 rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              Assistir aqui
            </button>
          </div>
        )}
        {step === 1 && (
          <div className="space-y-3">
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
            <button
              type="button"
              onClick={() => setStep(2)}
              className="min-h-11 rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              Ir para a prática
            </button>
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
            <button
              type="button"
              aria-pressed={complete}
              onClick={onToggle}
              className="min-h-11 rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              {complete ? "Praticado · desfazer" : "Fiz o exercício"}
            </button>
          </div>
        )}
        <p className="border-t pt-3 text-xs text-muted-foreground">
          <TedCredit item={item} />
        </p>
      </DialogContent>
    </Dialog>
  );
}

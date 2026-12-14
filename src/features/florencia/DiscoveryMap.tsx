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
} from "lucide-react";
import { themes, talkUrl, invitation, type Discovery } from "./discoveries";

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
            Prática sem vídeo e sem XP.{" "}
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
          <Talk key={item.id} item={item} />
        </div>
      </div>
    </details>
  );
}
function Talk({ item }: { item: Discovery }) {
  const [result, setResult] = useState("");
  return (
    <div className="border-t pt-3">
      <p className="text-xs text-muted-foreground">
        Para aprofundar · {item.id} · {item.author}
      </p>
      <a
        className="inline-flex min-h-11 items-center gap-2 py-2 font-medium text-primary underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring"
        href={talkUrl(item)}
        target="_blank"
        rel="noopener noreferrer"
      >
        {item.title}
        <ExternalLink aria-hidden className="size-4 shrink-0" />
        <span className="sr-only">TED em nova aba</span>
      </a>
      <p className="text-xs text-muted-foreground">
        Site externo. Disponibilidade e legendas podem variar. O exercício é da Academia VitalOS.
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

import { earnedCollection } from "./cine-progress";
import { useState, useRef, useEffect } from "react";
import { Download } from "lucide-react";
import { recognition, recordText as copy } from "@/domain/cine-lessons";
import { themes } from "./discoveries";

import iftLogo from "@/assets/instituto-felicidade-para-todos-logo-transparent.png";

const vitalosLogo = "/brand/vitalos/vitalos-logo-horizontal-on-light.png";

async function loadLogo(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error("Marca indisponível");
  return new Uint8Array(await response.arrayBuffer());
}

export function Statement({ done, batch }: { done: readonly string[]; batch?: number }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const value = name.normalize("NFC").trim().replace(/ +/g, " ");
  const invalid =
    value !== "" &&
    (!/^[A-Za-zÀ-ÖØ-öø-ÿ .’'-]{1,48}$/.test(value) || !/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(value));
  const collection = batch === undefined ? undefined : earnedCollection(batch, new Set(done));
  const items = collection
    ? collection.films.map((f) => ({ id: f.id, topic: f.title }))
    : themes.flatMap((t) => t.items.filter((i) => done.includes(i.id)));
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);
  async function save() {
    if (invalid || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    const { signal } = controller;
    setBusy(true);
    setFailed(false);
    try {
      const [{ downloadStatement }, ift, vitalos] = await Promise.all([
        import("./statement-download"),
        loadLogo(iftLogo, signal),
        loadLogo(vitalosLogo, signal),
      ]);
      await downloadStatement([done, value, { ift, vitalos }, batch], signal);
    } catch {
      if (!signal.aborted) setFailed(true);
    } finally {
      pending.current = null;
      if (!signal.aborted) setBusy(false);
    }
  }
  if (batch !== undefined && !collection) return null;
  return (
    <details className="mt-4 rounded-2xl border border-primary/25 bg-card p-4">
      <summary className="cursor-pointer py-3 font-serif text-lg focus-visible:ring-2">
        {collection ? "Declaração da coleção · " + collection.title : recognition.statement}
      </summary>
      <div className="my-3 overflow-hidden rounded-xl border border-amber-600/40 bg-[#fcf9ef] text-[#103d34]">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#07352e] px-4 py-3 text-xs font-semibold uppercase tracking-widest text-amber-200">
          <img
            loading="lazy"
            src={iftLogo}
            alt="Instituto Felicidade para Todos"
            className="w-32 max-w-[65%]"
          />
          <span>{copy.demo}</span>
          <span>
            {String(items.length).padStart(2, "0")} / {collection ? "05" : "09"}
          </span>
        </div>
        <div className="p-5">
          <img
            loading="lazy"
            src={vitalosLogo}
            alt="Programa VitalOS"
            className="mb-4 w-44 max-w-full"
          />
          <p className="text-xs uppercase tracking-wide">{copy.academy}</p>
          <h3 className="my-3 font-serif text-3xl italic leading-tight">{copy.title}</h3>
          <p className="break-words border-b border-amber-700/40 pb-3 font-serif text-xl">
            {(!invalid && value) || copy.fallback}
          </p>
          {collection && <strong>{collection.title}</strong>}
          <ul
            className={
              collection ? "my-4 grid gap-2 text-sm" : "my-4 grid gap-2 text-sm sm:grid-cols-3"
            }
          >
            {items.map((item) => (
              <li key={item.id}>✦ {item.topic}</li>
            ))}
          </ul>
          <p className="text-xs leading-relaxed">
            {collection
              ? "Cinco reflexões autodeclaradas nesta visita. Sem validade institucional, carga horária ou comprovação de domínio."
              : recognition.scope}
          </p>
        </div>
      </div>
      <label className="block text-sm font-semibold">
        {copy.name}
        <input
          disabled={busy}
          autoComplete="off"
          maxLength={48}
          aria-invalid={invalid}
          className="mt-1 block min-h-11 w-full rounded-lg border bg-background px-3"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <p className="my-2 text-xs text-muted-foreground">{copy.hint}</p>
      {(invalid || failed) && <p role="alert">{invalid ? copy.invalid : copy.failed}</p>}
      <button
        type="button"
        onClick={save}
        disabled={busy || invalid}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
      >
        <Download size={18} aria-hidden />
        {busy ? copy.busy : copy.download}
      </button>
    </details>
  );
}

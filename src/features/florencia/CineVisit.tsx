import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { collections, earnedCollection, type interests } from "./cine-progress";
import type { Film } from "./cine-search";

function useVisit() {
  const [covers, setCovers] = useState<Record<string, string>>({});
  const [query, setQuery] = useState(""),
    [pillar, setPillar] = useState(""),
    [batch, setBatch] = useState(""),
    [labs, setLabs] = useState(false);
  const [interest, setInterest] = useState<(typeof interests)[number]>();
  const [marks, setMarks] = useState<Set<string>>(() => new Set());
  const [cards, setCards] = useState<Set<string>>(() => new Set());
  const open = useRef<((film: Film, button: HTMLButtonElement) => void) | null>(null);
  function toggleMark(film: Film) {
    const updated = new Set(marks);
    if (updated.delete(film.id)) {
      const group = collections[film.batch - 1]!;
      setCards((old) => new Set([...old].filter((id) => !group.films.some((f) => f.id === id))));
    } else updated.add(film.id);
    setMarks(updated);
    return updated;
  }
  return {
    covers,
    setCovers,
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
    marks,
    cards,
    setCards,
    open,
    toggleMark,
  };
}
const Visit = createContext<ReturnType<typeof useVisit> | null>(null);
export function CineVisit({ children }: { children: ReactNode }) {
  const value = useVisit();
  return <Visit.Provider value={value}>{children}</Visit.Provider>;
}
export function useCinemaVisit() {
  const local = useVisit();
  return useContext(Visit) ?? local;
}
export function FeedReflection({ film }: { film: Film }) {
  const visit = useContext(Visit);
  if (!visit) return <p>Escolha uma situação em que você possa experimentar esta ideia.</p>;
  const { marks, toggleMark, open } = visit;
  const collection = collections[film.batch - 1]!;
  const count = collection.films.filter((f) => marks.has(f.id)).length;
  const marked = marks.has(film.id);
  const earned = earnedCollection(film.batch, marks);
  return (
    <div className="rounded-xl bg-muted p-3 space-y-2">
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" checked={marked} onChange={() => toggleMark(film)} />
        Pensei em como aplicar esta ideia no trabalho
      </label>
      <p role="status">
        {marked ? "✓ Reflexão realizada · " : ""}
        {collection.title} · {count} de 5 reflexões
      </p>
      <p>
        Marca pessoal desta visita. As cinco reflexões liberam a roleta e a declaração de
        participação da coleção. Sem avaliação de desempenho.
      </p>
      {marked && (
        <button
          type="button"
          className="min-h-11 rounded-full bg-primary text-primary-foreground px-4 font-semibold"
          onClick={(e) =>
            open.current?.(
              earned ? film : collection.films.find((f) => !marks.has(f.id))!,
              e.currentTarget,
            )
          }
        >
          {earned ? "Abrir roleta e declaração" : "Continuar a coleção no CineTED"}
        </button>
      )}
    </div>
  );
}

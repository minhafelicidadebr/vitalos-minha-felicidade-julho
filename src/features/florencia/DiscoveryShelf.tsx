import type { ReactNode } from "react";
import { Compass } from "lucide-react";
import { useCinemaVisit } from "./CineVisit";

export function DiscoveryShelf({ children }: { children: ReactNode }) {
  const { marks } = useCinemaVisit();
  return (
    <details
      id="descobertas"
      className="group/shelf min-w-0 scroll-mt-24 rounded-2xl border border-border bg-card text-card-foreground shadow-sm"
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-2xl p-4 focus-visible:ring-2 focus-visible:ring-ring">
        <Compass aria-hidden className="size-6 shrink-0 text-primary" />
        <span className="min-w-0 flex-1">
          <span className="block font-serif text-xl">Mapa de Descobertas e CineTED</span>
          <span className="text-sm text-muted-foreground">
            45 palestras · {marks.size} reflexões nesta visita
          </span>
        </span>
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-full bg-primary/10 text-xl text-primary motion-safe:transition-transform group-open/shelf:rotate-45"
        >
          +
        </span>
      </summary>
      <div className="min-w-0">{children}</div>
    </details>
  );
}

export function revealShelf() {
  const shelf = document.getElementById("descobertas");
  if (shelf instanceof HTMLDetailsElement) shelf.open = true;
}

import { DiscoveryMap } from "./DiscoveryMap";
// Apenas a demonstração empresarial monta o catálogo com player, sem conta ou persistência.
export function DemoDiscoveryShelf() {
  return (
    <DiscoveryShelf>
      <DiscoveryMap featured />
    </DiscoveryShelf>
  );
}

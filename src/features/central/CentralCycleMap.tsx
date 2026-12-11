// Mapa do ciclo: cinco estações em lista ordenada (vertical no celular, em linha no desktop).
import type { CentralStation } from "@/lib/central/central-stations";
import type { GuideLibraryEntry } from "@/domain/central/guide-library";
import type { GuidePerspective } from "@/domain/guide/guide-types";
import { CentralSealBadge } from "./CentralSealBadge";
import { CentralStageGuides } from "./CentralStageGuides";

export function CentralCycleMap({
  stations,
  perfil,
  entries,
}: {
  stations: CentralStation[];
  /** Perfil de quem lê: define os guias de cada etapa. */
  perfil: GuidePerspective;
  entries?: readonly GuideLibraryEntry[];
}) {
  return (
    <section aria-labelledby="central-map-title" className="space-y-3">
      <h2 id="central-map-title" className="font-serif text-xl">Mapa do ciclo</h2>
      <ol className="grid grid-cols-1 gap-3 lg:grid-cols-5" aria-label="Etapas Q1 a Q5">
        {stations.map((s) => (
          <li
            key={s.lens}
            aria-current={s.active ? "step" : undefined}
            className={`min-w-0 space-y-2 rounded-xl border bg-card p-4 ${s.active ? "border-accent ring-2 ring-accent/40" : "border-border"}`}
          >
            <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
              <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-primary px-2 text-primary-foreground">{s.lens}</span>
              {s.active ? <span className="text-xs font-medium">Etapa ativa da organização</span> : null}
            </p>
            <h3 className="break-words font-serif text-base leading-snug">{s.title}</h3>
            <p className="break-words text-xs text-muted-foreground">{s.instrument}</p>
            <p className="break-words text-sm">{s.question}</p>
            {s.voice ? (
              <p className="break-words rounded-md bg-muted/50 p-2 text-sm">
                <span className="font-medium">Para você: </span>
                {s.voice}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <CentralSealBadge seal={s.seal} />
            </div>
            {s.extra ? (
              <p className="flex flex-wrap items-center gap-2 break-words text-xs">
                <span>{s.extra.label}:</span>
                <CentralSealBadge seal={s.extra.seal} />
              </p>
            ) : null}
            <CentralStageGuides lens={s.lens} perfil={perfil} entries={entries} />
          </li>
        ))}
      </ol>
    </section>
  );
}

// Biblioteca de guias do perfil de quem lê, filtrável por etapa. Lista (não tabela) para caber em 320 px.
import { useId, useState } from "react";
import {
  filterLibrary,
  formatLibraryDate,
  guideDownloadHref,
  libraryEntries,
  type GuideLibraryEntry,
} from "@/domain/central/guide-library";
import type { GuideLens, GuidePerspective } from "@/domain/guide/guide-types";
import { DownloadLink } from "./CentralStageGuides";

const LENSES: GuideLens[] = ["Q1", "Q2", "Q3", "Q4", "Q5"];
const FIELD =
  "min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function CentralLibrary({
  perspectives,
  perfil,
  activeStage,
  entries = libraryEntries(),
}: {
  perspectives: { id: GuidePerspective; label: string }[];
  /** Perfil de quem lê: a biblioteca mostra só os guias dele. */
  perfil: GuidePerspective;
  activeStage?: GuideLens | null;
  entries?: readonly GuideLibraryEntry[];
}) {
  const [etapa, setEtapa] = useState<GuideLens | "">("");
  const id = useId();
  const items = filterLibrary({ etapa: etapa || null, perfil }, entries);
  const label = perspectives.find((x) => x.id === perfil)?.label ?? perfil;

  return (
    <section aria-labelledby={`${id}-t`} className="space-y-3">
      <h2 id={`${id}-t`} className="font-serif text-xl">
        Biblioteca de guias
      </h2>
      <p className="text-sm text-muted-foreground">
        Guias do perfil {label}. Cada guia tem versão e fica ligado às etapas.
      </p>
      <p className="text-sm">
        Para capacitar a equipe, escolha uma etapa, confira a versão do guia e discuta uma decisão
        do seu papel. A leitura do guia não libera coleta ou acesso a resultados.
      </p>
      {activeStage && (
        <button
          type="button"
          aria-pressed={etapa === activeStage}
          onClick={() => setEtapa(etapa === activeStage ? "" : activeStage)}
          className="min-h-11 rounded-lg border px-3 text-sm font-medium aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:ring-2"
        >
          Filtrar pela etapa atual · {activeStage}
        </button>
      )}
      <div className="min-w-0 space-y-1 sm:max-w-xs">
        <label htmlFor={`${id}-etapa`} className="block text-sm font-medium">
          Etapa
        </label>
        <select
          id={`${id}-etapa`}
          value={etapa}
          onChange={(e) => setEtapa(e.target.value as GuideLens | "")}
          className={FIELD}
        >
          <option value="">Todas</option>
          {LENSES.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </div>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {items.length === 0
          ? "Nenhum guia com esse filtro."
          : `${items.length} ${items.length === 1 ? "guia" : "guias"} com esse filtro.`}
      </p>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2" aria-label="Guias">
        {items.map((g) => {
          const date = formatLibraryDate(g.data);
          return (
            <li
              key={g.id}
              className="min-w-0 space-y-2 rounded-xl border border-border bg-card p-4"
            >
              <h3 className="break-words font-medium">{g.titulo}</h3>
              <p className="break-words text-xs text-muted-foreground">
                Etapas {g.etapas.join(", ")}
              </p>
              {g.estado === "disponivel" ? (
                <p className="text-xs">
                  Versão {g.versao}
                  {date ? ` · ${date}` : ""}
                  {g.paginas ? ` · ${g.paginas} páginas` : ""}
                </p>
              ) : (
                <p className="text-xs">
                  <span className="inline-flex items-center rounded-full border border-accent/60 bg-accent/15 px-2.5 py-0.5 font-semibold">
                    Em produção
                  </span>
                </p>
              )}
              <DownloadLink entry={g} />
              {g.rota ? (
                <a
                  href={g.rota}
                  className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Abrir o guia web<span className="sr-only">: {g.titulo}</span>
                </a>
              ) : g.estado === "disponivel" && !guideDownloadHref(g) ? (
                <p className="text-xs text-muted-foreground">
                  O PDF ainda não está publicado na Central.
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

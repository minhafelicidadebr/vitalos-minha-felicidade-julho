// Guias de uma etapa para o perfil de quem lê, com "Baixar PDF" só quando o arquivo existe.
import { filterLibrary, guideDownloadHref, libraryEntries, type GuideLibraryEntry } from "@/domain/central/guide-library";
import type { GuideLens, GuidePerspective } from "@/domain/guide/guide-types";

const LINK = "inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function DownloadLink({ entry }: { entry: GuideLibraryEntry }) {
  const href = guideDownloadHref(entry);
  if (!href) return null;
  return (
    <a href={href} download className={LINK}>
      Baixar PDF<span className="sr-only">: {entry.titulo}</span>
    </a>
  );
}

export function CentralStageGuides({
  lens,
  perfil,
  entries = libraryEntries(),
}: {
  lens: GuideLens;
  perfil: GuidePerspective;
  entries?: readonly GuideLibraryEntry[];
}) {
  const guides = filterLibrary({ etapa: lens, perfil }, entries);
  if (guides.length === 0) return null;
  return (
    <details className="group rounded-md border border-border">
      <summary className="flex min-h-11 cursor-pointer items-center px-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        Guias desta etapa ({guides.length})
      </summary>
      <ul className="space-y-1 px-2 pb-2" aria-label={`Guias do ${lens}`}>
        {guides.map((g) => (
          <li key={g.id} className="min-w-0 break-words text-xs">
            <span>{g.titulo}</span>
            <DownloadLink entry={g} />
          </li>
        ))}
      </ul>
    </details>
  );
}

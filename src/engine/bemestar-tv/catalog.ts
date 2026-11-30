import { isInCatalog } from "./eligibility";
import type { CaptionState, Episode, Lens, Profile } from "./types";

export interface CatalogFilters {
  query?: string;
  lens?: Lens | null;
  dimension?: string | null;
  profile?: Profile | null;
  /** "short" até 10 min, "medium" até 20, "long" acima; episódio sem duração verificada não casa com duração. */
  duration?: "short" | "medium" | "long" | null;
  captions?: CaptionState | null;
}

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function searchCatalog(
  episodes: readonly Episode[],
  f: CatalogFilters,
  now: Date,
  opts: { preview?: boolean } = {},
): Episode[] {
  const q = f.query ? norm(f.query).split(/\s+/).filter(Boolean) : [];
  return episodes.filter((e) => {
    if (!isInCatalog(e, now, opts)) return false;
    if (f.lens && !e.tags.lenses.includes(f.lens)) return false;
    if (f.dimension && !e.tags.dimensions.includes(f.dimension)) return false;
    if (f.profile && !e.tags.profiles.includes(f.profile)) return false;
    if (f.captions && e.captions !== f.captions) return false;
    if (f.duration) {
      if (e.durationSec === null) return false;
      const m = e.durationSec / 60;
      const ok =
        f.duration === "short" ? m <= 10 : f.duration === "medium" ? m > 10 && m <= 20 : m > 20;
      if (!ok) return false;
    }
    if (q.length) {
      const hay = norm(
        [e.titlePt, e.titleOriginal, e.speaker, ...e.tags.themes, ...e.tags.competencies].join(" "),
      );
      if (!q.every((t) => hay.includes(t))) return false;
    }
    return true;
  });
}

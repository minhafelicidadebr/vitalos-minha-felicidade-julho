import {
  initialSchedule,
  nextReviewDate,
  reviewCard,
  type CardSchedule,
} from "@/engine/learning/sm2-engine";

// Progresso da Bem-Estar TV, só neste navegador. Participação, prática concluída e revisão agendada ficam
// separadas e NUNCA alteram índice (IVO), XP de desempenho ou qualquer dado institucional.

export interface TvProgress {
  /** Participação: abriu e marcou o episódio como assistido. */
  watched: string[];
  /** Prática concluída por episódio e perfil. */
  practiced: Array<{ episodeId: string; profile: string; at: string }>;
  /** Revisões agendadas pelo agendador da Academia (SM-2). Chave: episódio:perfil. */
  reviews: Record<string, { dueAt: string; schedule: CardSchedule }>;
  /** Cartões de revisão rápida marcados como dominados. */
  mastered: string[];
}

export const EMPTY_PROGRESS: TvProgress = { watched: [], practiced: [], reviews: {}, mastered: [] };
export const TV_STORAGE_KEY = "vitalos:bem-estar-tv:v1";

export function reviewKey(episodeId: string, profile: string): string {
  return `${episodeId}:${profile}`;
}

export function markWatched(p: TvProgress, episodeId: string): TvProgress {
  return p.watched.includes(episodeId) ? p : { ...p, watched: [...p.watched, episodeId] };
}

export function markPracticed(
  p: TvProgress,
  episodeId: string,
  profile: string,
  now: Date,
): TvProgress {
  if (p.practiced.some((x) => x.episodeId === episodeId && x.profile === profile)) return p;
  return { ...p, practiced: [...p.practiced, { episodeId, profile, at: now.toISOString() }] };
}

export function scheduleReview(
  p: TvProgress,
  episodeId: string,
  profile: string,
  quality: 1 | 3 | 5,
  now: Date,
): TvProgress {
  const key = reviewKey(episodeId, profile);
  const schedule = reviewCard(p.reviews[key]?.schedule ?? initialSchedule(), quality);
  const due = nextReviewDate(now, schedule.intervalDays);
  if (!Number.isFinite(due.getTime())) return p;
  return { ...p, reviews: { ...p.reviews, [key]: { dueAt: due.toISOString(), schedule } } };
}

export function toggleMastered(p: TvProgress, cardId: string): TvProgress {
  return p.mastered.includes(cardId)
    ? { ...p, mastered: p.mastered.filter((x) => x !== cardId) }
    : { ...p, mastered: [...p.mastered, cardId] };
}

export function loadProgress(): TvProgress {
  try {
    const raw = localStorage.getItem(TV_STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const v = JSON.parse(raw) as Partial<TvProgress>;
    return {
      watched: Array.isArray(v.watched) ? v.watched.filter((x) => typeof x === "string") : [],
      practiced: Array.isArray(v.practiced) ? v.practiced : [],
      reviews: v.reviews && typeof v.reviews === "object" ? v.reviews : {},
      mastered: Array.isArray(v.mastered) ? v.mastered.filter((x) => typeof x === "string") : [],
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function saveProgress(p: TvProgress): boolean {
  try {
    localStorage.setItem(TV_STORAGE_KEY, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}

export function dueReviews(p: TvProgress, now: Date): string[] {
  return Object.entries(p.reviews)
    .filter(([, r]) => new Date(r.dueAt).getTime() <= now.getTime())
    .map(([k]) => k);
}

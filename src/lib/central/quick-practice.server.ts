import { editionState, editions } from "@/app/academia/quick-practice-policy";
import { practiceReview } from "@/app/academia/quick-practice-review";
import { practices, type Practice } from "@/app/academia/quick-practices";
import { sha256 } from "./editorial-digest.server";

// Somente o trecho de aplicação da edição revisada. Nunca indexar gabaritos.
export async function approvedExcerpt(
  practice: Practice,
  requested: string,
  today?: string,
  events?: unknown,
) {
  const review = practiceReview(practice.topic);
  if (!review || requested !== practice.apply) return null;
  const key = review.id + "@" + review.version;
  if (editionState(key, today, events) !== "approved") return null;
  try {
    const snapshot = JSON.stringify([practice, review]);
    if ((await sha256(snapshot)) !== editions[key]) return null;
    return {
      key,
      text: requested,
      source: review.source.label,
      theme: review.theme,
      limit: review.limit,
    };
  } catch {
    return null;
  }
}

export async function quickPracticeExcerpt(topic: string, requested: string) {
  const practice = practices.find((p) => p.topic === topic);
  return practice ? approvedExcerpt(practice, requested) : null;
}

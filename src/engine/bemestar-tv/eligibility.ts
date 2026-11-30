import type { Episode, Right } from "./types";

// Superfícies que dependem de direito próprio. Direito ausente, em revisão, revogado ou vencido retira o ativo.
export type Surface = "catalog" | "cover" | "player" | "transcript" | "ai";

export interface Eligibility {
  ok: boolean;
  reasons: string[];
}

function rightProblem(r: Right, now: Date): string | null {
  if (r.status === "revoked") return "direito revogado";
  if (r.status !== "authorized")
    return r.status === "pending_review" ? "direito em revisão" : "direito não revisado";
  if (r.expiresAt && new Date(r.expiresAt).getTime() <= now.getTime()) return "direito vencido";
  return null;
}

/** `preview`: prévia editorial; só afrouxa o estado editorial do catálogo, nunca os direitos. */
export function surfaceEligibility(
  ep: Episode,
  surface: Surface,
  now: Date,
  opts: { preview?: boolean } = {},
): Eligibility {
  const reasons: string[] = [];
  if (ep.editorial.status === "withdrawn") reasons.push("episódio retirado");
  else if (
    ep.editorial.status !== "published" &&
    !(opts.preview && ep.editorial.status === "in_review")
  ) {
    reasons.push("sem publicação editorial");
  }
  const need = {
    catalog: null,
    cover: ep.rights.cover,
    player: ep.rights.embed,
    transcript: ep.rights.transcript,
    ai: ep.rights.aiUse,
  }[surface];
  if (need) {
    const problem = rightProblem(need, now);
    if (problem) reasons.push(problem);
  }
  return { ok: reasons.length === 0, reasons };
}

export function isInCatalog(ep: Episode, now: Date, opts: { preview?: boolean } = {}): boolean {
  return surfaceEligibility(ep, "catalog", now, opts).ok;
}

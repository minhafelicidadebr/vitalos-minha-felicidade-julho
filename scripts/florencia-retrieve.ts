// Bancada editorial offline. A consulta seleciona uma chave exata, nunca texto de usuários.
import { readFileSync } from "node:fs";
import { z } from "zod";
import { review } from "./florencia-curation";
import { laboratory } from "./florencia-lab";
import { compileLibrary, editorialCaveat } from "./florencia-library";

const scope = z
  .object({
    action: z.string().min(1),
    profile: z.literal("lider"),
    segment: z.literal("enterprise"),
    route: z.literal("/voz-segura"),
    privacy: z.literal("aggregate_only"),
    mode: z.literal("DEMO"),
  })
  .strict();

export function retrieveForReview(query: unknown, ledger: unknown, day: string) {
  const parsed = scope.safeParse(query);
  if (!parsed.success) return null;
  const approved = review(ledger, day, laboratory()).filter(
    (row) => row.editorialCurrent && row.evaluation === "passed",
  );
  if (!approved.length) return null;
  const matches = compileLibrary().cards.flatMap((card) => {
    const row = approved.find((x) => x.id === card.skill_id);
    if (!row) return [];
    return card.responses
      .filter(
        (r) =>
          r.action === parsed.data.action &&
          r.profile === parsed.data.profile &&
          r.segment === parsed.data.segment &&
          r.scope === parsed.data.mode &&
          r.state === "published",
      )
      .map((r) => ({
        edition: r.edition,
        fingerprint: row.fingerprint,
        until: row.until,
        statement: r.claim.safe_claim,
        caveat: editorialCaveat(r),
        claim: r.requiredClaimId,
        source: {
          id: r.studyId,
          citation: r.citation,
          doi: r.doi,
          grade: r.grade,
          lastVerified: r.lastVerified,
        },
      }));
  });
  return matches.length === 1 ? matches[0] : null;
}
if (import.meta.main) {
  const ledger = JSON.parse(
    readFileSync(new URL("../docs/ai/florencia/curadoria.json", import.meta.url), "utf8"),
  );
  const result = retrieveForReview(
    {
      action: process.argv[2],
      profile: "lider",
      segment: "enterprise",
      route: "/voz-segura",
      privacy: "aggregate_only",
      mode: "DEMO",
    },
    ledger,
    new Date().toISOString().slice(0, 10),
  );
  console.log(JSON.stringify(result ?? { status: "unavailable" }, null, 2));
}

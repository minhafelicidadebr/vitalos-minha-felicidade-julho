// Server function da proposta Academia → Agir (só validação, sem persistência). POST e `.strict()`: papel,
// organização, plano e prioridade do cliente são recusados. A confirmação explícita é parte do esquema.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { academiaCandidateSchema } from "@/engine/learning/academia-proposal";

export const academiaProposalSchema = z
  .object({
    accessToken: z.string().min(10).optional(),
    confirmadaPelaPessoa: z.literal(true),
    minuta: academiaCandidateSchema,
  })
  .strict();

export const validateAcademiaProposalFn = createServerFn({ method: "POST" })
  .inputValidator(academiaProposalSchema)
  .handler(async ({ data }) =>
    (await import("@/lib/ivo/academia-proposal.server")).validateAcademiaProposal(data),
  );

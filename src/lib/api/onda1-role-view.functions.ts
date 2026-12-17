// Server function do rascunho NR-1 · Onda 1 por papel. POST e `.strict()`: papel, organização e
// seções vindos do cliente são recusados (a sessão é a única fonte). Só o cenário SINTÉTICO da
// triagem é escolhível, e ele só tem efeito na visão do SST.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const onda1RoleViewSchema = z
  .object({
    accessToken: z.string().min(10).optional(),
    cycle: z.string().regex(/^(20[0-9]{2}|2100)-T[1-4]$/).optional(),
    scenario: z.enum(["base", "diferenca", "completo", "varios"]).optional(),
  })
  .strict();

export const loadOnda1RoleViewFn = createServerFn({ method: "POST" })
  .inputValidator(onda1RoleViewSchema)
  .handler(async ({ data }) => (await import("@/lib/nr1/onda1-role-view.server")).loadOnda1RoleView(data));

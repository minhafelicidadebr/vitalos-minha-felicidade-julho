// Server function do contexto empresarial para a Academia. POST e `.strict()`: papel, organização e prioridade do
// cliente são recusados (a sessão é a única fonte). Autorização e derivação em src/lib/ivo/academia-context.server.ts.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const academiaContextSchema = z
  .object({ accessToken: z.string().min(10).optional() })
  .strict();

export const loadAcademiaContextFn = createServerFn({ method: "POST" })
  .inputValidator(academiaContextSchema)
  .handler(async ({ data }) =>
    (await import("@/lib/ivo/academia-context.server")).loadAcademiaContext(data),
  );

// Server function do ponto único de exposição do Q1 (W3). Regras em `@/lib/nr1/exposicao-q1.server`.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const loadExposicaoQ1Fn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ accessToken: z.string().min(10).optional() }).strict())
  .handler(async ({ data }) => (await import("@/lib/nr1/exposicao-q1.server")).loadExposicaoQ1(data));

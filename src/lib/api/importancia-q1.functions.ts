// Server function da camada empírica da matriz (W5). Regras em `@/lib/nr1/importancia-q1.server`.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const loadImportanciaQ1Fn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ accessToken: z.string().min(10).optional() }).strict())
  .handler(async ({ data }) => (await import("@/lib/nr1/importancia-q1.server")).loadImportanciaQ1(data));

// Central de Implementação · contexto para a sessão institucional (só perfil RH).
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const loadCentralFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ accessToken: z.string().min(10).optional() }).strict())
  .handler(async ({ data }) => (await import("@/lib/central/central-context.server")).loadCentral(data));

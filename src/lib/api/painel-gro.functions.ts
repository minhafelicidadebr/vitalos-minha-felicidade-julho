// Server function do Painel do Ciclo GRO. Autorização e regras em `@/lib/nr1/painel-gro.server`;
// aqui só o contrato de entrada. `demo: true` devolve a fixture sintética pelo MESMO contrato.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const loadPainelGroFn = createServerFn({ method: "POST" })
  .inputValidator(
    z
      .object({
        accessToken: z.string().min(10).optional(),
        cycle: z.string().regex(/^(20[0-9]{2}|2100)-T[1-4]$/).optional(),
        demo: z.boolean().optional(),
      })
      .strict(),
  )
  .handler(async ({ data }) => {
    if (data.demo) return (await import("@/lib/nr1/painel-gro.demo")).loadPainelGroDemo();
    return (await import("@/lib/nr1/painel-gro.server")).loadPainelGro({ accessToken: data.accessToken, cycle: data.cycle });
  });

/** "Salvar no plano" (P4): o cliente manda só a dimensão da frente; o resto é refeito no servidor. */
export const saveGroRiskActionFn = createServerFn({ method: "POST" })
  .inputValidator(
    z
      .object({
        accessToken: z.string().min(10),
        cycle: z.string().regex(/^(20[0-9]{2}|2100)-T[1-4]$/).optional(),
        dimensionId: z.string().regex(/^[a-z][a-z0-9_]{0,63}$/),
      })
      .strict(),
  )
  .handler(async ({ data }) => (await import("@/lib/nr1/painel-gro-acao.server")).saveGroRiskAction(data));

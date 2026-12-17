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

/**
 * "Salvar no plano" (P4) e "Aplicar no plano" do Mundo do Driver (W6): o cliente manda só a
 * dimensão da frente OU o driver; frente, medidas, prazo e driver são refeitos no servidor.
 */
const SLUG = /^[a-z][a-z0-9_]{0,63}$/;
export const saveGroRiskActionFn = createServerFn({ method: "POST" })
  .inputValidator(
    z
      .object({
        accessToken: z.string().min(10),
        cycle: z.string().regex(/^(20[0-9]{2}|2100)-T[1-4]$/).optional(),
        dimensionId: z.string().regex(SLUG).optional(),
        driverId: z.string().regex(SLUG).optional(),
      })
      .strict()
      .refine((d) => (d.dimensionId === undefined) !== (d.driverId === undefined), { message: "Informe a dimensão ou o driver." }),
  )
  .handler(async ({ data }) => {
    const { saveGroRiskAction } = await import("@/lib/nr1/painel-gro-acao.server");
    const { accessToken, cycle } = data;
    return data.dimensionId !== undefined
      ? saveGroRiskAction({ accessToken, cycle, dimensionId: data.dimensionId })
      : saveGroRiskAction({ accessToken, cycle, driverId: data.driverId! });
  });

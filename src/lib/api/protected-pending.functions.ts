// Server function da pendência protegida (rodada N). POST e `.strict()`: organização, ciclo do
// usuário, papel e designação vêm da sessão; o cliente só escolhe o destino do encaminhamento.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const protectedPendingSchema = z
  .object({
    accessToken: z.string().min(10),
    cycle: z.string().regex(/^(20[0-9]{2}|2100)-T[1-4]$/),
    destination: z.enum(["canal_acolhimento_empresa", "servico_saude_trabalho", "escuta_coletiva"]),
  })
  .strict();

export const operateProtectedPendingFn = createServerFn({ method: "POST" })
  .inputValidator(protectedPendingSchema)
  .handler(async ({ data }) => {
    const { authorizeQ1Access } = await import("@/lib/nr1/q1-access.server");
    const access = await authorizeQ1Access({ accessToken: data.accessToken, cycleKey: data.cycle });
    if (!access.ok) return { ok: false as const, reason: access.category };
    const { operateProtectedPending } = await import("@/lib/nr1/protected-pending.server");
    const r = operateProtectedPending(access, data.destination);
    return r.ok ? { ok: true as const } : { ok: false as const, reason: r.reason };
  });

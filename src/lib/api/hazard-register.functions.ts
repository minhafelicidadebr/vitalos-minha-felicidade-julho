// Server function do registro de perigos fora do catálogo (Q1 · Onda 2). POST e `.strict()`:
// organização, papel, autor e id de perigo novo nunca vêm do cliente. Respostas brutas,
// contagens ou qualquer pedido fora destes comandos são recusados pelo próprio esquema.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const contentShape = {
  label: text(3, 120),
  description: text(10, 1500),
  possibleConsequence: z.string().trim().max(200),
  groupIds: z.array(z.string().min(1).max(60)).min(1).max(20),
  origin: z.enum(["observacao_trabalho", "escuta_coletiva", "documento", "relato_canal"]),
  evidenceRef: z.string().trim().min(3).max(300).nullable(),
};
const id = z.string().uuid();

export const hazardCommandSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("propose"), ...contentShape }).strict(),
  z.object({ kind: z.literal("edit"), hazardId: id, baseVersion: z.number().int().positive(), ...contentShape }).strict(),
  z.object({ kind: z.literal("start_review"), hazardId: id }).strict(),
  z.object({ kind: z.literal("decide"), hazardId: id, decision: z.enum(["validado", "recusado"]), rationale: text(10, 1500) }).strict(),
  z.object({ kind: z.literal("archive"), hazardId: id, rationale: text(10, 1500) }).strict(),
]);

export const hazardOperateSchema = z
  .object({
    accessToken: z.string().min(10),
    cycle: z.string().regex(/^(20[0-9]{2}|2100)-T[1-4]$/),
    command: hazardCommandSchema,
  })
  .strict();

export const operateHazardRegisterFn = createServerFn({ method: "POST" })
  .inputValidator(hazardOperateSchema)
  .handler(async ({ data }) => {
    const { authorizeQ1Access } = await import("@/lib/nr1/q1-access.server");
    const access = await authorizeQ1Access({ accessToken: data.accessToken, cycleKey: data.cycle });
    if (!access.ok) return { ok: false as const, reason: access.category, error: access.error };
    const { operateHazardRegister } = await import("@/lib/nr1/hazard-register.server");
    const r = await operateHazardRegister(access, data.command);
    // Só o resultado (aceito ou motivo). A tela relê a visão do papel; nada do registro sai daqui.
    return r.ok ? { ok: true as const } : { ok: false as const, reason: r.reason };
  });

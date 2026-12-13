// Apenas a projeção coletiva de membros. Nunca usar o plano administrativo.
import { z } from "zod";

const plansSchema = z
  .array(
    z.object({
      cycle: z.string().trim().min(1),
      status: z.enum(["active", "closed"]),
      actions: z
        .array(
          z.object({
            status: z.enum([
              "planejada",
              "em_execucao",
              "interrompida",
              "concluida",
              "em_vigilancia",
            ]),
            hasExecutionRecord: z.boolean(),
          }),
        )
        .min(1),
    }),
  )
  .min(1);

export function executiveSummary(input: unknown) {
  const parsed = plansSchema.safeParse(input);
  if (!parsed.success) return null;
  const active = parsed.data.filter((p) => p.status === "active");
  const actions = active.flatMap((p) => p.actions);
  const counts = { planejada: 0, em_execucao: 0, interrompida: 0, concluida: 0, em_vigilancia: 0 };
  for (const action of actions) counts[action.status]++;
  return {
    cycles: new Set(active.map((p) => p.cycle)).size,
    counts,
    recorded: actions.filter((a) => a.hasExecutionRecord).length,
    total: actions.length,
  };
}
export type ExecutiveSummary = NonNullable<ReturnType<typeof executiveSummary>>;

export function executiveDecision(summary: ExecutiveSummary) {
  if (!summary.total)
    return "Há somente planos encerrados na devolutiva. Peça ao RH a síntese do período antes de definir novos compromissos.";
  if (summary.counts.interrompida)
    return "Pergunte ao RH qual impedimento exige apoio da direção e combine quando rever a decisão.";
  if (summary.counts.planejada)
    return "Confirme com o RH quais recursos são necessários para iniciar as medidas planejadas.";
  return "Combine com o RH uma revisão dos indicadores antes de comunicar resultados.";
}

import { cycleOfInstant, formatCycleKey } from "@/domain/ivo/cycle-key";
import type { GuideServerContext } from "./guide-entry";
import type { Signal } from "./next-operation";
import type { GuideContextDeps } from "./guide-context.server";

import { summarizeRh, type Plan, type RhAttention } from "./rh-attention";
import { todayInSaoPaulo } from "../ivo/local-date";
type Actor = { orgId: string; userId: string; role: string };

export async function preparationScope(token: string) {
  const { operatePreparation } = await import("@/lib/ivo/q1-preparation.server");
  const cycle = formatCycleKey(cycleOfInstant(new Date().toISOString()));
  const result = await operatePreparation({ accessToken: token, cycle });
  return result.ok ? result.view.scope : null;
}

type Review = {
  status: string;
  reviewerId?: string;
  submitted?: boolean;
  snapshot?: unknown;
  feedback?: unknown;
};
export function reviewSignal(data: Review, actorId: string) {
  if (data.status === "forbidden") return "idle";
  if (data.status !== "ready") return "error";
  return data.reviewerId === actorId &&
    data.submitted &&
    Array.isArray(data.snapshot) &&
    data.snapshot.length > 0 &&
    data.feedback === null
    ? "review"
    : "idle";
}

async function pendingReview(actor: Actor): Promise<Signal> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const cycle = formatCycleKey(cycleOfInstant(new Date().toISOString()));
  const client = supabaseAdmin as unknown as {
    rpc(
      name: string,
      p: Record<string, unknown>,
    ): PromiseLike<{ error: unknown; data: Review | null }>;
  };
  const { data, error } = await client.rpc("q1_technical_review", {
    p_org: actor.orgId,
    p_actor: actor.userId,
    p_cycle: cycle,
    p_command: { kind: "read" },
  });
  if (error || !data) return "error";
  return reviewSignal(data, actor.userId);
}

export async function operationSignal(
  ctx: GuideServerContext,
  actor: Actor,
  token: string,
  plans: Plan[],
  feedback: boolean,
  deps: GuideContextDeps,
): Promise<Signal | { signal: "active" | "draft" | "interrupted"; summary: RhAttention | null }> {
  if (ctx.unavailable === "modules") return "error";
  if (ctx.perspective === "sst") {
    if (!ctx.availableLenses.includes("Q1")) return "disabled";
    if (actor.role !== "SST_PROFISSIONAL") return "denied";
    return (deps.review ?? pendingReview)(actor);
  }
  if (ctx.unavailable) return "error";
  if (!ctx.availableLenses.includes("Q2")) return "disabled";
  if (ctx.perspective === "lideranca") {
    if (!ctx.grantedCapabilities.includes("q2.execucao_lideranca")) return "denied";
    if (ctx.tasks.some((t) => t.status === "interrompida")) return "interrupted";
    return ctx.tasks.some((t) => ["planejada", "em_execucao"].includes(t.status))
      ? "assigned"
      : "idle";
  }
  if (ctx.perspective !== "rh")
    return !ctx.grantedCapabilities.includes("q2.devolutiva_coletiva")
      ? "denied"
      : feedback
        ? "feedback"
        : "idle";
  if (!ctx.grantedCapabilities.includes("q2.leitura_plano")) return "denied";
  const read =
    deps.readQ2 ??
    (async (accessToken: string) =>
      (await import("@/lib/ivo/ivo-q2-reading.server")).loadIvoQ2ReadingForSession({
        accessToken,
      }));
  const result = await read(token);
  if (!result.ok)
    return result.category === "module_disabled"
      ? "disabled"
      : result.category === "backend"
        ? "error"
        : "denied";
  if (result.state === "no_wave") return "no_wave";
  const { overall, wave, sectors } = result.view;
  if (overall !== "available")
    return sectors.some((s) => s.group === "unavailable") ? "error" : overall;
  const matching = plans.filter((p) => p.actions.some((a) => a.source?.waveId === wave.id));
  const planDecision = (signal: "active" | "draft" | "interrupted") => ({
    signal,
    summary: summarizeRh(
      matching,
      wave.id,
      signal === "draft" ? "draft" : "active",
      todayInSaoPaulo(deps.now?.()),
    ),
  });
  if (
    matching.some(
      (p) =>
        p.status === "active" &&
        p.actions.some((a) => a.source?.waveId === wave.id && a.status === "interrompida"),
    )
  )
    return planDecision("interrupted");
  if (matching.some((p) => p.status === "active")) return planDecision("active");
  if (matching.some((p) => p.status === "draft")) return planDecision("draft");
  if (matching.some((p) => p.status === "closed")) return "closed";
  return "available";
}

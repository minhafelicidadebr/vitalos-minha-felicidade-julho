// Q1 · Onda 2 · Registro de perigos fora do catálogo — ponte SERVER-ONLY.
//
// O papel do ator vem de `authorizeQ1Access` (organização, ciclo e designação da sessão); o
// motor puro decide se o comando vale; a RPC só anexa o evento com a sequência esperada.
// O cliente nunca envia organização, papel, id de perigo novo nem autor.

import { randomUUID } from "node:crypto";
import {
  EMPTY_HAZARD_REGISTER,
  applyHazardEvent,
  replayHazardEvents,
  type HazardActor,
  type HazardCommand,
  type HazardContext,
  type HazardEvent,
  type HazardRefusal,
  type HazardRegisterState,
} from "@/engine/nr1/hazard-register-engine";
import { MTE_FACTORS_DRAFT } from "@/domain/nr1/mte-factors.draft";
import { ONDA1_GROUPS } from "@/domain/nr1/q1-nr1-onda1.fixtures";
import type { Q1Audience } from "@/domain/nr1/q1-onda1-audience";

export type HazardStoreReply =
  | { status: "ready"; sequence: number; events: HazardEvent[] }
  | { status: "stale" | "forbidden" | "invalid" };

export interface HazardStore {
  call(input: {
    orgId: string;
    cycleKey: string;
    actorId: string;
    actorRole: HazardActor | null;
    base: number | null;
    command: HazardCommand | null;
  }): Promise<HazardStoreReply>;
}

/** Contexto do motor: catálogo oficial (13 fatores) e grupos declarados no ciclo (sintéticos no ensaio). */
export const HAZARD_CONTEXT: HazardContext = {
  catalogLabels: MTE_FACTORS_DRAFT.map((f) => f.label),
  declaredGroups: ONDA1_GROUPS.map((g) => g.groupId),
};

export function hazardActorFor(audience: Q1Audience): HazardActor {
  return audience;
}

export function createSupabaseHazardStore(): HazardStore {
  return {
    async call(i) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const client = supabaseAdmin as unknown as {
        rpc(name: "q1_org_hazard_register", p: Record<string, unknown>): PromiseLike<{ data: unknown; error: unknown }>;
      };
      const { data, error } = await client.rpc("q1_org_hazard_register", {
        p_org: i.orgId,
        p_cycle: i.cycleKey,
        p_actor: i.actorId,
        p_actor_role: i.actorRole,
        p_base: i.base,
        p_command: i.command,
      });
      if (error) throw new Error("registro indisponível");
      return data as HazardStoreReply;
    },
  };
}

export type HazardReadResult = { ok: true; state: HazardRegisterState } | { ok: false; reason: "corrupted" | "forbidden" | "backend" };

export async function readHazardRegister(
  access: { orgId: string; userId: string; cycleKey: string },
  store: HazardStore = createSupabaseHazardStore(),
): Promise<HazardReadResult> {
  let reply: HazardStoreReply;
  try {
    reply = await store.call({ ...access, actorId: access.userId, actorRole: null, base: null, command: null });
  } catch {
    return { ok: false, reason: "backend" };
  }
  if (reply.status !== "ready") return { ok: false, reason: "forbidden" };
  const r = replayHazardEvents(reply.events, HAZARD_CONTEXT);
  // Falha de leitura ou registro corrompido nunca vira "nenhum perigo".
  return r.ok ? { ok: true, state: r.state } : { ok: false, reason: "corrupted" };
}

export type HazardOperateResult =
  | { ok: true; state: HazardRegisterState }
  | { ok: false; reason: HazardRefusal | "corrupted" | "forbidden" | "backend" | "stale" };

/** Comando vindo do cliente: `propose` sem id (o servidor gera). */
export type HazardClientCommand =
  | (Omit<Extract<HazardCommand, { kind: "propose" }>, "hazardId">)
  | Exclude<HazardCommand, { kind: "propose" }>;

export async function operateHazardRegister(
  access: { orgId: string; userId: string; cycleKey: string; audience: Q1Audience },
  clientCommand: HazardClientCommand,
  store: HazardStore = createSupabaseHazardStore(),
  newId: () => string = randomUUID,
  now: () => Date = () => new Date(),
): Promise<HazardOperateResult> {
  const read = await readHazardRegister(access, store);
  if (!read.ok) return read;
  const command: HazardCommand =
    clientCommand.kind === "propose" ? { ...clientCommand, hazardId: newId() } : clientCommand;
  const actor = hazardActorFor(access.audience);
  const event: HazardEvent = { sequence: read.state.lastSequence + 1, actor, at: now().toISOString(), command };
  const applied = applyHazardEvent(read.state, event, HAZARD_CONTEXT);
  if (!applied.ok) return applied;
  // Trabalhador nunca chega aqui com sucesso (o motor recusa); a RPC também só aceita os três papéis.
  let reply: HazardStoreReply;
  try {
    reply = await store.call({
      orgId: access.orgId,
      cycleKey: access.cycleKey,
      actorId: access.userId,
      actorRole: actor,
      base: read.state.lastSequence,
      command,
    });
  } catch {
    return { ok: false, reason: "backend" };
  }
  if (reply.status === "stale") return { ok: false, reason: "stale" };
  if (reply.status !== "ready") return { ok: false, reason: "forbidden" };
  const after = replayHazardEvents(reply.events, HAZARD_CONTEXT);
  return after.ok ? { ok: true, state: after.state } : { ok: false, reason: "corrupted" };
}

export { EMPTY_HAZARD_REGISTER };

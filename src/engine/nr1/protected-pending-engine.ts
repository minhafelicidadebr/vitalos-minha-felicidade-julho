// Q1 · pendência protegida do SST designado (rodada N, 10/12/2026) — SÓ NO ENSAIO SINTÉTICO.
//
// A triagem retida (regra TT) não diz se houve relato. Para o SST não perder a capacidade de agir,
// todo ciclo com triagem tem UMA pendência protegida, sempre presente, com o mínimo de informação:
// "verifique a caixa protegida de acolhimento e encaminhe pelo fluxo protegido". A pendência existe
// com ou sem relato, então a sua presença não revela nada; o conteúdo do relato fica fora do app.
// Só o SST designado do ciclo opera. Uso real DESLIGADO por construção.

export const PENDING_DESTINATIONS = ["canal_acolhimento_empresa", "servico_saude_trabalho", "escuta_coletiva"] as const;
export type PendingDestination = (typeof PENDING_DESTINATIONS)[number];

export interface ProtectedPending {
  pendingId: string;
  kind: "acolhimento_protegido";
  status: "aberta" | "encaminhada";
  destination: PendingDestination | null;
}

export type PendingActor = "sst_designado" | "outro";
export type PendingRefusal = "role_not_allowed" | "fluxo_real_desativado" | "invalid_destination" | "already_forwarded";

export function openPending(cycleKey: string): ProtectedPending {
  return { pendingId: `q1-acolhimento-${cycleKey}`, kind: "acolhimento_protegido", status: "aberta", destination: null };
}

export function forwardPending(
  current: ProtectedPending,
  cmd: { actor: PendingActor; destination: string; dataOrigin: "synthetic" | "real" },
): { ok: true; next: ProtectedPending } | { ok: false; reason: PendingRefusal } {
  if (cmd.dataOrigin !== "synthetic") return { ok: false, reason: "fluxo_real_desativado" };
  if (cmd.actor !== "sst_designado") return { ok: false, reason: "role_not_allowed" };
  if (!(PENDING_DESTINATIONS as readonly string[]).includes(cmd.destination)) return { ok: false, reason: "invalid_destination" };
  if (current.status === "encaminhada") return { ok: false, reason: "already_forwarded" };
  return { ok: true, next: { ...current, status: "encaminhada", destination: cmd.destination as PendingDestination } };
}

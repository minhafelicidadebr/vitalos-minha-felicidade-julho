// Pendência protegida do SST designado · servidor (rodada N, só ensaio sintético).
// Quem OPERA: só o SST designado do ciclo e da organização (resolvido por `authorizeQ1Access`).
// Quem VÊ: só o SST designado (seção "triagem"). A pendência não carrega grupo, contagem nem sinal.
// Persistência: memória do processo do ensaio local. O fluxo real exige persistência própria e
// aceite separado (pendência P-N-2); aqui ele é recusado por construção (`dataOrigin`).
import { forwardPending, openPending, type PendingRefusal, type ProtectedPending } from "@/engine/nr1/protected-pending-engine";
import type { Q1Access } from "./q1-access.server";

export interface PendingStore {
  get(key: string): ProtectedPending | undefined;
  set(key: string, v: ProtectedPending): void;
}

const memory = new Map<string, ProtectedPending>();
export const memoryPendingStore: PendingStore = { get: (k) => memory.get(k), set: (k, v) => void memory.set(k, v) };
export const newPendingStore = (): PendingStore => {
  const m = new Map<string, ProtectedPending>();
  return { get: (k) => m.get(k), set: (k, v) => void m.set(k, v) };
};

type Granted = Extract<Q1Access, { ok: true }>;
const keyOf = (a: Granted) => `${a.orgId}|${a.cycleKey}`;

export function readProtectedPending(access: Granted, store: PendingStore = memoryPendingStore): ProtectedPending | null {
  if (access.audience !== "sst_designado") return null;
  return store.get(keyOf(access)) ?? openPending(access.cycleKey);
}

export function operateProtectedPending(
  access: Granted,
  destination: string,
  store: PendingStore = memoryPendingStore,
  dataOrigin: "synthetic" | "real" = "synthetic",
): { ok: true } | { ok: false; reason: PendingRefusal } {
  const current = store.get(keyOf(access)) ?? openPending(access.cycleKey);
  const r = forwardPending(current, { actor: access.audience === "sst_designado" ? "sst_designado" : "outro", destination, dataOrigin });
  if (!r.ok) return r;
  store.set(keyOf(access), r.next);
  return { ok: true };
}

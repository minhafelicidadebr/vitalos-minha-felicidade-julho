import { useParticipationLedger as ledger } from "@/engine/gamification/participation-store";
import type { ParticipationLedgerEvent } from "@/engine/gamification/participation-ledger";
export type SyncPhase = "loading" | "ready" | "unavailable";

// O ledger é global. Uma nova conexão invalida inclusive uma leitura anterior da mesma conta.
let current: symbol | null = null;
export function connectParticipation(
  userId: string,
  load: (id: string) => Promise<ParticipationLedgerEvent[]>,
  notify: (phase: SyncPhase) => void,
) {
  const token = Symbol();
  current = token;
  ledger.getState().setSyncUserId(userId);
  const active = () => current === token && ledger.getState().syncUserId === userId;
  notify("loading");
  void load(userId)
    .then((events) => {
      if (!active()) return;
      const merged = new Map(events.map((e) => [e.id, e]));
      for (const local of ledger.getState().events)
        if (!merged.has(local.id)) merged.set(local.id, local);
      ledger.getState().hydrate([...merged.values()]);
      notify("ready");
    })
    .catch(() => {
      if (active()) notify("unavailable");
    });
  return () => {
    if (!active()) return;
    current = null;
    ledger.getState().setSyncUserId(null);
  };
}

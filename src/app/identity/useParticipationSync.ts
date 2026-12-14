import { useEffect, useState } from "react";
import { useRealOrgSession } from "./useRealOrgSession";
import { connectParticipation, type SyncPhase } from "./participation-session";

async function load(id: string) {
  const { loadParticipationEvents } = await import("@/lib/cloud/learning-adapter");
  return loadParticipationEvents(id);
}
export function useParticipationSync() {
  const session = useRealOrgSession();
  const { org } = session;
  const [result, setResult] = useState<{ owner: typeof org; phase: SyncPhase } | null>(null);
  useEffect(() => {
    if (!org) return;
    return connectParticipation(org.userId, load, (phase) => setResult({ owner: org, phase }));
  }, [org]);
  const phase =
    org && result?.owner === org
      ? result.phase
      : session.status === "unavailable"
        ? "unavailable"
        : "loading";
  return { org, phase, retry: session.retry };
}

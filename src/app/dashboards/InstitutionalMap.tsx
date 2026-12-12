import { useEffect, useState } from "react";
import { loadCentralFn } from "@/lib/api/central.functions";
import { currentIvoAccessToken } from "@/components/ivo/ivo-session";
import { useRealOrgSession } from "@/app/identity/useRealOrgSession";

import { DashboardCycle } from "./DashboardCycle";
import type { CentralOutcome } from "@/lib/central/central-context.server";
import type { MeteRole } from "@/engine/season/mete-map";
export function InstitutionalMap({ role }: { role: MeteRole }) {
  const { org, loading } = useRealOrgSession();
  if (loading || !org) return null;
  return <ConnectedMap key={[org.orgId, org.userId, org.role, role].join("/")} role={role} />;
}

function ConnectedMap({ role }: { role: MeteRole }) {
  const [data, set] = useState<CentralOutcome | null>(null);
  const [version, refresh] = useState(0);
  useEffect(() => {
    let active = true;
    const retry = () => refresh((n) => n + 1);
    set(null);
    void (async () => {
      try {
        const data = await loadCentralFn({ data: { accessToken: await currentIvoAccessToken() } });
        if (active) set(data);
      } catch {
        if (active) set({ ok: false, category: "backend", error: "" });
      }
    })();
    window.addEventListener("focus", retry);
    return () => {
      active = false;
      window.removeEventListener("focus", retry);
    };
  }, [version]);
  return data ? (
    <DashboardCycle role={role} data={data} retry={() => refresh((n) => n + 1)} />
  ) : (
    <p role="status">Consultando o ciclo…</p>
  );
}

import { useEffect, useState } from "react";
import { loadCentralFn } from "@/lib/api/central.functions";
import { currentIvoAccessToken } from "@/components/ivo/ivo-session";
import { useRealOrgSession } from "@/app/identity/useRealOrgSession";
import { type NextOperation, nextOperation } from "@/lib/guide/next-operation";
import { MeteMapCard } from "./MeteMapCard";
import type { MeteRole } from "@/engine/season/mete-map";
export function InstitutionalMap({ role }: { role: MeteRole }) {
  const { org } = useRealOrgSession();
  if (!org) return null;
  return <ConnectedMap key={[org.orgId, org.userId, org.role].join("/")} role={role} />;
}

function ConnectedMap({ role }: { role: MeteRole }) {
  const [operation, set] = useState<NextOperation | null>(null);
  const [version, refresh] = useState(0);
  useEffect(() => {
    let active = true;
    const retry = () => refresh((n) => n + 1);
    set(null);
    void (async () => {
      try {
        const data = await loadCentralFn({ data: { accessToken: await currentIvoAccessToken() } });
        if (active)
          set(
            data.ok && data.context.operation
              ? data.context.operation
              : nextOperation(null, !data.ok && data.category !== "backend" ? "denied" : "error"),
          );
      } catch {
        if (active) set(nextOperation(null, "error"));
      }
    })();
    window.addEventListener("focus", retry);
    return () => {
      active = false;
      window.removeEventListener("focus", retry);
    };
  }, [version]);
  return operation ? (
    <MeteMapCard role={role} operation={operation} retry={() => refresh((n) => n + 1)} />
  ) : (
    <p role="status">Consultando o ciclo…</p>
  );
}

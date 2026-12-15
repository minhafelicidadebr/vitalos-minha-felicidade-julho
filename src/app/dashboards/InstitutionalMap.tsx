import { useInstitutionalCycle } from "./useInstitutionalCycle";
import { useRealOrgSession } from "@/app/identity/useRealOrgSession";

import { DashboardCycle } from "./DashboardCycle";
import type { MeteRole } from "@/engine/season/mete-map";
export function InstitutionalMap({ role }: { role: MeteRole }) {
  const { org, loading } = useRealOrgSession();
  if (loading || !org) return null;
  return <ConnectedMap key={[org.orgId, org.userId, org.role, role].join("/")} role={role} />;
}

function ConnectedMap({ role }: { role: MeteRole }) {
  const { data, retry } = useInstitutionalCycle();
  return data ? (
    <DashboardCycle role={role} data={data} retry={retry} />
  ) : (
    <p role="status">Consultando o ciclo…</p>
  );
}

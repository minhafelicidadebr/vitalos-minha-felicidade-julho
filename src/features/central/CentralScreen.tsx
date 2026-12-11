// Central de Implementação · estados da página a partir do papel da sessão e do servidor.
// O papel só evita pedir dados sem sessão; quem autoriza e define a perspectiva é o SERVIDOR.
import { useCallback, useEffect, useState } from "react";
import type { RoleContext } from "@/engine/rbac/rbac";
import type { CentralOutcome } from "@/lib/central/central-context.server";
import { CentralView, type CentralViewState } from "./CentralView";
import { NextStepCard } from "./NextStepCard";

export function CentralScreen({ role, load }: { role: RoleContext; load: () => Promise<CentralOutcome> }) {
  const [state, setState] = useState<CentralViewState>({ kind: "checking" });

  const fetchCentral = useCallback(async () => {
    setState({ kind: "loading" });
    try {
      const outcome = await load();
      setState(outcome.ok ? { kind: "ready", data: outcome } : { kind: "denied", category: outcome.category, message: outcome.error });
    } catch {
      setState({ kind: "network_error" });
    }
  }, [load]);

  useEffect(() => {
    if (role.source === "pending") return setState({ kind: "checking" });
    if (role.source !== "session") return setState({ kind: "no_session" });
    void fetchCentral();
  }, [role.source, role.roleId, fetchCentral]);

  return <CentralView state={state} onRetry={() => void fetchCentral()} nextStep={(data) => <NextStepCard context={data.context} />} />;
}

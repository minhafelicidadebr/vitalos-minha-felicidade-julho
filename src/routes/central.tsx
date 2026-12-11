import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { AppShell } from "@/app/shell/AppShell";
import { useEffectiveRole } from "@/app/identity/useEffectiveRole";
import { currentIvoAccessToken } from "@/components/ivo/ivo-session";
import { CentralView, type CentralViewState } from "@/features/central/CentralView";
import { NextStepCard } from "@/features/central/NextStepCard";
import { loadCentralFn } from "@/lib/api/central.functions";
import { isCentralRole } from "@/lib/central/central-access";

// Central de Implementação Q1–Q5 · perfil RH primeiro. Acesso por URL nesta fase (sem item
// de menu). O papel da sessão só evita pedir dados à toa; quem autoriza é o SERVIDOR.
export const Route = createFileRoute("/central")({
  head: () => ({ meta: [{ title: "Central de Implementação — VitalOS™" }, { name: "robots", content: "noindex" }] }),
  component: CentralPage,
});

function CentralPage() {
  const role = useEffectiveRole();
  const [state, setState] = useState<CentralViewState>({ kind: "checking" });

  const load = useCallback(async () => {
    setState({ kind: "loading" });
    try {
      const accessToken = await currentIvoAccessToken();
      const outcome = await loadCentralFn({ data: { accessToken } });
      setState(outcome.ok ? { kind: "ready", data: outcome } : { kind: "denied", category: outcome.category, message: outcome.error });
    } catch {
      setState({ kind: "network_error" });
    }
  }, []);

  useEffect(() => {
    if (role.source === "pending") return setState({ kind: "checking" });
    if (role.source !== "session") return setState({ kind: "no_session" });
    if (!isCentralRole(role.roleId)) return setState({ kind: "not_rh" });
    void load();
  }, [role.source, role.roleId, load]);

  return (
    <AppShell>
      <CentralView state={state} onRetry={() => void load()} nextStep={(data) => <NextStepCard context={data.context} />} />
    </AppShell>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useCallback } from "react";
import { AppShell } from "@/app/shell/AppShell";
import { useRealOrgSession } from "@/app/identity/useRealOrgSession";
import { useEffectiveRole } from "@/app/identity/useEffectiveRole";
import { currentIvoAccessToken } from "@/components/ivo/ivo-session";
import { CentralScreen } from "@/features/central/CentralScreen";
import { loadCentralFn } from "@/lib/api/central.functions";

// Central de Implementação Q1–Q5 · trilha do perfil da sessão. Acesso por URL e pelo CTA
// "Começar pelo meu perfil" (sem item de menu nesta fase). Quem autoriza é o SERVIDOR.
export const Route = createFileRoute("/central")({
  head: () => ({
    meta: [
      { title: "Central de Implementação — VitalOS™" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CentralPage,
});

function CentralPage() {
  const { org } = useRealOrgSession();
  const role = useEffectiveRole();
  const load = useCallback(
    async () => loadCentralFn({ data: { accessToken: await currentIvoAccessToken() } }),
    [],
  );
  return (
    <AppShell>
      <CentralScreen key={[org?.orgId, org?.userId, org?.role].join("/")} role={role} load={load} />
    </AppShell>
  );
}

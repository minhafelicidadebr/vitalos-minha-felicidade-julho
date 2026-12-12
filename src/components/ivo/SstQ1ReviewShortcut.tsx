// Atalho do SST para a revisão técnica da preparação do Q1. É só navegação: a página e o servidor
// continuam sendo a autoridade (a revisão exige designação). Aparece apenas para o papel SST do vínculo real.
import { InstitutionalMap } from "@/app/dashboards/InstitutionalMap";
import { useRealOrgSession } from "@/app/identity/useRealOrgSession";
import type { OrgSessionState } from "@/app/identity/real-org-session";

/** Só o SST do vínculo empresarial real vê o atalho; sem estado carregado, nada aparece. */
export function showsSstQ1Shortcut(state: Pick<OrgSessionState, "loading" | "org">): boolean {
  const org = state.org;
  return !state.loading && !!org && org.orgPackId === "enterprise" && org.role === "SST_PROFISSIONAL";
}

export function SstQ1ReviewShortcut() {
  const session = useRealOrgSession();
  if (!showsSstQ1Shortcut(session)) return null;
  return <InstitutionalMap role="sst" />;
}

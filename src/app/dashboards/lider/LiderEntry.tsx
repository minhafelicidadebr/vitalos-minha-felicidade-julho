import { useRealOrgSession } from "@/app/identity/useRealOrgSession";
import { HomeBoundaryNotice } from "@/app/identity/HomeBoundaryNotice";
import { resolvePackBundle } from "@/domain/packs/registry";
import { LiderDashboard } from "./LiderDashboard";
import { RealLiderDashboard } from "./RealLiderDashboard";

// Ponto de entrada de /lider. Conta institucional nunca vê a demonstração (nome, IVO e cards fictícios):
// enquanto a sessão carrega, mostra espera; resolvida, a visão de trabalho real. A demonstração fica só
// para visitante sem sessão. O servidor continua sendo a autoridade sobre dados e ações.

function Notice({
  title,
  children,
  role,
}: {
  title: string;
  children: React.ReactNode;
  role?: "status" | "alert";
}) {
  return (
    <div role={role} className="mx-auto max-w-3xl space-y-2 px-4 py-8 text-sm">
      <p className="font-medium text-foreground">{title}</p>
      <div className="text-muted-foreground">{children}</div>
    </div>
  );
}

export function LiderEntry() {
  const { status, org, retry } = useRealOrgSession();
  if (status === "loading")
    return (
      <Notice title="Verificando sua organização…" role="status">
        Em instantes mostramos as ações atribuídas a você.
      </Notice>
    );
  if (status === "unavailable") {
    return (
      <Notice title="Não foi possível consultar sua organização agora." role="alert">
        <button type="button" onClick={retry} className="min-h-11 text-primary underline">
          Tentar novamente
        </button>
      </Notice>
    );
  }
  if (status === "unlinked") {
    return (
      <Notice title="Esta conta ainda não está vinculada a uma organização.">
        Peça o convite à pessoa administradora da sua organização. Enquanto isso,{" "}
        <a className="text-primary underline" href="/academia">
          explore a Academia
        </a>
        .
      </Notice>
    );
  }
  if (status === "ready" && org) {
    const roleLabel =
      resolvePackBundle(org.orgPackId).pack.roles.find((r) => r.id === org.role)?.label ??
      "Liderança";
    return (
      <>
        <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6 empty:hidden">
          <HomeBoundaryNotice role={org.role} here="/lider" panelOwner="da liderança" />
        </div>
        <RealLiderDashboard org={org} roleLabel={roleLabel} />
      </>
    );
  }
  return <LiderDashboard />;
}

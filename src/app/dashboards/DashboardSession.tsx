import type { ReactNode } from "react";
import type { OrgSessionState, RealOrgSession } from "@/app/identity/real-org-session";

export function DashboardSession({
  session,
  demo,
  children,
}: {
  session: OrgSessionState & { retry: () => void };
  demo: ReactNode;
  children: (org: RealOrgSession) => ReactNode;
}) {
  if (session.loading || session.status === "loading")
    return (
      <p role="status" className="p-6">
        Confirmando sua sessão…
      </p>
    );
  if (session.status === "anonymous" && !session.org) return demo;
  if (session.status === "ready" && session.org) return children(session.org);
  return (
    <div role="alert" className="mx-auto my-6 max-w-xl rounded-xl border bg-card p-5">
      <p>
        {session.status === "unlinked"
          ? "Sua conta ainda não tem vínculo confirmado com uma organização. Confira o convite com o RH."
          : "Não foi possível confirmar sua organização. Tente consultar a sessão novamente."}
      </p>
      <button
        type="button"
        onClick={session.retry}
        className="mt-2 min-h-11 text-primary underline focus-visible:ring-2"
      >
        Consultar sessão novamente
      </button>
    </div>
  );
}

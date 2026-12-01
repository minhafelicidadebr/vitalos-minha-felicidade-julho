// Atalho do SST para a revisão técnica da preparação do Q1. É só navegação: a página e o servidor
// continuam sendo a autoridade (a revisão exige designação). Aparece apenas para o papel SST do vínculo real.
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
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
  return (
    <section
      aria-labelledby="sst-q1-review-title"
      data-testid="sst-q1-review-shortcut"
      className="rounded-2xl border border-primary/30 bg-primary/5 p-4"
    >
      <h2 id="sst-q1-review-title" className="font-serif text-lg text-foreground">
        Revisão técnica da preparação do Q1
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Quando o RH preparar o Q1 e designar a revisão, você registra aqui a análise técnica. É uma
        etapa distinta da preparação e não substitui o PGR.
      </p>
      <Link
        to="/ivo-integral/preparar-q1"
        className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
      >
        Abrir a revisão do Q1 <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </section>
  );
}

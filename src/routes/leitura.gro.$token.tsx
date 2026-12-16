import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { GroPublicReader, type GroPublicState } from "@/components/nr1/gro/GroPublicReader";
import { GRO_COPY } from "@/domain/nr1/gro-copy";
import { readGroPublicFn } from "@/lib/api/gro-records.functions";
import type { GroLinkAudience, GroPublicVersion } from "@/lib/nr1/gro-records.server";

// Leitura pública dos documentos do GRO por link (sem login). Token inválido, expirado, revogado
// ou erro do servidor mostram a MESMA mensagem neutra.
export const Route = createFileRoute("/leitura/gro/$token")({
  head: () => ({ meta: [{ title: "GRO · leitura · VitalOS" }, { name: "robots", content: "noindex, nofollow" }, { name: "referrer", content: "no-referrer" }] }),
  component: GroPublicPage,
});

function GroPublicPage() {
  const { token } = Route.useParams();
  const [state, setState] = useState<GroPublicState>({ status: "loading" });
  useEffect(() => {
    let active = true;
    setState({ status: "loading" });
    void (async () => {
      try {
        const r = await readGroPublicFn({ data: { token: token.slice(0, 512) } });
        const d = r ? (JSON.parse(r) as { audience: GroLinkAudience; versions: GroPublicVersion[] }) : null;
        if (active) setState(d ? { status: "ready", audience: d.audience, versions: d.versions } : { status: "invalid" });
      } catch {
        if (active) setState({ status: "invalid" });
      }
    })();
    return () => {
      active = false;
    };
  }, [token]);
  return (
    <main className="min-h-dvh bg-background">
      <div className="mx-auto max-w-6xl min-w-0 space-y-5 px-4 py-8 sm:py-12">
        <header className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">4 Lentes VitalOS™ · Domínio B</p>
          <h1 className="font-serif text-3xl">{GRO_COPY.publicTitle}</h1>
        </header>
        <GroPublicReader state={state} />
      </div>
    </main>
  );
}

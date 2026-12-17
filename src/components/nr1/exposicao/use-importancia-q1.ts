// Hook da camada empírica (W5). Sessão institucional real → servidor (onda encerrada, n ≥ 50).
// Sem sessão real, ou com `?demo=1` → base sintética de demonstração, com selo.
import { useEffect, useMemo, useState } from "react";
import { useSearch } from "@tanstack/react-router";
import { useRealOrgSession } from "@/app/identity/useRealOrgSession";
import { currentIvoAccessToken } from "@/components/ivo/ivo-session";
import { loadImportanciaQ1Fn } from "@/lib/api/importancia-q1.functions";
import type { ImportanciaQ1 } from "@/lib/nr1/importancia-q1";
import { importanciaDemo } from "@/lib/nr1/importancia-q1.demo";
import { IMPORTANCIA_COPY } from "@/domain/nr1/importancia-copy";
import { usePainelModules } from "@/components/nr1/painel/use-painel-modules";

export type ImportanciaQ1State =
  | { status: "loading" }
  | { status: "ready"; importancia: ImportanciaQ1 }
  | { status: "denied" | "error"; message: string };

export function useImportanciaQ1(): ImportanciaQ1State {
  const search = useSearch({ strict: false }) as { demo?: unknown };
  const { loading, org } = useRealOrgSession();
  const demo = search.demo !== undefined || (!loading && !org);
  const demoState = useMemo<ImportanciaQ1State>(() => (demo ? { status: "ready", importancia: importanciaDemo() } : { status: "loading" }), [demo]);
  const [real, setReal] = useState<ImportanciaQ1State>({ status: "loading" });

  useEffect(() => {
    if (demo || loading) return;
    let active = true;
    setReal({ status: "loading" });
    void (async () => {
      try {
        const accessToken = (await currentIvoAccessToken()) ?? undefined;
        const out = await loadImportanciaQ1Fn({ data: { accessToken } });
        if (!active) return;
        setReal(
          out.ok
            ? { status: "ready", importancia: out.importancia }
            : out.category === "backend"
              ? { status: "error", message: out.error }
              : { status: "denied", message: out.category === "forbidden" ? IMPORTANCIA_COPY.semPapel : out.error },
        );
      } catch {
        if (active) setReal({ status: "error", message: IMPORTANCIA_COPY.erro });
      }
    })();
    return () => {
      active = false;
    };
  }, [demo, loading, org?.orgId]);

  // A demonstração espelha a regra do servidor: papel sem o painel inteiro (CIPA) não lê esta camada.
  const temPainel = usePainelModules().some((m) => m.id === "visao");
  if (demo) return temPainel ? demoState : { status: "denied", message: IMPORTANCIA_COPY.semPapel };
  if (loading) return { status: "loading" };
  return real;
}

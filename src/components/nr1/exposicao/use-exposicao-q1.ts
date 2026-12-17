// Hook do ponto único de exposição do Q1 (W3). Sessão institucional real → exposição PUBLICADA do
// Q1 pelo servidor (k ≥ 5). Sem sessão real, ou com `?demo=1` → persona de setor, com selo.
import { useEffect, useMemo, useState } from "react";
import { useSearch } from "@tanstack/react-router";
import { useRealOrgSession } from "@/app/identity/useRealOrgSession";
import { currentIvoAccessToken } from "@/components/ivo/ivo-session";
import { usePack } from "@/engine/pack";
import { loadExposicaoQ1Fn } from "@/lib/api/exposicao-q1.functions";
import type { ExposicaoQ1 } from "@/lib/nr1/exposicao-q1";
import { exposicaoDemo } from "@/lib/nr1/exposicao-q1.demo";

export type ExposicaoQ1State =
  | { status: "loading" }
  | { status: "ready"; exposicao: ExposicaoQ1 }
  | { status: "denied" | "error"; message: string };

export function useExposicaoQ1(): ExposicaoQ1State {
  const search = useSearch({ strict: false }) as { demo?: unknown };
  const { packId } = usePack();
  const { loading, org } = useRealOrgSession();
  const demo = search.demo !== undefined || (!loading && !org);
  const demoState = useMemo<ExposicaoQ1State>(() => ({ status: "ready", exposicao: exposicaoDemo(packId) }), [packId]);
  const [real, setReal] = useState<ExposicaoQ1State>({ status: "loading" });

  useEffect(() => {
    if (demo || loading) return;
    let active = true;
    setReal({ status: "loading" });
    void (async () => {
      try {
        const accessToken = (await currentIvoAccessToken()) ?? undefined;
        const out = await loadExposicaoQ1Fn({ data: { accessToken } });
        if (!active) return;
        setReal(out.ok ? { status: "ready", exposicao: out.exposicao } : { status: out.category === "backend" ? "error" : "denied", message: out.error });
      } catch {
        if (active) setReal({ status: "error", message: "A exposição publicada não pôde ser lida agora. Nada foi mostrado." });
      }
    })();
    return () => {
      active = false;
    };
  }, [demo, loading, org?.orgId]);

  if (demo) return demoState;
  if (loading) return { status: "loading" };
  return real;
}

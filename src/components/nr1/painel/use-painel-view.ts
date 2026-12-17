// Carrega a visão do Painel do Ciclo GRO pelo servidor (papel e organização resolvidos lá).
// Usado pela visão geral e pelos módulos internos (o cartão da organização vem daqui).
import { useEffect, useState } from "react";
import { currentIvoAccessToken } from "@/components/ivo/ivo-session";
import type { PainelGroView } from "@/lib/nr1/painel-gro.contract";
import { loadPainelGroFn } from "@/lib/api/painel-gro.functions";

export type PainelStatus = "loading" | "ready" | "denied" | "error";

export function usePainelView(demo: boolean, cycle: string | undefined) {
  const [status, setStatus] = useState<PainelStatus>("loading");
  const [view, setView] = useState<PainelGroView | null>(null);
  const [message, setMessage] = useState<string | undefined>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setStatus("loading");
    void (async () => {
      try {
        const accessToken = demo ? undefined : await currentIvoAccessToken();
        const out = await loadPainelGroFn({ data: { accessToken: accessToken ?? undefined, cycle, demo: demo || undefined } });
        if (!active) return;
        if (out.ok) {
          setView(out.view);
          setStatus("ready");
          return;
        }
        setView(null);
        setMessage(out.error);
        setStatus(out.category === "backend" ? "error" : "denied");
      } catch {
        if (!active) return;
        setMessage(undefined);
        setStatus("error");
      }
    })();
    return () => {
      active = false;
    };
  }, [demo, cycle, attempt]);

  return { status, view, setView, message, retry: () => setAttempt((n) => n + 1) };
}

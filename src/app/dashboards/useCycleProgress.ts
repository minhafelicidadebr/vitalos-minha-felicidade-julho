// Progresso do ciclo para o mapa da visão geral do RH: lê os planos pelo MESMO contrato autorizado que a tela de
// ações (`loadFibtActionLoopFn`, só administrador). Falha ou recusa => `unknown`: o mapa não destaca passo nem inventa
// próxima tarefa. Nada de dado individual: só o estado das ações da organização.
import { useEffect, useState } from "react";
import { currentIvoAccessToken } from "@/components/ivo/ivo-session";
import { loadFibtActionLoopFn } from "@/lib/api/ivo-action-loop.functions";
import { cycleProgressFromPlans, type CycleProgress } from "@/engine/season/mete-map";

export function useCycleProgress(): CycleProgress {
  const [progress, setProgress] = useState<CycleProgress>("unknown");
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const accessToken = await currentIvoAccessToken();
        const outcome = await loadFibtActionLoopFn({ data: { accessToken } });
        if (active) setProgress(outcome.ok ? cycleProgressFromPlans(outcome.plans) : "unknown");
      } catch {
        if (active) setProgress("unknown");
      }
    })();
    return () => {
      active = false;
    };
  }, []);
  return progress;
}

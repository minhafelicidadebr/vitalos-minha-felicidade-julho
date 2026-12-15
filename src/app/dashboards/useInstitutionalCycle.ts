import { useEffect, useState } from "react";
import { loadCentralFn } from "@/lib/api/central.functions";
import { currentIvoAccessToken } from "@/components/ivo/ivo-session";
import type { CentralOutcome } from "@/lib/central/central-context.server";

export function useInstitutionalCycle() {
  const [data, set] = useState<CentralOutcome | null>(null);
  const [version, refresh] = useState(0);
  useEffect(() => {
    let active = true;
    const retry = () => refresh((n) => n + 1);
    set(null);
    void (async () => {
      try {
        const data = await loadCentralFn({ data: { accessToken: await currentIvoAccessToken() } });
        if (active) set(data);
      } catch {
        if (active) set({ ok: false, category: "backend", error: "" });
      }
    })();
    window.addEventListener("focus", retry);
    return () => {
      active = false;
      window.removeEventListener("focus", retry);
    };
  }, [version]);
  return { data, retry: () => refresh((n) => n + 1) };
}

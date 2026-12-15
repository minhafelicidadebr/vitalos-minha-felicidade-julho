import { perspectiveForRole } from "@/domain/guide/guide-role";
// Central de Implementação · estados da página a partir do papel da sessão e do servidor.
// O papel só evita pedir dados sem sessão; quem autoriza e define a perspectiva é o SERVIDOR.
// "Ver como…" só existe quando o servidor entregou as vozes de demonstração (perspectiva
// "plataforma"): ligar troca a tela para fixtures fictícias sem nenhuma chamada nova.
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { GuidePerspective } from "@/domain/guide/guide-types";
import type { RoleContext } from "@/engine/rbac/rbac";
import type { CentralOutcome } from "@/lib/central/central-context.server";
import { buildDemoReady, DEMO_ORG, DEMO_PERSPECTIVES, DEMO_SEAL } from "./central-demo";
import { CentralView, type CentralReady, type CentralViewState } from "./CentralView";
import { NextStepCard } from "./NextStepCard";

function DemoSwitch({
  data,
  value,
  onChange,
}: {
  data: CentralReady;
  value: GuidePerspective | null;
  onChange: (p: GuidePerspective | null) => void;
}) {
  const id = useId();
  return (
    <div className="min-w-0 space-y-2">
      <div className="space-y-1 sm:max-w-xs">
        <label htmlFor={id} className="block text-sm font-medium">
          Ver como…
        </label>
        <select
          id={id}
          value={value ?? ""}
          onChange={(e) => onChange((e.target.value || null) as GuidePerspective | null)}
          className="min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">Minha sessão (dados reais)</option>
          {DEMO_PERSPECTIVES.map((p) => (
            <option key={p} value={p}>
              {data.perspectives.find((x) => x.id === p)?.label ?? p} (demonstração)
            </option>
          ))}
        </select>
      </div>
      {value ? (
        <p
          role="status"
          data-testid="central-demo-seal"
          className="rounded-md border-2 border-dashed border-accent bg-accent/15 p-3 text-sm"
        >
          <span className="font-semibold">{DEMO_SEAL}</span> · {DEMO_ORG}. Nada aqui é gravado nem
          chega a outras pessoas.
        </p>
      ) : null}
    </div>
  );
}

export function CentralScreen({
  role,
  load,
}: {
  role: RoleContext;
  load: () => Promise<CentralOutcome>;
}) {
  const [state, setState] = useState<CentralViewState>({ kind: "checking" });
  const [demoAs, setDemoAs] = useState<GuidePerspective | null>(null);

  const request = useRef({ revision: 0 });
  const fetchCentral = useCallback(async () => {
    const id = ++request.current.revision;
    setState({ kind: "loading" });
    try {
      const outcome = await load();
      if (id === request.current.revision)
        setState(
          outcome.ok
            ? { kind: "ready", data: outcome }
            : { kind: "denied", category: outcome.category, message: outcome.error },
        );
    } catch {
      if (id === request.current.revision) setState({ kind: "network_error" });
    }
  }, [load]);

  useEffect(() => {
    setDemoAs(null);
    if (role.source === "pending") return setState({ kind: "checking" });
    if (role.source !== "session") return setState({ kind: "no_session" });
    const pending = request.current;
    void fetchCentral();
    window.addEventListener("focus", fetchCentral);
    return () => {
      pending.revision++;
      window.removeEventListener("focus", fetchCentral);
    };
  }, [role.source, role.roleId, fetchCentral]);

  if (
    state.kind === "ready" &&
    (role.source !== "session" ||
      !role.roleId ||
      perspectiveForRole(role.roleId) !== state.data.context.perspective)
  ) {
    return (
      <div role="alert" className="mx-auto max-w-xl space-y-3 p-5">
        <p>A Central precisa confirmar o perfil da sessão antes de mostrar o ciclo.</p>
        {role.source === "session" && (
          <button
            type="button"
            className="min-h-11 underline focus-visible:ring-2"
            onClick={() => void fetchCentral()}
          >
            Consultar novamente
          </button>
        )}
      </div>
    );
  }
  const real = state.kind === "ready" ? state.data : null;
  const demo = real && demoAs ? buildDemoReady(real, demoAs) : null;
  const shown: CentralViewState = demo ? { kind: "ready", data: demo } : state;

  return (
    <CentralView
      state={shown}
      onRetry={() => void fetchCentral()}
      banner={
        real?.demoVoices ? (
          <DemoSwitch data={real} value={demo ? demoAs : null} onChange={setDemoAs} />
        ) : null
      }
      nextStep={(data) => (
        <NextStepCard retry={fetchCentral} context={data.context} demo={Boolean(demo)} />
      )}
    />
  );
}

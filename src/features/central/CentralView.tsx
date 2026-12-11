// Central de Implementação · casca da página. Só exibe dados quando o SERVIDOR devolveu o
// contexto da sessão RH; todo outro estado mostra uma mensagem e nenhum dado.
import type { ReactNode } from "react";
import { IvoAccessNotice, IvoLoading } from "@/components/ivo/IvoAccessNotice";
import type { CentralOutcome } from "@/lib/central/central-context.server";
import { CENTRAL_DENIED_MESSAGE } from "@/lib/central/central-access";
import { buildStations } from "@/lib/central/central-stations";
import { CentralCycleMap } from "./CentralCycleMap";
import { CentralLibrary } from "./CentralLibrary";

export type CentralReady = Extract<CentralOutcome, { ok: true }>;

export type CentralViewState =
  | { kind: "checking" }
  | { kind: "no_session" }
  | { kind: "not_rh" }
  | { kind: "loading" }
  | { kind: "network_error" }
  | { kind: "denied"; category: string; message: string }
  | { kind: "ready"; data: CentralReady };

function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="note" className="max-w-xl space-y-1 rounded-xl border border-border bg-card p-5 text-sm">
      <p className="font-medium">{title}</p>
      <p className="text-muted-foreground">{children}</p>
    </div>
  );
}

export function CentralView({
  state,
  onRetry,
  nextStep,
}: {
  state: CentralViewState;
  onRetry?: () => void;
  /** Cartão "Próximo passo" (F4), montado a partir do contexto pronto. */
  nextStep?: (data: CentralReady) => ReactNode;
}) {
  const ready = state.kind === "ready" ? state.data : null;
  const stations = ready ? buildStations(ready.lenses, ready.context.environment, ready.context.activeStage) : [];

  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 space-y-6 px-4 py-8">
      <header className="space-y-2">
        <h1 className="font-serif text-2xl sm:text-3xl">Central de Implementação</h1>
        <p className="max-w-prose text-sm text-muted-foreground">
          O ciclo Q1 a Q5 em uma página: a etapa ativa, o seu próximo passo e os guias de cada etapa. Nenhuma resposta ou dado individual aparece aqui.
        </p>
      </header>

      <div aria-live="polite" className="space-y-3">
        {state.kind === "checking" || state.kind === "loading" ? <IvoLoading label="Verificando sua sessão e o momento do ciclo…" /> : null}
        {state.kind === "no_session" ? (
          <Notice title="Entre com a sua conta institucional">
            A Central abre com uma sessão do perfil RH da sua organização. Nenhum dado foi carregado.
          </Notice>
        ) : null}
        {state.kind === "not_rh" ? <Notice title="Acesso do perfil RH">{CENTRAL_DENIED_MESSAGE}</Notice> : null}
        {state.kind === "network_error" ? (
          <IvoAccessNotice category="backend" message="Falha de comunicação com o servidor. Nenhum dado foi exibido no lugar." redirectTo="/central" onRetry={onRetry} />
        ) : null}
        {state.kind === "denied" ? (
          state.category === "forbidden" ? (
            <Notice title="Acesso do perfil RH">{state.message}</Notice>
          ) : (
            <IvoAccessNotice category={state.category as never} message={state.message} redirectTo="/central" onRetry={onRetry} />
          )
        ) : null}
        {ready?.context.unavailable ? (
          <p role="note" className="rounded-md border border-border bg-muted/30 p-3 text-sm text-muted-foreground">
            Parte do estado do ciclo não pôde ser lida agora. O que aparece abaixo não confirma ausência de etapa ou tarefa.
          </p>
        ) : null}
      </div>

      {ready ? (
        <>
          {nextStep ? nextStep(ready) : null}
          <CentralCycleMap stations={stations} />
          <CentralLibrary perspectives={ready.perspectives} initialPerfil={ready.context.perspective} />
          <p className="text-xs text-muted-foreground">
            Selos: “Disponível” quando o fluxo foi verificado neste ambiente; “Em liberação” quando existe no plano ou no código e ainda não foi liberado aqui; “Exemplo educativo” quando é só conteúdo de estudo.
          </p>
        </>
      ) : null}
    </div>
  );
}

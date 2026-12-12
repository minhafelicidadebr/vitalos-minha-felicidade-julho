import { CentralGuidance } from "./CentralGuidance";
// Central de Implementação · casca da página. Só exibe dados quando o SERVIDOR devolveu o
// contexto da sessão; todo outro estado mostra uma mensagem e nenhum dado.
import type { ReactNode } from "react";
import { IvoAccessNotice, IvoLoading } from "@/components/ivo/IvoAccessNotice";
import type { CentralOutcome } from "@/lib/central/central-context.server";
import { buildStations } from "@/lib/central/central-stations";
import { CentralCycleMap } from "./CentralCycleMap";
import { CentralLibrary } from "./CentralLibrary";

export type CentralReady = Extract<CentralOutcome, { ok: true }>;

export type CentralViewState =
  | { kind: "checking" }
  | { kind: "no_session" }
  | { kind: "loading" }
  | { kind: "network_error" }
  | { kind: "denied"; category: string; message: string }
  | { kind: "ready"; data: CentralReady };

export function CentralView({
  state,
  onRetry,
  nextStep,
  banner,
}: {
  state: CentralViewState;
  onRetry?: () => void;
  /** Cartão "Próximo passo", montado a partir do contexto pronto. */
  nextStep?: (data: CentralReady) => ReactNode;
  /** Faixa acima do conteúdo pronto (ex.: alternador e selo da demonstração). */
  banner?: ReactNode;
}) {
  const ready = state.kind === "ready" ? state.data : null;
  const stations = ready
    ? buildStations(ready.lenses, ready.context.environment, ready.context.activeStage)
    : [];

  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 space-y-6 px-4 py-8">
      <header className="space-y-2">
        <h1 className="font-serif text-2xl sm:text-3xl">Central de Implementação</h1>
        <p className="max-w-prose text-sm text-muted-foreground">
          O ciclo Q1 a Q5 em uma página: a etapa ativa, o seu próximo passo e os guias de cada
          etapa. Nenhuma resposta ou dado individual aparece aqui.
        </p>
        {ready ? (
          <p className="text-sm">
            Você vê a Central como <span className="font-medium">{ready.context.roleLabel}</span>.
          </p>
        ) : null}
      </header>

      {ready && (
        <p role="note" className="rounded-lg border bg-muted/30 p-3 text-sm">
          {environmentLabel(ready.context.environment)} · Guias são materiais de estudo. A sessão e
          a etapa determinam quais operações estão disponíveis.
        </p>
      )}
      {banner}

      <div aria-live="polite" className="space-y-3">
        {state.kind === "checking" || state.kind === "loading" ? (
          <IvoLoading label="Verificando sua sessão e o momento do ciclo…" />
        ) : null}
        {state.kind === "no_session" ? (
          <div
            role="note"
            className="max-w-xl space-y-1 rounded-xl border border-border bg-card p-5 text-sm"
          >
            <p className="font-medium">Entre com a sua conta institucional</p>
            <p className="text-muted-foreground">
              A Central abre com a sessão da sua organização e mostra a trilha do seu perfil. Nenhum
              dado foi carregado.
            </p>
          </div>
        ) : null}
        {state.kind === "network_error" ? (
          <IvoAccessNotice
            category="backend"
            message="Falha de comunicação com o servidor. Nenhum dado foi exibido no lugar."
            redirectTo="/central"
            onRetry={onRetry}
          />
        ) : null}
        {state.kind === "denied" ? (
          <IvoAccessNotice
            category={state.category as never}
            message={state.message}
            redirectTo="/central"
            onRetry={onRetry}
          />
        ) : null}
        {ready?.context.unavailable ? (
          <p
            role="note"
            className="rounded-md border border-border bg-muted/30 p-3 text-sm text-muted-foreground"
          >
            Parte do estado do ciclo não pôde ser lida agora. O que aparece abaixo não confirma
            ausência de etapa ou tarefa.
          </p>
        ) : null}
      </div>

      {ready ? (
        <>
          {nextStep ? nextStep(ready) : null}
          <CentralGuidance data={ready} />
          <CentralCycleMap stations={stations} perfil={ready.context.perspective} />
          <CentralLibrary
            activeStage={
              !ready.context.unavailable &&
              ready.context.environment !== "demonstracao" &&
              ready.context.activeStage &&
              ready.context.availableLenses.includes(ready.context.activeStage)
                ? ready.context.activeStage
                : null
            }
            key={JSON.stringify([
              ready.context.perspective,
              ready.context.activeStage,
              ready.context.environment,
              ready.context.unavailable,
            ])}
            perspectives={ready.perspectives}
            perfil={ready.context.perspective}
          />
          <p className="text-xs text-muted-foreground">
            Selos: “Disponível” quando o fluxo foi verificado neste ambiente; “Em liberação” quando
            existe no plano ou no código e ainda não foi liberado aqui; “Exemplo educativo” quando é
            só conteúdo de estudo.
          </p>
        </>
      ) : null}
    </div>
  );
}

function environmentLabel(env: string) {
  switch (env) {
    case "local":
      return "Ambiente local";
    case "demonstracao":
      return "Demonstração";
    case "hml":
    case "hml_staging":
    case "homologacao":
      return "Homologação";
    case "producao":
      return "Produção";
    default:
      return "Ambiente não confirmado";
  }
}

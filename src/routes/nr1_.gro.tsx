import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { AppShell } from "@/app/shell/AppShell";
import { currentIvoAccessToken } from "@/components/ivo/ivo-session";
import { GroWorkspace, type GroActions, type GroStatus } from "@/components/nr1/gro/GroWorkspace";
import { GRO_COPY } from "@/domain/nr1/gro-copy";
import { cycleOfInstant, formatCycleKey } from "@/domain/ivo/cycle-key";
import type { GroWorkspaceView } from "@/lib/nr1/gro-workspace.server";
import {
  createGroLinkFn,
  emitGroDocumentFn,
  loadGroWorkspaceFn,
  revokeGroLinkFn,
  saveGroFormFn,
  signGroDocumentFn,
} from "@/lib/api/gro-records.functions";

// GRO · registros do RH e do SST designado: ficha de abertura (G1), versões dos documentos
// (G2/G5/critérios), assinaturas e links de leitura. O servidor resolve papel e organização.
export const Route = createFileRoute("/nr1_/gro")({
  validateSearch: z.object({ ciclo: z.string().regex(/^(20[0-9]{2}|2100)-T[1-4]$/).optional() }),
  head: () => ({ meta: [{ title: "GRO · registros · VitalOS" }] }),
  component: GroPage,
});

const SEM_SESSAO = { ok: false as const, error: "Entre com a sua conta para continuar." };

export function GroPage() {
  // strict:false: a mesma tela também abre dentro do Painel do Ciclo GRO (/nr1/painel/$modulo).
  const search = useSearch({ strict: false }) as { ciclo?: string };
  const [status, setStatus] = useState<GroStatus>("loading");
  const [view, setView] = useState<GroWorkspaceView | null>(null);
  const [message, setMessage] = useState<string | undefined>();
  const [attempt, setAttempt] = useState(0);
  const [linkBase, setLinkBase] = useState("");
  useEffect(() => setLinkBase(window.location.origin), []);
  // Sem `ciclo` na URL vale o ciclo corrente: é nele que o SST está designado.
  const cycle = search.ciclo ?? formatCycleKey(cycleOfInstant(new Date().toISOString()));

  useEffect(() => {
    let active = true;
    if (view === null) setStatus("loading");
    void (async () => {
      try {
        const accessToken = await currentIvoAccessToken();
        const out = await loadGroWorkspaceFn({ data: { accessToken, cycle } });
        if (!active) return;
        if (out.ok) {
          setView(out.view);
          setStatus("ready");
          return;
        }
        setView(null);
        setMessage(out.error);
        setStatus(
          out.category === "unauthenticated" || out.category === "forbidden" || out.category === "not_designated" || out.category === "module_disabled"
            ? "denied"
            : "error",
        );
      } catch {
        if (!active) return;
        setMessage(undefined);
        setStatus("error");
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cycle, attempt]);

  const reload = () => setAttempt((n) => n + 1);
  const withToken = async <T,>(run: (accessToken: string) => Promise<T>) => {
    const accessToken = await currentIvoAccessToken();
    return accessToken ? run(accessToken) : SEM_SESSAO;
  };
  const actions: GroActions = {
    saveForm: (ficha) => withToken((t) => saveGroFormFn({ data: { accessToken: t, cycle, ficha: ficha as unknown as Record<string, unknown> } })),
    emit: (kind, canalResposta) => withToken((t) => emitGroDocumentFn({ data: { accessToken: t, cycle, kind, canalResposta } })),
    sign: (versionId, signerName) => withToken((t) => signGroDocumentFn({ data: { accessToken: t, cycle, versionId, signerName } })),
    createLink: (audience, validDays) => withToken((t) => createGroLinkFn({ data: { accessToken: t, cycle, audience, validDays } })),
    revoke: (linkId) => withToken((t) => revokeGroLinkFn({ data: { accessToken: t, cycle, linkId } })),
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl min-w-0 space-y-5 px-4 py-6 sm:py-10">
        <Link to={view?.audience === "sst_designado" ? "/sst" : "/painel"} className="inline-flex min-h-11 items-center rounded-md text-sm text-primary underline">
          {view?.audience === "sst_designado" ? "Voltar ao SST" : "Voltar à Central"}
        </Link>
        <header className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Domínio B · GRO</p>
          <h1 className="font-serif text-3xl">{GRO_COPY.title}</h1>
          <p className="max-w-3xl text-muted-foreground">{GRO_COPY.intro}</p>
        </header>
        <GroWorkspace status={status} view={view} message={message} actions={actions} onChanged={reload} onRetry={reload} linkBase={linkBase} />
        {status === "denied" && (
          <Link to="/entrar" className="inline-flex min-h-11 items-center text-sm text-primary underline">
            Entrar com outra conta
          </Link>
        )}
      </div>
    </AppShell>
  );
}

import { ProtectedPendingCard, type PendingSubmit } from "./ProtectedPendingCard";
import { Q1_CRITERIA_V1 } from "@/engine/nr1/q1-criteria";
import { PROBABILITY_LABEL, type ProbabilityBand } from "@/engine/nr1/pgr-engine";
import {
  FACTOR_STATE_LABEL,
  INVENTORY_LAYER_LABEL,
  MTE_FACTORS_DRAFT,
} from "@/domain/nr1/mte-factors.draft";
import type { Onda1RoleView } from "@/domain/nr1/q1-onda1-audience";
import { ONDA1_COPY, coverageCellText, sentinelDisclosureText } from "@/domain/nr1/q1-onda1-copy";
import { Q1FormativeFeedback } from "./Q1FormativeFeedback";
import { HazardsManagementPanel, HazardsSstPanel, HrCyclePanel, type HazardSubmit } from "./Q1Onda2Panels";
import { feedbackRoleFor } from "@/domain/nr1/q1-onda1-audience";

export type Onda1Status = "loading" | "error" | "denied" | "ready";

/**
 * Rascunho NR-1 · Onda 1 pela visão do papel. Tudo chega calculado do servidor: a tela só mostra
 * as seções que o papel recebeu (o que não chega não existe aqui) e nunca recebe contagens.
 */
export function Q1Onda1Workspace({
  status,
  view,
  message,
  onRetry,
  onHazard,
  onPending,
}: {
  status: Onda1Status;
  view: Onda1RoleView | null;
  message?: string;
  onRetry?: () => void;
  onHazard?: HazardSubmit;
  onPending?: PendingSubmit;
}) {
  if (status === "loading") return <p role="status">{ONDA1_COPY.loading}</p>;
  if (status === "denied") return <p role="alert">{message ?? ONDA1_COPY.denied}</p>;
  if (status === "error" || !view)
    return (
      <div role="alert" className="space-y-2">
        <p>{message ?? ONDA1_COPY.error}</p>
        {onRetry && (
          <button type="button" className="min-h-11 underline" onClick={onRetry}>
            {ONDA1_COPY.retry}
          </button>
        )}
      </div>
    );
  if (view.inventory && view.inventory.groups.length === 0)
    return <p>{ONDA1_COPY.empty}</p>;
  return <Ready view={view} onHazard={onHazard} onPending={onPending} />;
}

function Ready({ view, onHazard, onPending }: { view: Onda1RoleView; onHazard?: HazardSubmit; onPending?: PendingSubmit }) {
  const label = (g: string) => view.groupLabel?.[g] ?? g;
  const inv = view.inventory;
  const factorLabel = new Map(MTE_FACTORS_DRAFT.map((f) => [f.id, f.label]));

  return (
    <div className="min-w-0 space-y-6" data-audience={view.audience}>
      {view.hrCycle && <HrCyclePanel cycle={view.hrCycle} />}
      {view.feedback && feedbackRoleFor(view.audience) && (
        <Q1FormativeFeedback projection={view.feedback} lockedRole={feedbackRoleFor(view.audience)!} />
      )}

      {view.coverage && (
        <section aria-labelledby="cob-t" className="min-w-0 space-y-2">
          <h2 id="cob-t" className="font-serif text-xl">{ONDA1_COPY.coverageTitle}</h2>
          <p className="text-sm text-muted-foreground">{ONDA1_COPY.coverageNote(view.coverage.referencePct)}</p>
          <p className="text-sm" data-anonymity-notice>{ONDA1_COPY.anonymityNotice}</p>
          <ul className="space-y-1 text-sm">
            {/* Rodada N: uma linha por grupo do cadastro, sempre na mesma ordem; sem leitura = mesma frase. */}
            {Object.keys(view.groupLabel ?? {}).map((g) => {
              const r = view.coverage!.recortes.find((x) => x.key === g);
              return (
                <li key={g} className="rounded-md border border-border p-2" data-recorte>
                  <span className="font-semibold">{label(g)}: </span>
                  {coverageCellText(r ? r.cell : { state: "indisponivel" })}
                </li>
              );
            })}
            <li className="rounded-md border border-border p-2">
              <span className="font-semibold">Todos os grupos: </span>
              {coverageCellText(view.coverage.total, "geral")}
            </li>
          </ul>
        </section>
      )}

      {view.hazardsManagement && (
        <HazardsManagementPanel
          hazards={view.hazardsManagement}
          label={label}
          groupIds={Object.keys(view.groupLabel ?? {})}
          onSubmit={onHazard}
        />
      )}

      {view.hazardsSst && (
        <HazardsSstPanel hazards={view.hazardsSst} label={label} groupIds={view.declaredGroups ?? []} onSubmit={onHazard} />
      )}

      {inv && (
        <section aria-labelledby="inv-t" className="min-w-0 space-y-3">
          <h2 id="inv-t" className="font-serif text-xl">{ONDA1_COPY.inventoryTitle}</h2>
          <p className="text-sm text-muted-foreground">{ONDA1_COPY.inventoryNote}</p>
          {view.groupPublication === "retido" && (
            <p className="rounded-md border border-border p-2 text-sm" data-group-publication="retido">
              {ONDA1_COPY.groupReadingRetained}
            </p>
          )}
          {inv.groups.map((g, i) => (
            <details key={g.groupId} className="rounded-lg border border-border p-3" open={i === 0}>
              <summary className="min-h-11 cursor-pointer py-2 font-semibold">Grupo exposto: {label(g.groupId)}</summary>
              <ul className="mt-2 space-y-2">
                {inv.draft.lines
                  .filter((l) => l.groupId === g.groupId)
                  .map((l) => (
                    <li key={l.dimensionId} className="rounded-md border border-border/70 p-2 text-sm">
                      <p className="font-medium">{inv.dimensionLabel[l.dimensionId] ?? l.dimensionId}</p>
                      <p>Origem: {INVENTORY_LAYER_LABEL[l.layer]}</p>
                      <dl className="mt-1 grid gap-1 sm:grid-cols-3">
                        <div>
                          <dt className="text-xs text-muted-foreground">Perigo e agravos</dt>
                          <dd>{l.elements.perigo.status === "validado_sst" ? l.elements.perigo.description : ONDA1_COPY.perigoPending}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-muted-foreground">Fontes ou circunstâncias</dt>
                          <dd>
                            {l.elements.fontes.status === "evidencia_observada"
                              ? `${ONDA1_COPY.fontesEvidence}: ${l.evidence.map((e) => e.gap).filter(Boolean).join("; ")}`
                              : l.elements.fontes.status === "hipotese"
                                ? `${ONDA1_COPY.fontesHypothesis}: ${l.elements.fontes.driverIds.slice(0, 2).map((d) => inv.driverLabel[d] ?? d).join(", ")}`
                                : ONDA1_COPY.fontesNone}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-muted-foreground">Probabilidade pela carga ({inv.draft.criteriaId})</dt>
                          <dd>{l.signal.state === "medido" ? PROBABILITY_LABEL[l.signal.probability as ProbabilityBand] : "—"}</dd>
                        </div>
                      </dl>
                    </li>
                  ))}
              </ul>
            </details>
          ))}
        </section>
      )}

      {inv && view.sections.includes("fatores") && (
        <section aria-labelledby="fat-t" className="min-w-0 space-y-2">
          <h2 id="fat-t" className="font-serif text-xl">{ONDA1_COPY.factorsTitle}</h2>
          <p className="rounded-md border border-accent/50 bg-accent/10 p-2 text-sm">{ONDA1_COPY.factorsSource}</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <caption className="sr-only">Estado de cada fator por grupo exposto</caption>
              <thead>
                <tr>
                  <th scope="col" className="p-2">Fator</th>
                  {inv.groups.map((g) => (
                    <th key={g.groupId} scope="col" className="p-2">{label(g.groupId)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MTE_FACTORS_DRAFT.map((f) => (
                  <tr key={f.id} className="border-t border-border">
                    <th scope="row" className="p-2 font-normal">
                      {f.label}
                      <span className="block text-xs text-muted-foreground">Possível consequência (guia MTE): {f.officialConsequence}</span>
                    </th>
                    {inv.groups.map((g) => {
                      const c = inv.draft.factors.find((x) => x.factorId === f.id && x.groupId === g.groupId)!;
                      return (
                        <td key={g.groupId} className="p-2">
                          {FACTOR_STATE_LABEL[c.state]}
                          {c.state === "nao_identificado" && !c.reviewedBySst ? " (sem revisão do SST)" : ""}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3 className="text-sm font-semibold">{ONDA1_COPY.listeningTitle}</h3>
          <ul className="list-disc pl-5 text-sm">
            {inv.draft.listeningTasks.map((t) => (
              <li key={`${t.factorId}-${t.groupId}`}>
                Escuta: {factorLabel.get(t.factorId)} · {label(t.groupId)}
              </li>
            ))}
          </ul>
        </section>
      )}

      {view.sentinel && (
        <section aria-labelledby="sen-t" className="space-y-2">
          <h2 id="sen-t" className="font-serif text-xl">{ONDA1_COPY.sentinelTitle}</h2>
          <p className="text-sm">{ONDA1_COPY.sentinelSynthetic}</p>
          <p className="text-sm" data-anonymity-notice>{ONDA1_COPY.anonymityNotice}</p>
          {view.sentinel.result.state === "computed" ? (
            <ul className="space-y-1 text-sm">
              {view.sentinel.result.partitions.flatMap((p) =>
                p.recortes.map((r) => (
                  <li key={`${p.partitionId}-${r.key}`} className="rounded-md border border-border p-2">
                    <span className="font-semibold">{label(r.key)}: </span>
                    {sentinelDisclosureText(r.disclosure)}
                  </li>
                )),
              )}
              <li className="rounded-md border border-border p-2">
                <span className="font-semibold">Todos os grupos: </span>
                {sentinelDisclosureText(view.sentinel.result.total)}
              </li>
            </ul>
          ) : (
            <p className="text-sm">{ONDA1_COPY.sentinelNotPublished}</p>
          )}
          <p className="text-sm text-muted-foreground">{ONDA1_COPY.sentinelRealOff}</p>
          {view.protectedPending && <ProtectedPendingCard pending={view.protectedPending} onSubmit={onPending} />}
        </section>
      )}

      {view.sections.includes("criterios") && (
        <section aria-labelledby="cri-t" className="space-y-1">
          <h2 id="cri-t" className="font-serif text-xl">{ONDA1_COPY.criteriaTitle}</h2>
          <p className="text-sm text-muted-foreground">{ONDA1_COPY.criteriaNote(Q1_CRITERIA_V1.id)}</p>
        </section>
      )}
    </div>
  );
}

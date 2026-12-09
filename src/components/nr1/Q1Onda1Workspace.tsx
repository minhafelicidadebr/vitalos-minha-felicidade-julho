import { useMemo } from "react";
import { computeCoverage, type CoverageRecorteInput } from "@/engine/nr1/coverage-engine";
import { buildInventoryDraft, type InventoryInput } from "@/engine/nr1/inventory-draft-engine";
import { Q1_CRITERIA_V1 } from "@/engine/nr1/q1-criteria";
import { PROBABILITY_LABEL, type ProbabilityBand } from "@/engine/nr1/pgr-engine";
import {
  FACTOR_STATE_LABEL,
  INVENTORY_LAYER_LABEL,
  MTE_FACTORS_DRAFT,
} from "@/domain/nr1/mte-factors.draft";
import { ONDA1_COPY, coverageCellText } from "@/domain/nr1/q1-onda1-copy";
import type { GroRole, Q1Projection } from "@/domain/survey/q1-formative-feedback";
import { Q1FormativeFeedback } from "./Q1FormativeFeedback";

export type Onda1Status = "loading" | "error" | "ready";

export interface Onda1Data {
  inventory: InventoryInput;
  coverage: CoverageRecorteInput[];
  groupLabel: Record<string, string>;
  feedback: Q1Projection;
}

export function Q1Onda1Workspace({
  status,
  data,
  onRetry,
  role = "trabalhador",
}: {
  status: Onda1Status;
  data: Onda1Data | null;
  onRetry?: () => void;
  role?: GroRole;
}) {
  if (status === "loading") return <p role="status">{ONDA1_COPY.loading}</p>;
  if (status === "error" || !data)
    return (
      <div role="alert" className="space-y-2">
        <p>{ONDA1_COPY.error}</p>
        {onRetry && (
          <button type="button" className="min-h-11 underline" onClick={onRetry}>
            {ONDA1_COPY.retry}
          </button>
        )}
      </div>
    );
  if (data.inventory.groups.length === 0) return <p>{ONDA1_COPY.empty}</p>;
  return <Ready data={data} role={role} />;
}

function Ready({ data, role }: { data: Onda1Data; role: GroRole }) {
  const draft = useMemo(() => buildInventoryDraft(data.inventory), [data]);
  const coverage = useMemo(() => computeCoverage(data.coverage), [data]);
  const dimLabel = new Map(data.inventory.registry.dimensions.map((d) => [d.id, d.label]));
  const driverLabel = new Map(data.inventory.registry.drivers.map((d) => [d.id, d.label]));
  const factorLabel = new Map(MTE_FACTORS_DRAFT.map((f) => [f.id, f.label]));
  const groups = data.inventory.groups;
  const label = (g: string) => data.groupLabel[g] ?? g;

  return (
    <div className="min-w-0 space-y-6">
      <section aria-labelledby="cob-t" className="min-w-0 space-y-2">
        <h2 id="cob-t" className="font-serif text-xl">{ONDA1_COPY.coverageTitle}</h2>
        <p className="text-sm text-muted-foreground">{ONDA1_COPY.coverageNote(coverage.referencePct)}</p>
        <ul className="space-y-1 text-sm">
          {coverage.recortes.map((r) => (
            <li key={r.key} className="rounded-md border border-border p-2">
              <span className="font-semibold">{label(r.key)}: </span>
              {coverageCellText(r.cell)}
            </li>
          ))}
          <li className="rounded-md border border-border p-2">
            <span className="font-semibold">Todos os grupos: </span>
            {coverageCellText(coverage.total)}
          </li>
        </ul>
      </section>

      <section aria-labelledby="inv-t" className="min-w-0 space-y-3">
        <h2 id="inv-t" className="font-serif text-xl">{ONDA1_COPY.inventoryTitle}</h2>
        <p className="text-sm text-muted-foreground">{ONDA1_COPY.inventoryNote}</p>
        {groups.map((g) => (
          <details key={g.groupId} className="rounded-lg border border-border p-3" open={g.groupId === groups[0]!.groupId}>
            <summary className="min-h-11 cursor-pointer py-2 font-semibold">Grupo exposto: {label(g.groupId)}</summary>
            {!g.visible && <p className="text-sm">{ONDA1_COPY.protectedGroup}</p>}
            <ul className="mt-2 space-y-2">
              {draft.lines
                .filter((l) => l.groupId === g.groupId)
                .map((l) => (
                  <li key={l.dimensionId} className="rounded-md border border-border/70 p-2 text-sm">
                    <p className="font-medium">{dimLabel.get(l.dimensionId) ?? l.dimensionId}</p>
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
                              ? `${ONDA1_COPY.fontesHypothesis}: ${l.elements.fontes.driverIds.slice(0, 2).map((d) => driverLabel.get(d) ?? d).join(", ")}`
                              : ONDA1_COPY.fontesNone}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">Probabilidade pela carga ({Q1_CRITERIA_V1.id})</dt>
                        <dd>{l.signal.state === "medido" ? PROBABILITY_LABEL[l.signal.probability as ProbabilityBand] : "—"}</dd>
                      </div>
                    </dl>
                  </li>
                ))}
            </ul>
          </details>
        ))}
      </section>

      <section aria-labelledby="fat-t" className="min-w-0 space-y-2">
        <h2 id="fat-t" className="font-serif text-xl">{ONDA1_COPY.factorsTitle}</h2>
        <p className="rounded-md border border-accent/50 bg-accent/10 p-2 text-sm">{ONDA1_COPY.factorsSourcePending}</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <caption className="sr-only">Estado de cada fator por grupo exposto</caption>
            <thead>
              <tr>
                <th scope="col" className="p-2">Fator</th>
                {groups.map((g) => (
                  <th key={g.groupId} scope="col" className="p-2">{label(g.groupId)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MTE_FACTORS_DRAFT.map((f) => (
                <tr key={f.id} className="border-t border-border">
                  <th scope="row" className="p-2 font-normal">{f.label}</th>
                  {groups.map((g) => {
                    const c = draft.factors.find((x) => x.factorId === f.id && x.groupId === g.groupId)!;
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
          {draft.listeningTasks.map((t) => (
            <li key={`${t.factorId}-${t.groupId}`}>
              Escuta: {factorLabel.get(t.factorId)} · {label(t.groupId)}
            </li>
          ))}
        </ul>
      </section>

      <Q1FormativeFeedback projection={data.feedback} defaultRole={role} />

      <section aria-labelledby="sen-t" className="space-y-1">
        <h2 id="sen-t" className="font-serif text-xl">{ONDA1_COPY.sentinelTitle}</h2>
        <p className="text-sm">{ONDA1_COPY.sentinelOff}</p>
      </section>

      <section aria-labelledby="cri-t" className="space-y-1">
        <h2 id="cri-t" className="font-serif text-xl">{ONDA1_COPY.criteriaTitle}</h2>
        <p className="text-sm text-muted-foreground">{ONDA1_COPY.criteriaNote(Q1_CRITERIA_V1.id)}</p>
      </section>
    </div>
  );
}

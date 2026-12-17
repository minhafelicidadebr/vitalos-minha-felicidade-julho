import { useState, type FormEvent } from "react";
import type { HazardManagementView, HazardOrigin, HazardSstView } from "@/engine/nr1/hazard-register-engine";
import type { Onda1RoleView } from "@/domain/nr1/q1-onda1-audience";
import { ONDA1_COPY } from "@/domain/nr1/q1-onda1-copy";
import {
  HAZARD_ACTOR_LABEL,
  HAZARD_ORIGIN_LABEL,
  HAZARD_REFUSAL_TEXT,
  HAZARD_STATE_LABEL,
  MILESTONE_STATUS_LABEL,
  ONDA2_COPY,
  STAGE_LABEL,
  pendingText,
} from "@/domain/nr1/q1-onda1-copy";

/** Comando enviado ao servidor; o servidor decide papel, organização, autor e id. */
export type HazardUiCommand =
  | { kind: "propose"; label: string; description: string; possibleConsequence: string; groupIds: string[]; origin: HazardOrigin; evidenceRef: string | null }
  | { kind: "start_review"; hazardId: string }
  | { kind: "decide"; hazardId: string; decision: "validado" | "recusado"; rationale: string }
  | { kind: "archive"; hazardId: string; rationale: string };

export type HazardSubmit = (c: HazardUiCommand) => Promise<{ ok: true } | { ok: false; reason: string }>;

export function HrCyclePanel({ cycle }: { cycle: NonNullable<Onda1RoleView["hrCycle"]> }) {
  return (
    <section aria-labelledby="cic-t" className="min-w-0 space-y-3">
      <h2 id="cic-t" className="font-serif text-xl">{ONDA2_COPY.cycleTitle}</h2>
      <p className="text-sm text-muted-foreground">{ONDA2_COPY.cycleReference(cycle.cycleKey, cycle.referenceDate)}</p>
      <p className="rounded-md border border-primary/40 bg-primary/5 p-2">
        <span className="font-semibold">{ONDA2_COPY.currentStage}: </span>
        {STAGE_LABEL[cycle.currentStage]}
      </p>
      <h3 className="text-sm font-semibold">{ONDA2_COPY.pendingTitle}</h3>
      {cycle.pending.length === 0 ? (
        <p className="text-sm">{ONDA2_COPY.noPending}</p>
      ) : (
        <ul className="space-y-1 text-sm" aria-label={ONDA2_COPY.pendingTitle}>
          {cycle.pending.map((p) => (
            <li key={`${p.id}-${p.stage}`} data-level={p.level} className="rounded-md border border-border p-2">
              <span className="font-semibold">{p.level === "bloqueia" ? "Bloqueia: " : p.level === "atencao" ? "Atenção: " : "Info: "}</span>
              {pendingText(p)}
            </li>
          ))}
        </ul>
      )}
      <h3 className="text-sm font-semibold">{ONDA2_COPY.deadlinesTitle}</h3>
      <ol className="space-y-1 text-sm">
        {cycle.milestones.map((m) => (
          <li key={m.stage} className="flex flex-wrap justify-between gap-x-3 rounded-md border border-border p-2">
            <span>{STAGE_LABEL[m.stage]}</span>
            <span>
              {m.dueOn} · {MILESTONE_STATUS_LABEL[m.status]}
            </span>
          </li>
        ))}
      </ol>
      <p className="text-xs text-muted-foreground">{ONDA2_COPY.hrNever}</p>
    </section>
  );
}

export function HazardsManagementPanel({
  hazards,
  label,
  groupIds,
  onSubmit,
}: {
  hazards: HazardManagementView[];
  label: (g: string) => string;
  groupIds: string[];
  onSubmit?: HazardSubmit;
}) {
  return (
    <section aria-labelledby="per-t" className="min-w-0 space-y-2">
      <h2 id="per-t" className="font-serif text-xl">{ONDA2_COPY.hazardsTitle}</h2>
      <p className="text-sm text-muted-foreground">{ONDA2_COPY.hazardsNote}</p>
      <p className="text-sm" data-anonymity-notice>{ONDA1_COPY.anonymityNotice}</p>
      {hazards.length === 0 ? (
        <p className="text-sm">{ONDA2_COPY.hazardsEmpty}</p>
      ) : (
        <ul className="space-y-1 text-sm">
          {hazards.map((h) => (
            <li key={h.hazardId} className="rounded-md border border-border p-2">
              <p className="font-semibold">{h.label}</p>
              <p>
                {HAZARD_STATE_LABEL[h.state]} · versão {h.version}
              </p>
              {h.groups.length > 0 && <p className="text-muted-foreground">Grupos: {h.groups.map(label).join(", ")}</p>}
            </li>
          ))}
        </ul>
      )}
      {onSubmit && <ProposeForm groupIds={groupIds} label={label} origins={["observacao_trabalho", "documento", "relato_canal"]} onSubmit={onSubmit} />}
    </section>
  );
}

export function HazardsSstPanel({
  hazards,
  label,
  groupIds,
  onSubmit,
}: {
  hazards: HazardSstView[];
  label: (g: string) => string;
  groupIds: string[];
  onSubmit?: HazardSubmit;
}) {
  return (
    <section aria-labelledby="pss-t" className="min-w-0 space-y-2">
      <h2 id="pss-t" className="font-serif text-xl">{ONDA2_COPY.sstQueueTitle}</h2>
      <p className="text-sm text-muted-foreground">{ONDA2_COPY.hazardsNote}</p>
      {hazards.length === 0 ? (
        <p className="text-sm">{ONDA2_COPY.hazardsEmpty}</p>
      ) : (
        <ul className="space-y-2 text-sm">
          {hazards.map((h) => (
            <li key={h.hazardId} className="space-y-1 rounded-md border border-border p-2" data-state={h.state}>
              <p className="font-semibold">{h.content.label}</p>
              <p>
                {HAZARD_STATE_LABEL[h.state]} · versão {h.version} · origem: {HAZARD_ORIGIN_LABEL[h.content.origin]} · proposto por:{" "}
                {HAZARD_ACTOR_LABEL[h.proposedBy]}
              </p>
              <p>{h.content.description}</p>
              <p className="text-muted-foreground">
                Grupos: {h.content.groupIds.map(label).join(", ")} · Evidência: {h.content.evidenceRef ?? "não registrada"}
              </p>
              <details>
                <summary className="min-h-11 cursor-pointer py-2">Histórico ({h.history.length})</summary>
                <ol className="list-decimal pl-5">
                  {h.history.map((t) => (
                    <li key={t.sequence}>
                      {HAZARD_STATE_LABEL[t.to]} · {HAZARD_ACTOR_LABEL[t.byRole]}
                      {t.rationale ? ` · ${t.rationale}` : ""}
                    </li>
                  ))}
                </ol>
              </details>
              {onSubmit && <ReviewActions hazard={h} onSubmit={onSubmit} />}
            </li>
          ))}
        </ul>
      )}
      {onSubmit && (
        <ProposeForm
          groupIds={groupIds}
          label={label}
          origins={["observacao_trabalho", "escuta_coletiva", "documento", "relato_canal"]}
          onSubmit={onSubmit}
        />
      )}
    </section>
  );
}

function useSubmit(onSubmit: HazardSubmit) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function run(c: HazardUiCommand) {
    setBusy(true);
    setMsg(null);
    try {
      const r = await onSubmit(c);
      setMsg(r.ok ? { ok: true, text: ONDA2_COPY.sent } : { ok: false, text: HAZARD_REFUSAL_TEXT[r.reason] ?? HAZARD_REFUSAL_TEXT.backend! });
    } catch {
      setMsg({ ok: false, text: HAZARD_REFUSAL_TEXT.backend! });
    } finally {
      setBusy(false);
    }
  }
  const feedback = msg && (
    <p role={msg.ok ? "status" : "alert"} className="text-sm">
      {msg.text}
    </p>
  );
  return { run, busy, feedback };
}

function ReviewActions({ hazard, onSubmit }: { hazard: HazardSstView; onSubmit: HazardSubmit }) {
  const [rationale, setRationale] = useState("");
  const { run, busy, feedback } = useSubmit(onSubmit);
  const id = `rat-${hazard.hazardId}`;
  if (hazard.state === "proposto")
    return (
      <div className="space-y-1">
        <button type="button" disabled={busy} className="min-h-11 rounded-md border border-border px-3" onClick={() => run({ kind: "start_review", hazardId: hazard.hazardId })}>
          {ONDA2_COPY.startReview}
        </button>
        {feedback}
      </div>
    );
  if (hazard.state !== "em_revisao" && hazard.state !== "validado") return null;
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-xs">
        {ONDA2_COPY.rationale}
      </label>
      <textarea id={id} value={rationale} onChange={(e) => setRationale(e.target.value)} className="w-full rounded-md border border-border p-2" rows={2} />
      <div className="flex flex-wrap gap-2">
        {hazard.state === "em_revisao" ? (
          <>
            <button type="button" disabled={busy} className="min-h-11 rounded-md border border-border px-3" onClick={() => run({ kind: "decide", hazardId: hazard.hazardId, decision: "validado", rationale })}>
              {ONDA2_COPY.validate}
            </button>
            <button type="button" disabled={busy} className="min-h-11 rounded-md border border-border px-3" onClick={() => run({ kind: "decide", hazardId: hazard.hazardId, decision: "recusado", rationale })}>
              {ONDA2_COPY.reject}
            </button>
          </>
        ) : (
          <button type="button" disabled={busy} className="min-h-11 rounded-md border border-border px-3" onClick={() => run({ kind: "archive", hazardId: hazard.hazardId, rationale })}>
            {ONDA2_COPY.archive}
          </button>
        )}
      </div>
      {feedback}
    </div>
  );
}

function ProposeForm({
  groupIds,
  label,
  origins,
  onSubmit,
}: {
  groupIds: string[];
  label: (g: string) => string;
  origins: HazardOrigin[];
  onSubmit: HazardSubmit;
}) {
  const [f, setF] = useState({ label: "", description: "", possibleConsequence: "", evidenceRef: "", origin: origins[0]!, groups: [] as string[] });
  const { run, busy, feedback } = useSubmit(onSubmit);
  function submit(e: FormEvent) {
    e.preventDefault();
    void run({
      kind: "propose",
      label: f.label,
      description: f.description,
      possibleConsequence: f.possibleConsequence,
      groupIds: f.groups,
      origin: f.origin,
      evidenceRef: f.evidenceRef.trim() ? f.evidenceRef.trim() : null,
    });
  }
  return (
    <details className="rounded-lg border border-border p-3">
      <summary className="min-h-11 cursor-pointer py-2 font-semibold">{ONDA2_COPY.proposeTitle}</summary>
      <form onSubmit={submit} className="space-y-2 text-sm" aria-label={ONDA2_COPY.proposeTitle}>
        <p className="text-muted-foreground">{ONDA2_COPY.proposeHint}</p>
        <label className="block">
          Nome do perigo
          <input required minLength={3} maxLength={120} value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} className="mt-1 w-full min-h-11 rounded-md border border-border px-2" />
        </label>
        <label className="block">
          Descrição da condição de trabalho
          <textarea required minLength={10} maxLength={1500} rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} className="mt-1 w-full rounded-md border border-border p-2" />
        </label>
        <label className="block">
          Possível consequência (opcional)
          <input maxLength={200} value={f.possibleConsequence} onChange={(e) => setF({ ...f, possibleConsequence: e.target.value })} className="mt-1 w-full min-h-11 rounded-md border border-border px-2" />
        </label>
        <label className="block">
          Origem
          <select value={f.origin} onChange={(e) => setF({ ...f, origin: e.target.value as HazardOrigin })} className="mt-1 w-full min-h-11 rounded-md border border-border px-2">
            {origins.map((o) => (
              <option key={o} value={o}>
                {HAZARD_ORIGIN_LABEL[o]}
              </option>
            ))}
          </select>
        </label>
        <fieldset>
          <legend>Grupos expostos</legend>
          {groupIds.map((g) => (
            <label key={g} className="flex min-h-11 items-center gap-2">
              <input
                type="checkbox"
                checked={f.groups.includes(g)}
                onChange={(e) => setF({ ...f, groups: e.target.checked ? [...f.groups, g] : f.groups.filter((x) => x !== g) })}
              />
              {label(g)}
            </label>
          ))}
        </fieldset>
        <label className="block">
          {ONDA2_COPY.evidence} (opcional)
          <input maxLength={300} value={f.evidenceRef} onChange={(e) => setF({ ...f, evidenceRef: e.target.value })} className="mt-1 w-full min-h-11 rounded-md border border-border px-2" />
        </label>
        <button type="submit" disabled={busy} className="min-h-11 rounded-md bg-primary px-4 text-primary-foreground">
          {ONDA2_COPY.submit}
        </button>
        {feedback}
      </form>
    </details>
  );
}

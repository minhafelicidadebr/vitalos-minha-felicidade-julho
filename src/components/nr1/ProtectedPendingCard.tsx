// Pendência protegida do SST designado (rodada N, só ensaio sintético). Mostra só o estado e o
// destino escolhido; nenhum grupo, contagem ou sinal de relato.
import { useState } from "react";
import type { ProtectedPending } from "@/engine/nr1/protected-pending-engine";
import { PENDING_COPY, PENDING_DESTINATION_LABEL, PENDING_REFUSAL_TEXT } from "@/domain/nr1/q1-onda1-copy";

export type PendingSubmit = (destination: string) => Promise<{ ok: true } | { ok: false; reason: string }>;

export function ProtectedPendingCard({ pending, onSubmit }: { pending: ProtectedPending; onSubmit?: PendingSubmit }) {
  const [destination, setDestination] = useState<string>(Object.keys(PENDING_DESTINATION_LABEL)[0]!);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const submit = async () => {
    if (!onSubmit) return;
    setBusy(true);
    try {
      const r = await onSubmit(destination);
      setMsg(r.ok ? { ok: true, text: PENDING_COPY.sent } : { ok: false, text: PENDING_REFUSAL_TEXT[r.reason] ?? PENDING_REFUSAL_TEXT.backend! });
    } catch {
      setMsg({ ok: false, text: PENDING_REFUSAL_TEXT.backend! });
    } finally {
      setBusy(false);
    }
  };
  return (
    <section aria-labelledby="pend-t" className="min-w-0 space-y-2 rounded-md border border-border p-3" data-protected-pending>
      <h3 id="pend-t" className="font-serif text-lg">{PENDING_COPY.title}</h3>
      <p className="text-sm">{PENDING_COPY.body}</p>
      <p className="text-sm font-semibold">
        {pending.status === "encaminhada" && pending.destination
          ? PENDING_COPY.forwarded(PENDING_DESTINATION_LABEL[pending.destination] ?? pending.destination)
          : PENDING_COPY.open}
      </p>
      {pending.status === "aberta" && onSubmit && (
        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-end">
          <label className="flex min-w-0 flex-col gap-1 text-sm">
            {PENDING_COPY.destinationLabel}
            <select className="min-h-11 rounded-md border border-border bg-background px-2" value={destination} onChange={(e) => setDestination(e.target.value)}>
              {Object.entries(PENDING_DESTINATION_LABEL).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="min-h-11 rounded-md bg-primary px-4 text-primary-foreground disabled:opacity-60" disabled={busy} onClick={submit}>
            {PENDING_COPY.submit}
          </button>
        </div>
      )}
      {msg && (
        <p role="status" className={msg.ok ? "text-sm" : "text-sm text-destructive"}>
          {msg.text}
        </p>
      )}
      <p className="text-xs text-muted-foreground">{PENDING_COPY.realOff}</p>
    </section>
  );
}

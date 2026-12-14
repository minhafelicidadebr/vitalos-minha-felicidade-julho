import { useRef, useState } from "react";
import { passportGuidance } from "@/lib/central/passport-guidance";
import type { IvoQ2View } from "@/lib/ivo/ivo-views";
import { formatIsoDateLong } from "@/lib/ivo/local-date";
import { readingPassport } from "@/lib/ivo/reading-passport";

export function IvoReadingPassport({
  view,
  roleId,
  identityShown = false,
}: {
  view: IvoQ2View;
  roleId?: string | null;
  identityShown?: boolean;
}) {
  const p = readingPassport(view);
  const m = view.methodology;
  return (
    <div className="mt-3 min-w-0 rounded-lg border border-border p-3 text-sm leading-relaxed [overflow-wrap:anywhere]">
      <details>
        <summary className="min-h-11 cursor-pointer py-2 font-semibold focus-visible:ring-2 focus-visible:ring-ring">
          Passaporte metodológico do Q2
        </summary>
        <dl className="grid gap-3 sm:grid-cols-2 [&_dt]:font-medium [&_dd]:text-muted-foreground">
          <div>
            <dt>Origem da FIB-T</dt>
            <dd>
              {p.source || "Onda sem identificação confirmada"} · {view.cycleKey}. O ciclo considera
              a criação da onda.
            </dd>
          </div>
          <div>
            <dt>Aferição</dt>
            <dd>
              {p.measuredOn
                ? formatIsoDateLong(p.measuredOn)
                : "Data não confirmada. A data da consulta não substitui a aferição."}
            </dd>
          </div>
          <div>
            <dt>Versões declaradas</dt>
            <dd>
              {!identityShown && (
                <>
                  Onda {m.waveInstrumentVersion} · manifesto {m.manifestVersion} · cálculo{" "}
                  {m.calculationVersion}.{" "}
                </>
              )}
              A versão do cálculo deriva da onda.
            </dd>
          </div>
          <div>
            <dt>Critério por recorte</dt>
            <dd>
              {p.threshold
                ? `São necessárias pelo menos ${p.threshold} participações e publicação autorizada.`
                : "Limiar não confirmado."}
            </dd>
          </div>
        </dl>
        <h3 className="mt-3 font-semibold">Revisão pelo comitê científico do IFT</h3>
        <ul className="list-disc pl-5">
          {p.issues.map((issue) => (
            <li key={issue}>{issue}</li>
          ))}
          <li>
            {p.measuredOn
              ? "Verificar a equivalência dos períodos."
              : "Solicitar a data de aferição à fonte."}
          </li>
          <li>
            Validar a regra de cálculo e a comparabilidade dos recortes. Este registro não autoriza
            comparações nem gera uma nota global.
          </li>
        </ul>
      </details>
      <p className="mt-1">{p.scope}</p>
      <details className="mt-2 border-t border-border">
        <summary className="min-h-11 cursor-pointer py-3 font-medium focus-visible:ring-2 focus-visible:ring-ring">
          FlorêncIA · O que posso concluir?
        </summary>
        <EvidenceLesson
          key={JSON.stringify([view.wave.id, view.cycleKey, p.state, p.measuredOn, roleId])}
          lesson={passportGuidance({ state: p.state, measuredOn: p.measuredOn }, roleId)}
        />
        <p className="text-xs text-muted-foreground">
          Orientação baseada nas regras do passaporte da FIB-T desta consulta. Não concede acesso
          nem autoriza publicação.
        </p>
      </details>
    </div>
  );
}

function EvidenceLesson({ lesson }: { lesson: ReturnType<typeof passportGuidance> }) {
  const [transfer, setTransfer] = useState(false);
  const prompt = useRef<HTMLParagraphElement>(null);
  const exercise = transfer ? lesson.transfer : lesson;
  const [choice, setChoice] = useState<number | null>(null);
  return (
    <div className="space-y-3 pb-3">
      <p>{lesson.conclusion}</p>
      <dl className="space-y-3">
        <div>
          <dt className="font-semibold">O que ainda não sabemos?</dt>
          <dd>{lesson.limit}</dd>
        </div>
        <div>
          <dt className="font-semibold">Qual seria uma decisão responsável?</dt>
          <dd>{lesson.action}</dd>
        </div>
      </dl>
      <fieldset className="min-w-0 rounded-lg border border-border bg-muted/30 p-3">
        <legend className="px-1 font-semibold">
          {transfer ? "2 de 2 · Novo caso fictício" : "1 de 2 · Pratique com um caso fictício"}
        </legend>
        <p ref={prompt} tabIndex={-1}>
          {exercise.scenario}
        </p>
        {exercise.options.map(([label], index) => (
          <button
            key={label}
            type="button"
            aria-pressed={choice === index}
            onClick={() => setChoice(index)}
            className="mt-2 min-h-11 w-full rounded-md border border-border bg-background p-2 text-left focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-primary aria-pressed:font-semibold"
          >
            {label}
          </button>
        ))}
        <p role="status" className="mt-2">
          {choice !== null && (
            <>
              {exercise.options[choice]?.[1]}{" "}
              {choice !== exercise.correct ? (
                <strong>Pista · {exercise.hint} Tente outra opção.</strong>
              ) : (
                transfer && (
                  <strong>Prática concluída. Como você explicaria essa decisão a um colega?</strong>
                )
              )}
            </>
          )}
        </p>
        {choice === exercise.correct && (
          <button
            type="button"
            className="mt-3 min-h-11 rounded-md bg-primary px-3 font-medium text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => {
              setChoice(null);
              setTransfer(!transfer);
              requestAnimationFrame(() => prompt.current?.focus());
            }}
          >
            {transfer ? "Refazer a prática" : "Aplicar em outro caso"}
          </button>
        )}
      </fieldset>
    </div>
  );
}

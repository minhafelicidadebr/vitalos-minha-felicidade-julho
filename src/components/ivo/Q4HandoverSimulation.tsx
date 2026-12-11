import { useEffect, useId, useReducer, useRef } from "react";
import { Button } from "@/components/ui/button";
import { q4CollectiveHandoverExample } from "@/domain/ivo/q4-curiosity-practice";

import {
  q4HandoverCollectiveSummary,
  q4HandoverEvidenceContract,
  q4HandoverReleasedSummary,
  updateQ4HandoverRehearsal,
} from "@/domain/ivo/q4-handover-evidence";

export function Q4HandoverSimulation() {
  const titleId = useId();
  const [rehearsal, dispatch] = useReducer(updateQ4HandoverRehearsal, { stage: "agreement" });
  const { stage } = rehearsal;
  const count = stage === "agreement" ? null : rehearsal.first.reservedPassages;
  const review = stage === "reviewed" ? rehearsal : null;
  const followUp = review?.followUp;
  const summary = q4HandoverCollectiveSummary(rehearsal);
  const released = q4HandoverReleasedSummary(rehearsal);
  const isReleased = released !== null;
  const total = q4HandoverEvidenceContract.observedPassages;
  const recordButton = useRef<HTMLButtonElement>(null);
  const reviewStatus = useRef<HTMLParagraphElement>(null);
  const comparisonHeading = useRef<HTMLHeadingElement>(null);
  const releasedHeading = useRef<HTMLHeadingElement>(null);
  const hasInteracted = useRef(false);
  const example = q4CollectiveHandoverExample;

  function recordEvidence(value: 0 | 4) {
    hasInteracted.current = true;
    dispatch({ type: "record-first", count: value });
  }

  useEffect(() => {
    if (!hasInteracted.current) return;
    if (stage === "agreement") recordButton.current?.focus();
    else reviewStatus.current?.focus();
  }, [stage]);

  useEffect(() => {
    if (followUp) comparisonHeading.current?.focus();
  }, [followUp]);

  useEffect(() => {
    if (isReleased) releasedHeading.current?.focus();
  }, [isReleased]);

  return (
    <section aria-labelledby={titleId} className="space-y-4 rounded-2xl border bg-card p-4 sm:p-6">
      <header className="space-y-2">
        <h2 id={titleId} className="font-serif text-2xl">Do acordo à revisão</h2>
        <p className="text-sm text-muted-foreground">
          Simulação Q4 · Equipe fictícia · Acordo {example.version}. O progresso é apagado ao recarregar.
        </p>
      </header>
      <div className="space-y-2 rounded-xl bg-muted/60 p-4">
        <h3 className="font-semibold">Transformar · Liderança</h3>
        <p>{example.action}</p>
        <p className="text-sm">{example.scope} {example.evidence}</p>
        <div className="flex flex-wrap gap-2">
          <Button ref={recordButton} type="button" className="min-h-11 whitespace-normal"
            disabled={stage !== "agreement"} onClick={() => recordEvidence(4)}>
            Simular registro de 4 de 5 passagens
          </Button>
          <Button type="button" variant="outline" className="min-h-11 whitespace-normal"
            disabled={stage !== "agreement"} onClick={() => recordEvidence(0)}>
            Simular registro de 0 de 5 passagens
          </Button>
        </div>
      </div>
      <div className="space-y-2 rounded-xl bg-muted/60 p-4">
        <h3 className="font-semibold">Evoluir · RH</h3>
        <p ref={reviewStatus} role="status" tabIndex={-1} className="rounded focus-visible:outline-2 focus-visible:outline-ring">
          {stage === "agreement"
            ? "Aguardando a evidência coletiva simulada."
            : `Em ${count} de ${total} passagens, a equipe reservou tempo para esclarecer uma pendência.`}
          {review?.decision === "continue" && " Revisão simulada: manter o acordo no próximo ensaio."}
          {review?.decision === "adjust" && " Revisão simulada: ajustar o momento da conversa com a equipe."}
        </p>
        {stage !== "agreement" && (
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-medium">Pergunta para a equipe</dt>
              <dd>{count === 0
                ? "O que impediu reservar tempo nas cinco passagens?"
                : "O que permitiu reservar tempo e o que faltou na outra passagem?"}</dd>
            </div>
            <div>
              <dt className="font-medium">Resultado a acompanhar</dt>
              <dd>
                Quantas passagens terminaram com alguma pendência sem próximo passo definido?
                {" "}Esse resultado ainda não foi medido no primeiro ensaio.
              </dd>
            </div>
          </dl>
        )}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={stage !== "evidence"}
            onClick={() => dispatch({ type: "review", decision: "continue" })}>Manter acordo</Button>
          <Button type="button" variant="outline" disabled={stage !== "evidence"}
            onClick={() => dispatch({ type: "review", decision: "adjust" })}>Ajustar acordo</Button>
        </div>
      </div>
      {review && (
        <div className="space-y-3 rounded-xl bg-muted/60 p-4">
          <h3 ref={comparisonHeading} tabIndex={-1}
            className="rounded font-semibold focus-visible:outline-2 focus-visible:outline-ring">
            Segundo ensaio · Acompanhamento
          </h3>
          <p className="text-sm">
            {review.decision === "adjust"
              ? "Combine com a equipe outro momento para reservar os dois minutos."
              : "Repita o acordo nas próximas cinco passagens."}
            {" "}Conte quantas passagens tiveram tempo reservado e quantas terminaram
            com alguma pendência sem próximo passo definido.
          </p>
          {!summary ? (
            <div className="space-y-2">
              <p className="text-sm">
                Nos dois cenários fictícios, o acordo foi executado nas cinco passagens.
                Escolha o resultado observado para registrar a rodada.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button type="button" className="min-h-11 whitespace-normal"
                  onClick={() => dispatch({ type: "record-follow-up", passagesWithoutNextStep: 2 })}>
                  Registrar 2 passagens com pendência
                </Button>
                <Button type="button" variant="outline" className="min-h-11 whitespace-normal"
                  onClick={() => dispatch({ type: "record-follow-up", passagesWithoutNextStep: 0 })}>
                  Registrar 0 passagens com pendência
                </Button>
              </div>
            </div>
          ) : (
            <>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="font-medium">Execução do acordo</dt>
                  <dd>De {summary.first.reservedPassages} de {total} para {summary.followUp.reservedPassages} de {total} passagens com tempo reservado.</dd>
                </div>
                <div>
                  <dt className="font-medium">Resultado observado</dt>
                  <dd>No segundo ensaio, {summary.followUp.outcome.passagesWithoutNextStep} de {total} passagens terminaram com alguma pendência sem próximo passo definido.</dd>
                </div>
              </dl>
              <p className="text-sm">
                O primeiro ensaio não registrou esse resultado. Use a segunda rodada como
                referência para acompanhar o indicador em novas passagens.
              </p>
              <aside className="space-y-1 rounded-lg border border-border bg-card p-3 text-sm">
                <h4 className="font-medium">Síntese para revisão do RH</h4>
                <p>
                  {summary.decision === "adjust"
                    ? "O RH decidiu ajustar o momento da conversa."
                    : "O RH decidiu manter o acordo."}
                </p>
                <p>
                  <strong>Na próxima revisão.</strong>{" "}
                  {summary.nextReview === "investigate-handover"
                    ? "Pergunte à equipe em que momento ficou difícil combinar o próximo passo. Testem um ajuste e contem novamente as passagens com pendências sem encaminhamento."
                    : "Repita a observação nas próximas cinco passagens e pergunte à equipe o que ajudou a definir os encaminhamentos."}
                </p>
                <p className="text-muted-foreground">
                  Dados fictícios · Prática {summary.provenance.practiceVersion} ·
                  {" "}Acordo {summary.provenance.agreementVersion} ·
                  {" "}Evidência {summary.provenance.version}
                </p>
              </aside>
              {!isReleased && (
                <Button type="button" className="min-h-11 whitespace-normal"
                  onClick={() => dispatch({ type: "release-summary" })}>
                  Simular liberação para a equipe
                </Button>
              )}
            </>
          )}
        </div>
      )}
      {released && (
        <section aria-labelledby={titleId + "-released"} className="space-y-2 rounded-xl border p-4">
          <h3 id={titleId + "-released"} ref={releasedHeading} tabIndex={-1}
            className="rounded font-semibold focus-visible:outline-2 focus-visible:outline-ring">
            Devolutiva coletiva do ensaio
          </h3>
          <p className="text-sm">Visão do colaborador · Liberação simulada para a equipe fictícia.</p>
          <p>
            Na segunda rodada, houve tempo reservado em {released.followUp.reservedPassages} de
            {" "}{total} passagens. Em {released.followUp.outcome.passagesWithoutNextStep} delas,
            alguma pendência ficou sem próximo passo definido.
          </p>
          <p>
            {released.decision === "adjust"
              ? "A equipe vai testar outro horário para a conversa."
              : "A equipe vai manter o acordo e observar as próximas passagens."}
          </p>
        </section>
      )}
      <Button type="button" variant="outline" disabled={stage === "agreement"}
        onClick={() => dispatch({ type: "reset" })}>Reiniciar simulação</Button>
    </section>
  );
}

// Origem institucional (junto à prática) e confirmação da minuta. Nada aqui grava: o servidor só valida.
import { useEffect, useRef, useState } from "react";
import {
  academiaCandidateSchema,
  candidateToProposal,
} from "../../engine/learning/academia-proposal";
import type { AcademiaAllowedAction } from "../../engine/learning/academia-context";
import type { AcademiaProposalOutcome } from "../../lib/ivo/academia-proposal.server";
import type { AcademiaInstitution } from "./useAcademiaInstitution";

const box = "space-y-2 rounded-2xl border border-border bg-card p-4 text-sm";
const button =
  "inline-flex min-h-11 items-center rounded-xl border border-primary/40 px-4 py-2 font-semibold text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50";

export const destinationLabel: Record<AcademiaAllowedAction, string> = {
  propor: "Encaminhar para revisão de quem acompanha o plano",
  registrar: "Revisar e vincular a um plano (no escopo do seu papel)",
  explorar: "Somente explorar: seu papel não encaminha propostas ao plano",
};

export function AcademiaOriginPanel({
  institution,
  onPracticeFromReading,
}: {
  institution: AcademiaInstitution;
  onPracticeFromReading: (trigger: HTMLButtonElement) => void;
}) {
  if (institution.status === "demo") return null;
  if (institution.status === "loading")
    return (
      <p role="status" className={box}>
        Consultando a leitura da sua organização…
      </p>
    );
  if (institution.status === "not_enabled")
    return (
      <section aria-label="Leitura da sua organização" className={box}>
        <h3 className="font-semibold">Q2 ainda não habilitado</h3>
        <p>
          Sua organização não tem o Q2 habilitado, então não há leitura nem destino de plano. A
          biblioteca, os casos e as fontes continuam disponíveis.
        </p>
      </section>
    );
  if (institution.status === "unavailable")
    return (
      <div role="alert" className={box}>
        <p className="font-semibold">Contexto da organização indisponível</p>
        <p>{institution.message}</p>
        <p className="text-muted-foreground">
          Os casos, as fontes e a escolha livre continuam disponíveis. Isso não significa que não
          exista leitura.
        </p>
        <button type="button" className={button} onClick={institution.retry}>
          Tentar de novo
        </button>
      </div>
    );
  const { context, suggestion, syntheticLink } = institution;
  const published = context.origem === "leitura_publicada";
  return (
    <section aria-label="Leitura da sua organização" className={box}>
      <h3 className="font-semibold">
        {syntheticLink
          ? "Contexto sintético de teste"
          : published
            ? "Leitura institucional autorizada"
            : "Sem leitura elegível"}
      </h3>
      <p>{context.motivo}</p>
      {published && (
        <p className="text-muted-foreground">
          Origem: {context.referenciaDaLeitura} · etapa {context.etapa}.
        </p>
      )}
      {suggestion && context.etapa === "Q2" ? (
        <>
          {syntheticLink && (
            <p className="font-semibold">VÍNCULO SINTÉTICO DE TESTE: não é associação validada.</p>
          )}
          <p>
            Por que esta prática aparece: associação editorial entre o fator publicado e o tema{" "}
            {suggestion.theme}. A leitura não mostra que a prática resolve o fator.{" "}
            <a
              className="underline"
              href={suggestion.verifiableLink ?? undefined}
              target="_blank"
              rel="noreferrer"
            >
              Conferir a referência do vínculo
            </a>
          </p>
          <button
            type="button"
            className={button}
            onClick={(e) => onPracticeFromReading(e.currentTarget)}
          >
            Praticar o caso ligado a esta leitura
          </button>
        </>
      ) : (
        <p className="text-muted-foreground">
          Não há vínculo validado entre a leitura e um tema. As práticas abaixo são curadoria
          editorial ou escolha sua, e o caso continua sendo uma hipótese didática.
        </p>
      )}
      <p className="text-muted-foreground">
        Destino das suas minutas: {destinationLabel[context.acaoPermitida]}.
      </p>
    </section>
  );
}

export function ProposalConfirmation({
  minuta,
  institution,
}: {
  minuta: Record<string, string>;
  institution: AcademiaInstitution;
}) {
  const [outcome, setOutcome] = useState<AcademiaProposalOutcome | null>(null);
  const [sending, setSending] = useState(false);
  const current = useRef("");
  const signature = JSON.stringify(minuta);
  // Qualquer edição invalida o resultado anterior: confirmação vale para o conteúdo mostrado.
  useEffect(() => {
    current.current = signature;
    setOutcome(null);
  }, [signature]);

  const parsed = academiaCandidateSchema.safeParse(minuta);
  const proposal = parsed.success ? candidateToProposal(parsed.data) : null;
  const ready = institution.status === "ready" ? institution : null;
  const allowed = ready && ready.context.acaoPermitida !== "explorar";

  async function confirm(withReading = true) {
    if (!ready || !parsed.success) return;
    const sent = signature;
    setSending(true);
    const { referenciaDaLeitura, ...semLeitura } = parsed.data;
    const result = await ready.validate(
      withReading && referenciaDaLeitura ? { ...semLeitura, referenciaDaLeitura } : semLeitura,
    );
    setSending(false);
    if (current.current === sent) setOutcome(result);
  }

  return (
    <section aria-label="Conferir e confirmar o encaminhamento" className={box}>
      <h3 className="font-semibold">Conferir e confirmar o encaminhamento</h3>
      {proposal ? (
        <>
          <p className="font-medium">{proposal.title}</p>
          <p className="whitespace-pre-line break-words">{proposal.description}</p>
        </>
      ) : (
        <p role="alert">
          {parsed.success
            ? "A proposta ficou longa demais. Encurte os campos."
            : `Revise: ${[...new Set(parsed.error.issues.map((i) => fieldName[String(i.path[0])] ?? "campos"))].join(", ")} (curto demais ou longo demais).`}
        </p>
      )}
      <p>
        <strong>Destino pelo seu papel na organização: </strong>
        {ready
          ? destinationLabel[ready.context.acaoPermitida]
          : institution.status === "demo"
            ? "nenhum. Sem sessão institucional, esta é uma minuta didática."
            : institution.status === "not_enabled"
              ? "nenhum: Q2 ainda não habilitado para a sua organização."
              : "ainda não resolvido (contexto indisponível ou carregando)."}
      </p>
      {allowed && (
        <button
          type="button"
          className={button}
          disabled={!proposal || sending}
          onClick={() => confirm()}
        >
          {sending ? "Validando…" : "Confirmar e validar proposta"}
        </button>
      )}
      {outcome && !outcome.ok && <p role="alert">{outcome.error}</p>}
      {outcome && !outcome.ok && outcome.category === "reading_reference" && (
        <button type="button" className={button} disabled={sending} onClick={() => confirm(false)}>
          Validar como curadoria, sem a referência da leitura
        </button>
      )}
      {outcome?.ok && (
        <div
          role="status"
          className="space-y-1 rounded-xl border border-primary/30 bg-primary/5 p-3"
        >
          <p className="font-semibold">Proposta validada. Nada foi gravado.</p>
          <p>
            Tipo: {outcome.proposta.kind} · destino: {outcome.destino} · conta como evidência: não.
          </p>
          <p>
            A gravação no Agir é uma etapa futura, que depende de operação institucional autorizada.
          </p>
        </div>
      )}
    </section>
  );
}

const fieldName: Record<string, string> = {
  condicao: "condição a mudar",
  alternativas: "alternativas",
  teste: "teste proposto",
  responsavel: "responsável",
  momentoDeRevisao: "momento de revisão",
  indicadorDeExecucao: "indicador de execução",
  sinalAObservar: "resultado a observar",
};

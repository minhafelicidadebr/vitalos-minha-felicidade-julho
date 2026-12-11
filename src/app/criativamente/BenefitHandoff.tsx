import { useState } from "react";
import { ArrowRight, Gift, ListChecks } from "lucide-react";
import { InstructionalDialog, LearningPanel } from "@/components/ui/InstructionalDialog";
import {
  demoOfferDraftHash,
  demoOfferDraftKey,
  demoOfferLimits,
  parseDemoOfferDraft,
  type OfferDestination,
} from "@/app/academia/vitrine-demo-transfer";
import type { BenefitDestination, DecisionDocument } from "./decision";

const destinationLabel: Record<BenefitDestination, OfferDestination> = {
  team: "Cuidar de nós",
  individual: "Cuidar de mim",
  community: "Cuidar da sociedade",
};

export function BenefitHandoff({
  document,
  destination,
  href,
}: {
  document: DecisionDocument;
  destination: BenefitDestination;
  href: string;
}) {
  const [error, setError] = useState("");
  const { title, description, audience } = document.proposal;
  const payload = { title, description, audience, destination: destinationLabel[destination] };
  const json = JSON.stringify(payload);
  const valid = parseDemoOfferDraft(json) !== null;

  function openDraft() {
    try {
      window.sessionStorage.setItem(demoOfferDraftKey, json);
      window.location.assign(href + demoOfferDraftHash);
    } catch {
      setError(
        "A sessão não permitiu levar o rascunho. Sua proposta aprovada continua disponível.",
      );
    }
  }

  return (
    <InstructionalDialog
      label="Preparar na Lojinha"
      title="Revisar o rascunho do benefício"
      icon={Gift}
    >
      <LearningPanel icon={Gift} title="O que será levado">
        <p className="font-semibold text-foreground">{title}</p>
        <p>{description}</p>
        <dl className="grid gap-1">
          <div>
            <dt className="inline font-semibold">Público </dt>
            <dd className="inline">{audience}</dd>
          </div>
          <div>
            <dt className="inline font-semibold">Destino </dt>
            <dd className="inline">{payload.destination}</dd>
          </div>
        </dl>
      </LearningPanel>
      <LearningPanel icon={ListChecks} title="O que falta definir na Lojinha">
        <p>
          Período, financiamento, entrega e contrapartida serão preenchidos no formulário. O
          cadastro é uma demonstração.
        </p>
      </LearningPanel>
      {!valid && (
        <p className="text-sm text-muted-foreground">
          Para levar o rascunho, volte à proposta e ajuste o título para até {demoOfferLimits.title}{" "}
          caracteres e a descrição para até {demoOfferLimits.description}. Depois aprove de novo.
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-primary">
          {error}
        </p>
      )}
      <button
        type="button"
        disabled={!valid}
        onClick={openDraft}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
      >
        Abrir formulário da Lojinha <ArrowRight size={16} aria-hidden />
      </button>
    </InstructionalDialog>
  );
}

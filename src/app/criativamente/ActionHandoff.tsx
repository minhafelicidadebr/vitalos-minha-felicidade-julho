import { useState } from "react";
import { ArrowRight, ClipboardCheck, ListChecks } from "lucide-react";
import { InstructionalDialog, LearningPanel } from "@/components/ui/InstructionalDialog";
import { actionDraftFromDecision, demoPlanHash, demoPlanKey } from "./action-transfer";
import type { DecisionDocument } from "./decision";

export function ActionHandoff({ document, href }: { document: DecisionDocument; href: string }) {
  const [error, setError] = useState("");
  const draft = actionDraftFromDecision(document);

  function openPlan() {
    if (!draft) return;
    try {
      window.sessionStorage.setItem(demoPlanKey, JSON.stringify(draft));
      window.location.assign(href + demoPlanHash);
    } catch {
      setError(
        "Esta sessão não permitiu levar o rascunho. Sua proposta aprovada continua disponível.",
      );
    }
  }

  return (
    <InstructionalDialog
      label="Preparar no Agir"
      title="Levar a intervenção ao plano"
      icon={ClipboardCheck}
    >
      <LearningPanel icon={ClipboardCheck} title="Rascunho a encaminhar">
        <p className="font-semibold text-foreground">{document.proposal.title}</p>
        <p>{document.proposal.description}</p>
        <p>
          {document.proposal.audience} · {document.proposal.owner}
        </p>
      </LearningPanel>
      <LearningPanel icon={ListChecks} title="O que será combinado no Agir">
        <p>
          Confirme quem assume a ação e quando a equipe revisará o teste. O formulário pede um sinal
          de execução, um resultado a observar e um critério para ajuste.
        </p>
        <p>O plano demonstrativo fica nesta sessão.</p>
      </LearningPanel>
      {!draft && (
        <p role="status" className="text-sm">
          Preencha os campos da proposta e aprove novamente para levar o rascunho.
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-primary">
          {error}
        </p>
      )}
      <button
        type="button"
        disabled={!draft}
        onClick={openPlan}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
      >
        Abrir plano demonstrativo <ArrowRight size={16} aria-hidden />
      </button>
    </InstructionalDialog>
  );
}

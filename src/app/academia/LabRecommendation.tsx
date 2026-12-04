import { useId, useRef, useState } from "react";
import { BookOpen, ClipboardList, Compass, X } from "lucide-react";
import { findFibtItem, getFibtManifest } from "../../domain/instruments/fibt/fibt-instrument";
import { employeeVoiceEvidence, jobDesignEvidence, nr1Guidance } from "./decision-lab-evidence";
import { q1LearningMatrix } from "./q1-learning-matrix";
import { driverJourney, playbookDrivers } from "./playbook-drivers";
import { CodesignStudioCard } from "../../features/learning/components/CodesignStudioCard";
import { getAdverseEffectsWatchlist, getInterventionPatterns, getPlan90dPhases, getRequiredFieldKeys } from "../../domain/evidence/intervention-patterns";
import type { LabLens, LabRole } from "./DecisionLab";
import { ProposalConfirmation } from "./AcademiaInstitutionPanels";
import type { AcademiaInstitution } from "./useAcademiaInstitution";
import { describePracticeOrigin, practiceOriginLabel, type PracticeContext, type PracticeOrigin } from "./practice-provenance";
export { practiceOriginLabel, type PracticeOrigin } from "./practice-provenance";

const secondaryClass = "inline-flex min-h-11 items-center gap-2 rounded-xl border border-border px-3 py-2 text-left text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const sourceClass = "inline-flex min-h-11 items-center text-sm underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";

const q2Item = findFibtItem("q20");
const fibtCitation = getFibtManifest().citation_reference;
const q1Dimension = q1LearningMatrix.find(({ id }) => id === "demands_at_work");
const driverTitles = (lens: LabLens) => driverJourney[lens].drivers
  .map((id) => playbookDrivers.find((driver) => driver.id === id)?.title).filter(Boolean).join(" · ");

const recommendations = {
  q1: {
    title: "Investigar o conflito entre prazos e capacidade",
    signal: "Na leitura fictícia, o grupo sinalizou pressão de tempo. Na escuta, a equipe descreveu duas entregas no mesmo horário.",
    origin: q1Dimension ? "COPSOQ II-Br curta · Demandas no trabalho · itens " + q1Dimension.items.join(", ") : null,
    distinction: "O vínculo está na dimensão. O exercício não atribui o sinal a uma resposta específica.",
    evidence: jobDesignEvidence,
    mechanism: "A revisão orienta a considerar mudanças no desenho do trabalho junto com formação e práticas de gestão.",
    instrumentUrl: "https://doi.org/10.11606/s1518-8787.2021055003123",
    instrumentLabel: "Estudo da versão curta brasileira",
    byRole: {
      rh: "Aprofunde o sinal com a equipe e SST antes de propor uma medida.",
      sst: "Investigue as condições de trabalho nos horários críticos e revise os controles com quem executa as tarefas.",
      gestor: "Pratique uma decisão sobre prioridades e recursos.",
      lideranca: "Pratique como negociar prazos e explicitar prioridades.",
      colaborador: "Pratique como relatar demandas que competem pelo mesmo tempo.",
    },
  },
  q2: {
    title: "Dar retorno às sugestões da equipe",
    signal: "Na leitura fictícia, o fator Satisfação com a empresa levou a equipe a investigar a comunicação interna. A escuta identificou sugestões sem devolutiva.",
    origin: q2Item?.factor_id === "satisfacao_empresa" ? "FIB-T · Item " + q2Item.number + " · percepção de eficácia da comunicação interna" : null,
    distinction: "O item justifica a pertinência do tema. A recomendação usa a leitura do fator e o relato fictício, sem atribuir um escore ao item.",
    evidence: employeeVoiceEvidence,
    mechanism: "O estudo ajuda a perguntar quais contribuições chegam a quem decide e quais ficam sem encaminhamento.",
    instrumentUrl: null,
    instrumentLabel: null,
    byRole: {
      rh: "Pratique como pactuar quem responde, por qual canal e quando.",
      sst: "Pratique como orientar o encaminhamento de questões sobre condições de trabalho.",
      gestor: "Pratique como destravar um encaminhamento entre áreas.",
      lideranca: "Pratique como explicar quem decide e quando haverá retorno.",
      colaborador: "Pratique como perguntar pelo encaminhamento de uma contribuição.",
    },
  },
} satisfies Record<LabLens, { byRole: Record<LabRole, string>; [key: string]: unknown }>;

export type RecommendationAvailability = "available" | "insufficient-reading" | "source-unavailable" | "under-review";
const fallbackCopy = {
  "insufficient-reading": {
    title: "Leitura insuficiente para recomendar uma prática",
    description: "O sinal agregado é insuficiente para escolher uma prática por dimensão. Você pode explorar o caso fictício da etapa como exercício geral.",
  },
  "source-unavailable": {
    title: "Referência da recomendação indisponível",
    description: "A recomendação fica suspensa enquanto sua referência não pode ser consultada. Você pode praticar com o caso fictício da etapa.",
  },
  "under-review": {
    title: "Conteúdo em revisão editorial",
    description: "A indicação personalizada será exibida após a revisão das fontes. O caso fictício da etapa já pode ser praticado.",
  },
};

export function LabRecommendation({ lens, role, availability = "available", origin = "curated", context }: {
  lens: LabLens;
  role: LabRole;
  availability?: RecommendationAvailability;
  origin?: PracticeOrigin;
  context?: PracticeContext;
}) {
  const { label, reference } = describePracticeOrigin(origin, context);
  const curated = origin === "curated";
  const explanationTitle = curated ? "Por que recebi esta recomendação?" : "Como esta prática se liga ao driver?";
  const recommendation = recommendations[lens];
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();

  const state = availability === "available" && !recommendation.origin ? "source-unavailable" : availability;
  if (state !== "available") {
    const { title, description } = fallbackCopy[state];
    return (
      <section aria-label="Disponibilidade da recomendação" className="mb-4 space-y-3 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <h3 className="font-serif text-xl">{title}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
      </section>
    );
  }

  return (
    <section aria-label="Recomendação de aprendizagem" className="mb-4 space-y-3 rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 to-card p-4 sm:p-5">
      <p className="flex items-center gap-2 text-sm font-semibold text-primary"><Compass aria-hidden="true" className="size-5 shrink-0" /> {label}</p>
      {reference && <p className="break-words text-xs text-muted-foreground">Referência da leitura: {reference} · Exercício com cenário fictício</p>}
      <h3 className="font-serif text-xl sm:text-2xl">{recommendation.title}</h3>
      <p className="text-sm leading-relaxed">{recommendation.byRole[role]}</p>
      <div className="flex flex-wrap gap-2">
        <button ref={trigger} type="button" aria-haspopup="dialog" className={secondaryClass} onClick={() => dialog.current?.showModal()}>{explanationTitle}</button>
      </div>
      <dialog ref={dialog} aria-labelledby={id} onClose={() => trigger.current?.focus()} className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-0 text-foreground shadow-xl backdrop:bg-black/60">
        <div className="sticky top-0 flex items-center justify-between gap-3 border-b border-border bg-card p-4">
          <h3 id={id} className="font-serif text-xl">{explanationTitle}</h3>
          <form method="dialog"><button type="submit" className="grid size-11 shrink-0 place-items-center rounded-full border border-border focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" aria-label="Fechar recomendação"><X aria-hidden="true" className="size-5" /></button></form>
        </div>
        <div className="grid gap-3 p-4 sm:grid-cols-2 [&>section]:min-w-0 [&>section]:rounded-xl [&>section]:border [&>section]:border-border [&>section]:p-3">
          <section className="sm:col-span-2"><h4 className="font-semibold">Drivers do Playbook 2.0</h4><p className="mt-1 text-sm">{driverTitles(lens)}</p><p className="mt-1 text-sm text-muted-foreground">{label}. A ligação ao instrumento é temática.</p></section>
          <section><h4 className="font-semibold">{curated && !context ? "Sinal da leitura" : "Contexto do caso fictício"}</h4><p className="mt-1 text-sm">{recommendation.signal}</p>{context && <p className="mt-1 text-xs text-muted-foreground">Este relato é inventado para o exercício e não descreve a sua organização.</p>}</section>
          <section><h4 className="font-semibold">Origem no instrumento</h4><p className="mt-1 text-sm">{recommendation.origin ?? "Referência do instrumento indisponível."}</p>{lens === "q2" && <p className="mt-1 text-xs text-muted-foreground">{fibtCitation}</p>}<p className="mt-2 text-sm text-muted-foreground">{recommendation.distinction}</p>{recommendation.instrumentUrl && <a className={sourceClass} href={recommendation.instrumentUrl} target="_blank" rel="noreferrer">{recommendation.instrumentLabel}</a>}</section>
          <section><h4 className="flex items-center gap-2 font-semibold"><BookOpen aria-hidden="true" className="size-4 text-primary" /> Fundamento científico</h4><p className="mt-1 text-sm font-medium">{recommendation.evidence.title}</p><p className="mt-1 text-sm">{recommendation.mechanism}</p><p className="mt-2 text-sm text-muted-foreground">{recommendation.evidence.limits}</p><a className={sourceClass} href={recommendation.evidence.url} target="_blank" rel="noreferrer">Consultar estudo original</a></section>
          <section><h4 className="font-semibold">{lens === "q1" ? "Relação com a NR-1" : "O que verificar depois"}</h4><p className="mt-1 text-sm">{lens === "q1" ? "A leitura orienta o que investigar na atividade real e com os trabalhadores. A organização integra os resultados ao gerenciamento dos riscos e acompanha as medidas." : "Verifique se a devolutiva ocorreu e se as pessoas passaram a entender o destino das sugestões. A indicação orienta uma hipótese de ação."}</p>{lens === "q1" && <a className={sourceClass} href={nr1Guidance.url} target="_blank" rel="noreferrer">Consultar orientação do MTE</a>}</section>
        </div>
      </dialog>
    </section>
  );
}

/** Campos que a pessoa edita na minuta; guardados por quem hospeda para sobreviver à visita. */
export type DraftEdits = Partial<Record<"condicao" | "alternativas" | "teste" | "responsavel" | "momentoDeRevisao" | "indicadorDeExecucao" | "sinalAObservar", string>>;

const contractOrigin = { curated: "curadoria", "self-selected": "escolha_livre", trail: "trilha" } as const;

export function DemoAgirDraft({ lens, review, onBack, studioRole, origin = "curated", edits, onEdit, institution = { status: "demo" }, context }: {
  lens: LabLens;
  review: string;
  onBack: () => void;
  studioRole?: LabRole;
  origin?: PracticeOrigin;
  edits?: DraftEdits;
  onEdit?: (edits: DraftEdits) => void;
  institution?: AcademiaInstitution;
  /** Origem capturada quando a prática começou; ausente na prévia demonstrativa. */
  context?: PracticeContext;
}) {
  const id = useId();
  const isQ1 = lens === "q1";
  const { label, reference } = describePracticeOrigin(origin, context);
  const reading = context && "reference" in context ? context.reference : undefined;
  const owners = isQ1 ? ["RH com apoio de SST", "Liderança da equipe"] : ["Liderança da equipe", "RH"];
  const alternativeReview = isQ1 ? "Na próxima revisão da distribuição das entregas" : "Na próxima revisão coletiva de prioridades";
  const [localEdits, setLocalEdits] = useState<DraftEdits>({});
  const current = edits ?? localEdits;
  const values = {
    condicao: driverJourney[lens].condition as string,
    alternativas: driverJourney[lens].alternatives as string,
    teste: driverJourney[lens].trial as string,
    responsavel: owners[0],
    momentoDeRevisao: review,
    indicadorDeExecucao: isQ1 ? "Registro da revisão de prazos e da medida pactuada com a equipe." : "Proporção de encaminhamentos com devolutiva no prazo combinado.",
    sinalAObservar: isQ1 ? "Se diminuem os conflitos de prazo sem transferir a sobrecarga para outro turno." : "Se as pessoas conseguem identificar quem decide e o destino das sugestões.",
    ...current,
  };
  const set = (field: keyof DraftEdits, value: string) => (onEdit ?? setLocalEdits)({ ...current, [field]: value });
  const owner = values.responsavel;
  const reviewPoint = values.momentoDeRevisao;
  const textFields = [["condicao", "Condição a mudar"], ["alternativas", "Alternativas a considerar"], ["teste", "Teste proposto"], ["indicadorDeExecucao", "Indicador de execução"], ["sinalAObservar", "Resultado a observar"]] as const;
  const minuta = {
    estudoId: driverJourney[lens].studyId,
    titulo: recommendations[lens].title,
    ...values,
    referenciaPublica: recommendations[lens].evidence.url,
    origemDaPratica: contractOrigin[origin],
    ...(reading && lens === "q2" && origin === "curated" ? { referenciaDaLeitura: reading } : {}),
  };
  return (
    <section aria-labelledby={id} onKeyDown={(event) => { if (event.key === "Escape") onBack(); }} className="space-y-4 rounded-3xl border border-primary/30 bg-card p-4 sm:p-7">
      <button type="button" className={secondaryClass} onClick={onBack}>Voltar à missão</button>
      <h2 id={id} className="flex items-center gap-2 font-serif text-2xl"><ClipboardList aria-hidden="true" className="size-5 text-primary" /> {context ? "Agir · Revisar proposta de prática" : "Agir · Revisar minuta fictícia"}</h2>
      <p className="text-sm text-muted-foreground">Ajuste o texto, o responsável e o ponto de revisão. As edições ficam guardadas enquanto esta visita durar.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {textFields.map(([field, label]) => (
          <label key={field} className="space-y-1 text-sm font-semibold">
            <span>{label}</span>
            <textarea rows={3} value={values[field]} onChange={(event) => set(field, event.target.value)} className="w-full rounded-xl border border-border bg-background p-2 font-normal text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" />
          </label>
        ))}
        <div className="rounded-xl border border-border p-3 text-sm">
          <p className="font-semibold">{context ? "Origem da prática" : "Origem demonstrativa"}</p>
          <p className="mt-1 break-words">{origin === "curated" && !context ? `${isQ1 ? "Q1 · Demandas no trabalho." : "Q2 · Satisfação com a empresa."} ${recommendations[lens].origin}` : label} · {driverTitles(lens)}</p>{reference && <p className="mt-1 break-words text-muted-foreground">Referência da leitura: {reference}</p>}{context && <p className="mt-1 text-muted-foreground">O texto da proposta vem de um cenário fictício.</p>}
          <p className="mt-1 text-muted-foreground">O que a evidência sustenta: {driverJourney[lens].evidence.limit}</p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm font-semibold"><span>Quem acompanha?</span><select value={owner} onChange={(event) => set("responsavel", event.target.value)} className="min-h-11 w-full rounded-xl border border-border bg-background px-2 text-foreground">{owners.map((option) => <option key={option}>{option}</option>)}</select></label>
        <label className="space-y-1 text-sm font-semibold"><span>Quando revisar?</span><select value={reviewPoint} onChange={(event) => set("momentoDeRevisao", event.target.value)} className="min-h-11 w-full rounded-xl border border-border bg-background px-2 text-foreground">{Array.from(new Set(isQ1 ? [review, "Após a primeira semana de teste da medida", alternativeReview] : [review, "Após a primeira devolutiva combinada", alternativeReview])).map((option) => <option key={option}>{option}</option>)}</select></label>
      </div>
      <p aria-live="polite" className="rounded-xl bg-primary/5 p-3 text-sm"><strong>Minuta:</strong> {owner} acompanha. Revisão {reviewPoint.toLocaleLowerCase("pt-BR")}.</p>
      <details className="rounded-xl border border-border bg-background px-3 text-sm">
        <summary className="min-h-11 cursor-pointer py-2.5 font-semibold text-primary">Como acompanhar a proposta?</summary>
        <dl className="space-y-2 pb-3">
          <div><dt className="font-semibold">Prática concluída</dt><dd>Registra que você percorreu o exercício da Academia.</dd></div>
          <div><dt className="font-semibold">Proposta revisada</dt><dd>Descreve a mudança a testar, quem acompanha e quando rever.</dd></div>
          <div><dt className="font-semibold">Resultado observado</dt><dd>Depende de acompanhar a execução e ouvir as pessoas envolvidas após o teste.</dd></div>
        </dl>
      </details>
      <div className="flex flex-wrap gap-x-4">
        <a href={recommendations[lens].evidence.url} target="_blank" rel="noreferrer" className={sourceClass}>{isQ1 ? "Consultar o estudo sobre desenho do trabalho" : "Consultar o estudo sobre canais de escuta"}</a>
        {isQ1 && <a href={nr1Guidance.url} target="_blank" rel="noreferrer" className={sourceClass}>Consultar orientação do MTE</a>}
      </div>
      <ProposalConfirmation minuta={minuta} institution={institution} />
      {studioRole && <details className="space-y-3 rounded-xl border border-border bg-background p-3">
        <summary className="min-h-11 cursor-pointer py-2 font-semibold text-primary">Preparar uma intervenção no Estúdio</summary>
        <p className="text-sm text-muted-foreground">Use a minuta acima como referência para compor um plano didático e revisar a versão exportável.</p>
        <CodesignStudioCard
          patterns={getInterventionPatterns()} requiredFieldKeys={getRequiredFieldKeys()}
          adverseEffectsWatchlist={getAdverseEffectsWatchlist()} plan90dPhases={getPlan90dPhases()}
          ownerRoleOptions={owners.map((label) => ({ id: label, label }))}
          reviewerRole={studioRole}
        />
      </details>}
    </section>
  );
}

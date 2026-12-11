import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, BookOpen, ClipboardList, Compass, GitCompareArrows, Scale } from "lucide-react";

import { q1Lab } from "./q1-decision-lab-content";
import { AcademyLearningHero } from "./DecisionLabIntro";
import { FlorescerRecognition, type FlorescerStep } from "./FlorescerRecognition";

export type LabRole = "rh" | "sst" | "lideranca" | "colaborador" | "gestor";
export type LabLens = "q1" | "q2";

const labMilestones: readonly FlorescerStep[] = ["decisao", "transferencia", "evidencia", "revisao"];
export const labRecognitions = [
  { id: "laboratorio-q1", title: "Q1 · Investigar pressão de carga" },
  { id: "laboratorio-q2", title: "Q2 · Encaminhar a escuta e dar devolutiva" },
] as const;

export function LabRecognition({ lens, completedCount = 0 }: { lens: LabLens; completedCount?: 0 | 3 | 4 }) {
  const { id, title } = labRecognitions[lens === "q1" ? 0 : 1];
  return <FlorescerRecognition practice episodeId={id} title={title} speaker="Academia Viva · VitalOS"
    steps={labMilestones} completed={new Set(labMilestones.slice(0, completedCount))} />;
}

const profiles = {
  gestor: {
    label: "Gestão",
    decision: "Definir com RH quem decide sobre pendências entre áreas e dar condições para a devolutiva.",
    transfer: "Pactuar com RH e liderança como proteger a participação e remover barreiras de encaminhamento.",
    owner: "Gestão da área, com apoio do RH",
    indicator: "Pendências entre áreas com responsável e prazo de devolutiva",
  },
  rh: {
    label: "RH",
    decision: "Verificar onde o retorno se perde e pactuar com a liderança quem responde e quando.",
    transfer: "Investigar a barreira com escuta protegida e pactuar como os relatos serão tratados.",
    owner: "RH e liderança da área",
    indicator: "Proporção de encaminhamentos com devolutiva no prazo combinado",
  },
  sst: {
    label: "SST",
    decision: "Apoiar o RH a distinguir relatos sobre organização do trabalho de questões que pedem encaminhamento técnico.",
    transfer: "Orientar canais adequados para questões de segurança e condições de trabalho.",
    owner: "RH, com apoio técnico de SST",
    indicator: "Questões sobre condições de trabalho com encaminhamento definido",
  },
  lideranca: {
    label: "Liderança",
    decision: "Confirmar o que a equipe espera saber, esclarecer quem decide e combinar quando dará retorno.",
    transfer: "Oferecer, com apoio do RH, uma forma de contribuição que reduza a exposição e explicar seus limites. Pactuar com quem pode mudar o encaminhamento e combinar quando você dará retorno.",
    owner: "Liderança da equipe, com apoio do RH",
    indicator: "Retornos coletivos realizados nas datas combinadas",
  },
  colaborador: {
    label: "Colaborador",
    decision: "Pedir clareza sobre o encaminhamento e sugerir um prazo de retorno pelo canal da equipe.",
    transfer: "Consultar um canal adequado e confirmar como a contribuição será tratada antes de participar.",
    owner: "Colaborador, de forma voluntária",
    indicator: "Confirmação de que existe um encaminhamento claro para a sugestão",
  },
} satisfies Record<LabRole, { label: string; decision: string; transfer: string; owner: string; indicator: string }>;

const primary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary disabled:opacity-50";
const secondary = "inline-flex min-h-11 items-center rounded-xl border border-border px-3 py-2 text-sm font-medium hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";

const transferComparison = {
  q1: {
    first: "Duas entregas disputavam o mesmo horário. Investigar prazos, tarefas e capacidade ajudava a localizar o conflito.",
    second: "Os prazos ficaram razoáveis, mas a pressão se concentrou nas trocas de turno. Observe a cobertura e os repasses nesse intervalo.",
    principle: "Investigue a condição de trabalho que produz a pressão naquele contexto. Depois, verifique quem se beneficia do ajuste e se a carga passou para outro turno.",
  },
  q2: {
    first: "As sugestões chegavam. O acordo precisava definir quem respondia e quando.",
    second: "O receio de exposição dificulta a chegada das sugestões. A liderança recebe o relato, mas quem administra o canal precisa participar do ajuste.",
    principle: "Dê retorno pelo que cabe ao seu papel. Antes de convidar a equipe a participar, esclareça quem pode decidir, como a contribuição será tratada e quando haverá atualização.",
  },
};

export function DecisionLab({ lens, role, onBack, backLabel = "Voltar à Academia", evidence, arenaEvidence, rehearsal, recall, onNext, onDraft, onComplete, resumeReview, showRecognition = false }: {
  lens: LabLens;
  role: LabRole;
  onBack: () => void;
  backLabel?: string;
  evidence: ReactNode;
  arenaEvidence: ReactNode;
  rehearsal?: ReactNode;
  recall?: ReactNode;
  onNext?: () => void;
  onDraft?: (review: string, trigger: HTMLButtonElement) => void;
  onComplete?: () => void;
  resumeReview?: string;
  showRecognition?: boolean;
}) {
  const q1 = lens === "q1" ? q1Lab(role) : null;
  const profile = q1?.profile ?? profiles[role];
  const priority = q1?.priority ?? "Dar clareza ao destino das sugestões da equipe.";
  const reviewPoints = q1?.reviewPoints ?? ["Após a primeira devolutiva combinada", "Na próxima revisão coletiva de prioridades"];
  const heading = useRef<HTMLHeadingElement>(null);
  const feedbackHeading = useRef<HTMLParagraphElement>(null);
  const pendingFocus = useRef<"stage" | "feedback" | null>(null);
  const id = useId();
  const [stage, setStage] = useState(resumeReview ? 3 : 0);
  const [choice, setChoice] = useState("");
  const [reason, setReason] = useState("");
  const [feedback, setFeedback] = useState(false);
  const [review, setReview] = useState(resumeReview ?? "");
  const [draft, setDraft] = useState(Boolean(resumeReview));
  const [verification, setVerification] = useState<"close" | "investigate" | null>(resumeReview ? "investigate" : null);
  const activities = q1?.activities ?? [
    {
      title: "A equipe foi ouvida. O que acontece agora?",
      context: "Uma equipe fictícia já tem um canal de sugestões. As pessoas dizem que raramente sabem o que acontece depois de enviar uma ideia.",
      question: "O que você faria primeiro?",
      options: [
        { id: "canal", text: "Propor um canal adicional.", result: "Um novo canal pode aumentar o volume de sugestões. A equipe ainda precisa saber quem dá retorno e quando." },
        { id: "divulgar", text: "Sugerir a divulgação imediata das decisões já tomadas.", result: "Divulgar o que já foi decidido ajuda a informar. As sugestões pendentes ainda precisam de responsável e prazo." },
        { id: "pactuar", text: profile.decision, result: "A equipe passa a ter um encaminhamento compreensível e um momento para verificar se houve retorno." },
      ],
      reasons: ["As sugestões chegam, mas falta retorno.", "O principal problema é a falta de um canal."],
      best: "pactuar", bestReason: "0",
      limit: "Confirme com a equipe se o acordo foi cumprido e se a devolutiva esclareceu o destino das sugestões.",
    },
    {
      title: "E se a equipe tiver receio de se expor?",
      context: "Em outra equipe fictícia, as pessoas evitam o canal por medo de serem identificadas. A liderança imediata recebe as sugestões, mas precisa do apoio do RH para mudar como elas são encaminhadas.",
      question: "Como você ajustaria sua decisão?",
      options: [
        { id: "prazo", text: "Repetir o acordo de prazo de resposta da equipe anterior.", result: "O prazo ajuda depois que a contribuição chega. O receio de exposição continua sendo uma barreira para participar." },
        { id: "escuta", text: profile.transfer, result: "A decisão trata do receio de exposição e preserva a escolha de participar. Combine com o RH quem recebe a contribuição, quem pode agir e quais limites precisam ser explicados antes da escuta." },
      ],
      reasons: ["A principal barreira é o receio de exposição.", "A principal barreira continua sendo o prazo de resposta."],
      best: "escuta", bestReason: "0",
      limit: "Verifique se o canal e seus limites são compreendidos. Volume de contribuições, sozinho, é insuficiente para avaliar segurança.",
    },
    {
      title: "Arena de Evidências",
      context: "Compare duas interpretações antes de usar um estudo para justificar uma ação.",
      question: "Qual afirmação você apresentaria à equipe?",
      options: [
        { id: "causa", text: "Criar um canal de sugestões melhora a segurança psicológica.", result: "O artigo citado não testou a criação de canais. A afirmação atribui um efeito que o estudo não mediu." },
        { id: "associacao", text: "No contexto estudado, segurança psicológica se associou a comportamentos de aprendizagem em equipe.", result: "A afirmação mantém o alcance do estudo. O desenho do canal é uma hipótese de intervenção a acompanhar no contexto da equipe." },
      ],
      reasons: ["O estudo observou uma associação no contexto analisado.", "O estudo comparou diferentes tipos de canal de sugestões."],
      best: "associacao", bestReason: "0",
      limit: "Ao apresentar a proposta, diga o que veio da pesquisa e o que é uma adaptação para a equipe fictícia.",
    },
  ];
  const activity = activities[stage];
  const selected = activity?.options.find((option) => option.id === choice);
  const actionFits = choice === activity?.best;
  const reasonFits = reason === activity?.bestReason;
  const supported = actionFits && reasonFits;
  const comparison = transferComparison[lens];

  useLayoutEffect(() => {
    if (pendingFocus.current === "stage") heading.current?.focus();
    if (pendingFocus.current === "feedback") feedbackHeading.current?.focus();
    pendingFocus.current = null;
  }, [stage, feedback]);

  function move(next: number) {
    pendingFocus.current = "stage";
    setStage(next);
    setChoice("");
    setReason("");
    setFeedback(false);
  }

  return (
    <article aria-labelledby={id} className="min-w-0 space-y-5 rounded-3xl border border-primary/30 bg-card p-4 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" className={secondary} onClick={onBack}>{backLabel}</button>
        <span className="text-sm text-muted-foreground">{lens.toUpperCase()} · {profile.label} · Caso fictício</span>
      </div>
      <header className="space-y-2 border-b border-border pb-4">
        <p className="text-xs font-medium text-muted-foreground">Etapa {stage + 1} de {activities.length + 1} · {["Decidir", "Aplicar a outro caso", "Interpretar a evidência", "Planejar a prática"][stage]}</p>
        <p className="flex items-center gap-2 text-sm font-semibold text-primary"><Compass aria-hidden="true" className="size-5" /> Laboratório de Decisões</p>
        <h2 ref={heading} id={id} tabIndex={-1} className="font-serif text-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary sm:text-3xl">{activity?.title ?? "Estúdio de Intervenções"}</h2>
        {activity && stage !== 0 && <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">{activity.context}</p>}
        {stage === 0 && <AcademyLearningHero lens={lens} role={role} />}
        {stage === 0 && rehearsal}
      </header>
      {activity ? (
        <>
          {stage === 2 && arenaEvidence}
          {!feedback ? (
            <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); pendingFocus.current = "feedback"; setFeedback(true); }}>
              <fieldset className="grid gap-2">
                <legend className="mb-2 font-semibold">{activity.question}</legend>
                {activity.options.map((option) => (
                  <label key={option.id} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-border bg-background p-3 text-sm leading-relaxed has-[:checked]:border-primary has-[:checked]:bg-primary/10 focus-within:outline focus-within:outline-2 focus-within:outline-primary">
                    <input className="mt-1 shrink-0 accent-primary" type="radio" name={id + "-choice"} value={option.id} checked={choice === option.id} onChange={() => { setChoice(option.id); setReason(""); }} />
                    {option.text}
                  </label>
                ))}
              </fieldset>
              {choice && (
                <fieldset className="grid gap-2 rounded-2xl border border-primary/25 bg-primary/5 p-3 sm:p-4">
                  <legend className="px-2 text-sm font-semibold">O que pesou na sua escolha?</legend>
                  {activity.reasons.map((item, index) => (
                    <label key={item} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-border bg-background p-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/10 focus-within:outline focus-within:outline-2 focus-within:outline-primary">
                      <input type="radio" name={id + "-reason"} value={index} checked={reason === String(index)} onChange={() => setReason(String(index))} className="mt-1 shrink-0 accent-primary" />
                      {item}
                    </label>
                  ))}
                </fieldset>
              )}

              <button className={primary} disabled={!choice || !reason}>Ver devolutiva <ArrowRight aria-hidden="true" className="size-4" /></button>
            </form>
          ) : (
            <>
              <div role="status" className="space-y-3">
                <p tabIndex={-1} ref={feedbackHeading} className="font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{supported ? "Sua decisão considera a informação central do caso." : "Reveja a relação entre sua escolha e a informação disponível."}</p>
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-primary/30 bg-primary/5 p-4"><h3 className="flex gap-2 font-semibold"><Compass aria-hidden="true" className="size-5 shrink-0 text-primary" /> Sua ação</h3><p className="mt-2 text-sm leading-relaxed">{actionFits ? "O encaminhamento é adequado ao caso. " : ""}{selected?.result}</p></div>
                                    <div className="rounded-xl border border-border bg-background p-4">
                    <h3 className="flex gap-2 font-semibold"><BookOpen aria-hidden="true" className="size-5 shrink-0 text-primary" /> Seu raciocínio</h3>
                    <p className="mt-2 text-sm leading-relaxed">{reasonFits ? "Você identificou a informação central. " : "Reconsidere sua justificativa. A pista central é esta: "}{activity.reasons[Number(activity.bestReason)]}</p>
                  </div>
                  <div className="rounded-xl border border-border bg-background p-4 md:col-span-2"><h3 className="flex gap-2 font-semibold"><Scale aria-hidden="true" className="size-5 shrink-0 text-primary" /> O que ainda precisa ser verificado</h3><p className="mt-2 text-sm leading-relaxed">{activity.limit}</p></div>
                </div>
              </div>
              {stage === 1 && supported && (
                <section aria-labelledby={id + "-case-comparison"} className="space-y-3 rounded-2xl border border-primary/30 bg-primary/5 p-4">
                  <h3 id={id + "-case-comparison"} className="flex items-center gap-2 font-serif text-lg"><GitCompareArrows aria-hidden="true" className="size-5 shrink-0 text-primary" /> O que mudou entre os casos?</h3>
                  <dl className="grid gap-2 text-sm sm:grid-cols-2">
                    <div className="rounded-xl border border-border bg-card p-3"><dt className="font-semibold">Primeiro caso</dt><dd className="mt-1 leading-relaxed">{comparison.first}</dd></div>
                    <div className="rounded-xl border border-border bg-card p-3"><dt className="font-semibold">Segundo caso</dt><dd className="mt-1 leading-relaxed">{comparison.second}</dd></div>
                  </dl>
                  <p className="text-sm leading-relaxed"><strong>Para levar a outro contexto.</strong> {comparison.principle}</p>
                </section>
              )}
              {stage !== 2 && evidence}
              <div className="flex flex-wrap gap-2">
                <button type="button" className={secondary} onClick={() => move(stage)}>Tentar outra decisão</button>
                <button type="button" className={primary} disabled={!supported} onClick={() => move(stage + 1)}>{["Resolver outro caso", "Abrir Arena de Evidências", "Abrir Estúdio de Intervenções"][stage]} <ArrowRight aria-hidden="true" className="size-4" /></button>
              </div>
            </>
          )}
        </>
      ) : (
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-muted-foreground">Retome o primeiro caso e monte uma proposta de prática. Esta minuta fica nesta atividade fictícia.</p>
          <dl className="grid gap-3 text-sm sm:grid-cols-2 [&>div]:rounded-xl [&>div]:border [&>div]:border-border [&>div]:p-3 [&_dt]:font-semibold [&_dd]:mt-1">
            <div><dt>Prioridade</dt><dd>{priority}</dd></div>
            <div><dt>Prática proposta</dt><dd>{profile.decision}</dd></div>
            <div><dt>Responsável pela prática</dt><dd>{profile.owner}</dd></div>
            <div><dt>Como verificar a execução</dt><dd>{profile.indicator}.</dd></div>
            <div><dt>Que mudança observar</dt><dd>{lens === "q1" ? "Confirme com a equipe se os conflitos de prazo diminuíram e se a carga não passou para outro turno." : "Pergunte à equipe se ficou claro o destino das sugestões e quais pendências ainda precisam de retorno."}</dd></div>
            <div><dt>Como dar retorno</dt><dd>{lens === "q1" ? "Compartilhe com a equipe o ajuste, o que será verificado e como ela pode sinalizar dificuldades." : "Informe o que foi encaminhado, quem decide e quando haverá uma atualização."}</dd></div>
          </dl>
          <label className="block max-w-xl space-y-1 text-sm font-semibold">
            <span>Quando você revisaria a proposta?</span>
            <select value={review} onChange={(event) => { setReview(event.target.value); setDraft(false); setVerification(null); }} className="min-h-11 w-full rounded-xl border border-border bg-background p-2 text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
              <option value="">Escolha um ponto de revisão</option>
              {resumeReview && !reviewPoints.includes(resumeReview) && <option value={resumeReview}>{resumeReview}</option>}
              {reviewPoints.map((point) => <option key={point}>{point}</option>)}
            </select>
          </label>
          <button type="button" className={primary} disabled={!review} onClick={() => setDraft(true)}><ClipboardList aria-hidden="true" className="size-4" /> Conferir minuta</button>
          {draft && <div role="status" className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm"><p className="flex gap-2 font-semibold"><BookOpen aria-hidden="true" className="size-4 text-primary" /> Minuta da simulação pronta</p><p className="mt-2">Revisão: {review}.</p></div>}
          {draft && (
            <fieldset className="grid gap-2 rounded-2xl border border-primary/25 bg-background p-4 sm:grid-cols-2">
              <legend className="px-2 font-semibold">A medida foi executada. E agora?</legend>
              <p className="text-sm text-muted-foreground sm:col-span-2">{lens === "q1"
                ? "As prioridades foram revistas, mas a equipe ainda relata colisões de prazo."
                : "A primeira devolutiva foi enviada, mas parte da equipe ainda não sabe quem decide."}</p>
              <button type="button" aria-pressed={verification === "close"} className={secondary + " justify-center text-center aria-pressed:border-primary aria-pressed:bg-primary/10"} onClick={() => setVerification("close")}>
                Encerrar com o registro de execução
              </button>
              <button type="button" aria-pressed={verification === "investigate"} className={secondary + " justify-center text-center aria-pressed:border-primary aria-pressed:bg-primary/10"} onClick={() => {
                setVerification("investigate");
                onComplete?.();
              }}>
                Ouvir a equipe e revisar a medida
              </button>
              <div aria-live="polite" className="text-sm leading-relaxed sm:col-span-2">
                {verification === "close" && <p className="rounded-xl border border-border p-3">O registro confirma que a ação aconteceu. O relato da equipe indica que o problema ainda precisa ser investigado antes de encerrar.</p>}
                {verification === "investigate" && <p className="rounded-xl border border-primary/30 bg-primary/5 p-3">{lens === "q1"
                  ? "Confira em quais horários os prazos ainda competem, ajuste a medida com a equipe e combine uma nova verificação."
                  : "Descubra onde o encaminhamento ficou confuso, esclareça quem decide e combine quando a equipe receberá outro retorno."}</p>}
              </div>
            </fieldset>
          )}
          {draft && verification === "investigate" && onComplete && (
            <p className="text-sm text-muted-foreground">Etapa praticada na trilha. A proposta segue como exercício fictício.</p>
          )}
          {draft && verification === "investigate" && onDraft && (
            <section aria-labelledby={id + "-proposal"} className="space-y-3 rounded-2xl border border-primary/30 bg-primary/5 p-4">
              <h3 id={id + "-proposal"} className="flex items-center gap-2 font-serif text-lg"><ClipboardList aria-hidden="true" className="size-5 shrink-0 text-primary" /> Prepare o próximo passo</h3>
              <p className="text-sm leading-relaxed">{role === "sst"
                ? "Revise a condição de trabalho a investigar e o que a equipe observaria após o teste."
                : "Revise o teste proposto e combine quem acompanha e o que observar no retorno à equipe."}</p>
              <dl className="text-sm"><dt className="font-semibold">Momento de revisão</dt><dd>{review}</dd></dl>
              <button type="button" className={primary} onClick={(event) => onDraft(review, event.currentTarget)}>Revisar minuta no Agir <ArrowRight aria-hidden="true" className="size-4 shrink-0" /></button>
            </section>
          )}
          {showRecognition && <LabRecognition lens={lens} completedCount={verification === "investigate" ? 4 : 3} />}
          {draft && verification === "investigate" && onNext && (
            <aside className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary/5 p-4">
              <div className="min-w-0">
                <h3 className="font-semibold">{lens === "q1" ? "Pratique a devolutiva no Q2" : "Pratique as relações de trabalho no Q3"}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{lens === "q2" ? "Na próxima etapa, ensaie como confirmar prazos e próximos passos entre equipes." : role === "sst" ? "Escolha uma perspectiva de devolutiva no Q2. A prática de SST fica no Q1." : "Em um novo caso fictício, use o mesmo perfil para decidir como dar retorno à equipe."}</p>
              </div>
              <button type="button" className={primary} onClick={onNext}>{lens === "q1" ? "Continuar para o Q2" : "Continuar para o Q3"} <ArrowRight aria-hidden="true" className="size-4 shrink-0" /></button>
            </aside>
          )}
          {draft && verification === "investigate" && recall && (
            <details className="rounded-xl border border-border bg-background p-3">
              <summary className="min-h-11 cursor-pointer rounded-lg py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">Revisar o que aprendi</summary>
              <div className="mt-2">{recall}</div>
            </details>
          )}
        </div>
      )}
    </article>
  );
}

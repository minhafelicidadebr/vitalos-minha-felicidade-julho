import { useCallback, useEffect, useId, useRef, useState } from "react";
import { PracticeContribution } from "@/app/game/ChallengePanel";
import { AcademyEditorialHeader } from "./AcademyEditorialHeader";
import { ArrowRight, BookOpen, CheckCircle2, Leaf, Sprout, X } from "lucide-react";

import { initialSchedule, nextReviewDate, reviewCard } from "../../engine/learning/sm2-engine";

import { q1Cases, q1Practice, q1Evidence } from "./q1-learning-case-content";

import { q3Case } from "./q3-learning-case-content";

import { q4Case } from "./q4-learning-case-content";

import { Q5SynthesisCase, type Q5PracticeFollowUp } from "./Q5SynthesisCase";
import { DecisionLab, LabRecognition, labRecognitions, type LabLens, type LabRole } from "./DecisionLab";
import { FlorescerHistory } from "./FlorescerRecognition";
import { VoiceRehearsal } from "./VoiceRehearsal";
import { Q1LearningMatrix } from "./Q1LearningMatrix";
import { AcademyLearningHero } from "./DecisionLabIntro";
import { DemoAgirDraft, LabRecommendation, practiceOriginLabel, type PracticeOrigin, type RecommendationAvailability } from "./LabRecommendation";
import { PlaybookDriverCatalog } from "./PlaybookDriverCatalog";
import { FlorescerBenefits } from "./FlorescerBenefits";
import { employeeVoiceEvidence, nr1Guidance, workloadInterventionEvidence } from "./decision-lab-evidence";
import { PrivatePracticeCase, type PracticeCase } from "../../components/ivo/PrivatePracticeCase";

const q2Cases = {
  rh: {
    label: "RH",
    question: "Qual prioridade você propõe para a equipe?",
    choices: ["Pactuar um retorno para as dúvidas sobre prioridades.", "Usar a leitura coletiva para localizar quem avaliou mal."],
    feedback: ["Você escolheu uma condição de trabalho que a equipe pode revisar em conjunto.", "A leitura coletiva não identifica respondentes. Use a situação para discutir como o trabalho é organizado."],
    practice: "Combine com a liderança quem responde às dúvidas, por qual canal e quando a rotina será revisada.",
    recall: "Quais informações o RH deve pactuar antes de priorizar esta prática?",
    review: "Outra área relata dúvidas sobre prazos. O que você combina primeiro?",
    answers: ["Uma forma de encaminhar e responder às dúvidas.", "Uma lista de quem fez cada comentário."],
    reviewNote: "Uma devolutiva precisa de destino e prazo. O plano pode registrar o acordo coletivo sem identificar participantes.",
  },
  lideranca: {
    label: "Liderança",
    question: "Como você responde ao primeiro relato?",
    choices: ["Pedir que a equipe aguarde, sem combinar novo contato.", "Confirmar a dúvida, dizer quem decide e combinar retorno."],
    feedback: ["Sem um próximo contato, a equipe não sabe se a questão avançou. Combine quem responde e quando.", "A equipe agora sabe o que será encaminhado e quando terá retorno, inclusive se a decisão ainda estiver aberta."],
    practice: "Ensaie uma devolutiva curta: o que foi ouvido, o que está decidido e quando haverá nova atualização.",
    recall: "Quais três informações você pode incluir numa devolutiva quando a decisão ainda está em aberto?",
    review: "O prazo chegou e a decisão ainda está pendente. Qual devolutiva ajuda?",
    answers: ["Esperar a decisão final para falar com a equipe.", "Dizer o que falta e combinar a próxima atualização."],
    reviewNote: "A devolutiva pode informar uma pendência. Dê à equipe uma data ou condição clara para o próximo retorno.",
  },
  colaborador: {
    label: "Colaborador",
    question: "Você quer contribuir. Por onde começa?",
    choices: ["Levar uma sugestão de processo pelo canal adequado.", "Identificar colegas em uma discussão coletiva."],
    feedback: ["Você pode propor um ajuste concreto sem expor quem vivenciou a situação.", "A conversa coletiva pode tratar do processo sem citar pessoas. Use o canal adequado se precisar encaminhar uma situação específica."],
    practice: "Se quiser contribuir, formule um ajuste concreto: qual dúvida é recorrente e qual retorno ajudaria a equipe?",
    recall: "Como você reconhece que uma devolutiva trouxe um encaminhamento claro?",
    review: "Você recebeu uma devolutiva. O que indica um próximo passo claro?",
    answers: ["Ela explica o que será feito e quando haverá retorno.", "Ela agradece a participação sem indicar um encaminhamento."],
    reviewNote: "Um retorno útil ajuda você a entender o encaminhamento e quando haverá novidades.",
  },
} as const;

type CaseRole = keyof typeof q2Cases;
type CaseLens = "q1" | "q2" | "q3" | "q4";
const extendedCases = { q3: q3Case, q4: q4Case } as const;
const extendedPractice = {
  q3: {
    title: "PERMA · Engajamento em uma tarefa",
    example: {
      recall: "Pense em que condição ajudaria uma pessoa a se concentrar em uma tarefa sem acumular demandas.",
      situation: "Em uma equipe fictícia, interrupções frequentes dificultam concluir uma tarefa que exige atenção.",
      question: "Qual mudança a equipe pode experimentar e revisar?",
      options: [
        { label: "Combinar um período de concentração e uma via para urgências.", feedback: "Combine o horário e a via para urgências com quem depende da entrega. Depois, pergunte se foi possível manter a atenção e como ficaram as demandas do restante da equipe." },
        { label: "Usar o número de tarefas concluídas como medida de engajamento.", feedback: "A quantidade de entregas descreve produtividade. Pergunte também como a pessoa vivenciou a tarefa e quais condições ajudaram ou atrapalharam sua concentração." },
      ],
    },
    application: "O PERMA ajuda a situar o tema do engajamento. O período de concentração é uma proposta didática a experimentar e revisar com a equipe.",
  },
  q4: {
    title: "VIA · Curiosidade ou trabalho em equipe",
    example: {
      recall: "Lembre um comportamento observável que expresse curiosidade ou trabalho em equipe.",
      situation: "Em uma reunião fictícia, uma pessoa levanta uma dúvida e a equipe está prestes a decidir sem ouvi-la.",
      question: "Como a liderança pode oferecer uma oportunidade voluntária de prática?",
      options: [
        { label: "Oferecer opções, como fazer uma pergunta aberta ou convidar alguém a contribuir.", feedback: "Dê espaço para cada pessoa escolher se e como quer praticar. Depois, observe se houve oportunidade de participação." },
        { label: "Distribuir tarefas conforme as forças que você atribui às pessoas.", feedback: "Convide a pessoa a escolher o comportamento que deseja praticar. A vivência de uma reunião é insuficiente para atribuir um perfil pessoal." },
      ],
    },
    application: "A classificação oferece vocabulário para escolher comportamentos. A atividade preserva a escolha individual e dispensa a exposição de resultados pessoais.",
  },
} satisfies Record<"q3" | "q4", { title: string; example: PracticeCase; application: string }>;
const practiceObservation = {
  q3: {
    rh: "Na próxima entrega compartilhada, pergunte aos dois times onde a informação se perdeu e se o acordo ajudou a esclarecer o encaminhamento.",
    lideranca: "Ao repassar a tarefa, verifique se quem recebe consegue explicar o próximo passo e o prazo com as próprias palavras.",
    colaborador: "Antes de começar, confirme com quem enviou a tarefa qual é o próximo passo e qual prazo vale.",
  },
  q4: {
    rh: "Observe se a atividade ofereceu escolha voluntária e exemplos de ações. Use a experiência para ajustar o convite.",
    lideranca: "Pergunte se as pessoas tiveram espaço para escolher e experimentar um comportamento. Registre apenas ajustes na dinâmica da equipe.",
    colaborador: "Depois da atividade, relembre em particular se conseguiu praticar o comportamento escolhido e em qual situação ele foi útil.",
  },
} satisfies Record<"q3" | "q4", Record<CaseRole, string>>;
const steps = [
  { name: "Germinar", action: "Entender", Icon: Sprout },
  { name: "Crescer", action: "Ensaiar", Icon: BookOpen },
  { name: "Fortalecer", action: "Aplicar", Icon: Leaf },
  { name: "Florescer", action: "Rever", Icon: CheckCircle2 },
] as const;
const actionClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary disabled:opacity-50";
const secondaryClass = "inline-flex min-h-11 items-center rounded-xl px-3 py-2 text-sm font-medium underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";

const q2Practice = {
  rh: { actions: ["Pactuar quem responde às dúvidas", "Combinar um prazo de devolutiva com a liderança"], moments: ["Na próxima conversa com a liderança", "Na próxima revisão de prioridades"] },
  lideranca: { actions: ["Confirmar uma dúvida e indicar quem decide", "Dar retorno sobre uma decisão ainda pendente"], moments: ["Na próxima reunião da equipe", "No próximo retorno combinado"] },
  colaborador: { actions: ["Sugerir um ajuste de processo pelo canal da equipe", "Consultar a devolutiva para identificar o próximo passo"], moments: ["Quando o canal da equipe estiver aberto", "Ao receber a próxima devolutiva"] },
} as const;

const q2Evidence = {
  title: "Segurança psicológica e aprendizagem em equipe",
  citation: "Amy Edmondson, 1999 · Administrative Science Quarterly · 51 equipes de uma empresa industrial",
  investigated: "Se a percepção de que é seguro assumir riscos interpessoais na equipe, como fazer perguntas ou admitir dúvidas, se relaciona com comportamentos de aprendizagem no trabalho.",
  observed: "Equipes com maior segurança psicológica apresentaram mais comportamentos de aprendizagem no contexto estudado.",
  limits: "O estudo observou uma associação. Os roteiros de devolutiva e os canais do exercício são propostas práticas que não foram testadas nesse artigo.",
  url: "https://doi.org/10.2307/2666999",
};

const evidenceByLens = { q1: q1Evidence, q2: q2Evidence, q3: q3Case.evidence, q4: q4Case.evidence };

function VoiceEvidenceComparison() {
  return <details className="rounded-2xl border border-primary/35 bg-card p-4 text-sm">
    <summary className="min-h-11 cursor-pointer py-2 font-serif text-xl text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">Mesa de Evidências · Escuta e devolutiva</summary>
    <p className="mb-3 text-muted-foreground">Compare o que cada estudo ajuda a investigar antes de escolher sua resposta na Arena.</p>
    <div className="grid gap-3 sm:grid-cols-2">
      {[q2Evidence, employeeVoiceEvidence].map((study) => <article key={study.url} className="min-w-0 space-y-2 rounded-xl border border-border bg-background p-3">
        <h4 className="font-serif text-lg">{study.title}</h4>
        <dl className="space-y-2 [&_dt]:font-semibold">
          <div><dt>Pergunta do estudo</dt><dd>{study.investigated}</dd></div>
          <div><dt>O que foi observado</dt><dd>{study.observed}</dd></div>
          <div><dt>Limites para este caso</dt><dd>{study.limits}</dd></div>
        </dl>
        <a href={study.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-semibold text-primary underline" aria-label={`Consultar estudo original sobre ${study.title.toLocaleLowerCase("pt-BR")}`}>Consultar estudo original</a>
      </article>)}
    </div>
    <div className="mt-3 rounded-xl bg-primary/5 p-3">
      <p className="font-semibold">O que observar na sua equipe?</p>
      <p>Escute se as pessoas se sentem à vontade para falar e acompanhe se as contribuições recebem encaminhamento. São duas perguntas diferentes para levar à prática.</p>
    </div>
  </details>;
}
const applications: Record<CaseLens, string> = {
  q1: "O exercício ajuda a identificar um conflito de volume, prazo e recursos e a escolher como encaminhá-lo.",
  q2: "O exercício ensaia como escutar, dar retorno e explicar à equipe o que será feito.",
  q3: "O exercício usa relações como tema para praticar como duas equipes confirmam o entendimento de uma entrega.",
  q4: "O exercício convida a escolher uma força e convertê-la em um comportamento voluntário e observável.",
};

function EvidenceReference({ lens, application, label, reference, guidance = false }: { lens: CaseLens; application: string; label: string; reference?: typeof q2Evidence; guidance?: boolean }) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const source = reference ?? evidenceByLens[lens];
  return (
    <>
      <button ref={trigger} type="button" aria-haspopup="dialog" className={secondaryClass} onClick={() => dialog.current?.showModal()}>
        <BookOpen aria-hidden="true" className="mr-2 size-4 shrink-0" /> {label}
      </button>
      <dialog ref={dialog} aria-labelledby={id} onClose={() => trigger.current?.focus()} className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-0 text-foreground shadow-xl backdrop:bg-black/60">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-border bg-card p-4 sm:p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">{guidance ? "Orientação oficial" : "Evidência do exercício"}</p>
            <h3 id={id} className="mt-1 font-serif text-2xl">{source.title}</h3>
          </div>
          <form method="dialog" className="shrink-0">
            <button type="submit" aria-label="Fechar evidência" title="Fechar evidência" className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-background text-foreground hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><X aria-hidden="true" className="size-5" /></button>
          </form>
        </div>
        <div className="space-y-4 p-4 sm:p-6">
          <p className="text-sm text-muted-foreground">{source.citation}</p>
          <dl className="grid gap-3 text-sm leading-relaxed sm:grid-cols-2 [&>div]:rounded-xl [&>div]:border [&>div]:border-border [&>div]:p-3">
            <div><dt className="flex items-center gap-2 font-semibold"><BookOpen aria-hidden="true" className="size-4 text-primary" /> {guidance ? "O que a orientação aborda" : "O que investigou"}</dt><dd className="mt-1">{source.investigated}</dd></div>
            <div><dt className="flex items-center gap-2 font-semibold"><CheckCircle2 aria-hidden="true" className="size-4 text-primary" /> {guidance ? "O que orienta" : lens === "q4" ? "O que propõe" : "O que observou"}</dt><dd className="mt-1">{source.observed}</dd></div>
            <div><dt className="flex items-center gap-2 font-semibold"><Sprout aria-hidden="true" className="size-4 text-primary" /> Como usamos no exercício</dt><dd className="mt-1">{application}</dd></div>
            <div><dt className="flex items-center gap-2 font-semibold"><Leaf aria-hidden="true" className="size-4 text-primary" /> Limites da evidência</dt><dd className="mt-1">{source.limits}</dd></div>
          </dl>
          <a href={source.url} target="_blank" rel="noopener noreferrer" className={actionClass}>{guidance ? "Consultar orientação do MTE" : lens === "q4" ? "Consultar publicação original" : "Abrir artigo original"} <ArrowRight aria-hidden="true" className="size-4" /></a>
        </div>
      </dialog>
    </>
  );
}

const legacyReviewKey = "vitalos:academia:q2:review:v1";
const reviewKey = (lens: CaseLens, role: LabRole) => "vitalos:academia:" + lens + ":review:v2:" + role;
type SavedReview = { dueAt: string; schedule: ReturnType<typeof initialSchedule>; nextVariant?: number };
const recallGrades = [
  { label: "Ainda não lembrei", quality: 1 },
  { label: "Lembrei com esforço", quality: 3 },
  { label: "Lembrei com clareza", quality: 5 },
] as const;

function readReview(lens: CaseLens, role: LabRole): SavedReview | null {
  try {
    const raw = localStorage.getItem(reviewKey(lens, role));
    if (raw) {
      const value = JSON.parse(raw) as SavedReview;
      const { schedule } = value;
      if (Number.isFinite(Date.parse(value.dueAt)) &&
          Number.isSafeInteger(schedule.repetition) && schedule.repetition >= 0 &&
          Number.isFinite(schedule.easiness) && schedule.easiness >= 1.3 && schedule.easiness <= 10 &&
          Number.isSafeInteger(schedule.intervalDays) && schedule.intervalDays >= 0 &&
          Number.isSafeInteger(schedule.lapses) && schedule.lapses >= 0) return value;
    }
    const legacy = lens === "q2" && role === "rh" ? localStorage.getItem(legacyReviewKey) : null;
    if (legacy && Number.isFinite(Date.parse(legacy))) {
      return { dueAt: legacy, schedule: reviewCard(initialSchedule(), 4) };
    }
  } catch {
    return null;
  }
  return null;
}

const managementRecall = {
  q1: { label: "Gestão", recall: "A equipe recebeu duas entregas críticas no mesmo horário. Que decisão cabe à gestão e como ela verifica se ajudou?", reviewNote: "Revise metas, capacidade e recursos com a equipe e SST. Confira se a medida foi executada e se os conflitos de prazo diminuíram sem transferir a pressão para outro turno." },
  q2: { label: "Gestão", recall: "Uma sugestão da equipe depende de duas áreas e ainda está pendente. Como você garante um retorno?", reviewNote: "Defina quem decide, quem acompanha e quando haverá atualização. Confira com a equipe se ela entendeu o encaminhamento e como acompanhar a resposta." },
};
const sstRecall = {
  label: "SST",
  recall: "Que evidências você reuniria para investigar a pressão de tempo nos horários críticos?",
  reviewNote: "Cruze observação da atividade e escuta com dados sobre tarefas, prazos, recursos e controles. Planeje com a equipe como verificar se os ajustes reduziram a pressão.",
};

const reviewScenarios: Record<CaseLens, string> = {
  q1: "Na troca de turno, os pedidos se acumulam e a equipe relata pouca cobertura. Como você aplica o que aprendeu para investigar a situação conforme seu papel?",
  q2: "O prazo de retorno chegou e a decisão ainda depende de outra área. O que cabe ao seu papel para que a equipe acompanhe o encaminhamento?",
  q3: "Duas equipes receberam instruções diferentes sobre o prazo de uma entrega. Como você ajuda a restabelecer um entendimento comum?",
  q4: "Em uma reunião apressada, alguém quer praticar uma força sem compartilhar seu perfil. Como você preserva essa escolha?",
};

const reviewCompetencies: Record<CaseLens, string> = {
  q1: "Investigar demandas e condições de trabalho",
  q2: "Organizar a escuta e dar retorno à equipe",
  q3: "Confirmar o entendimento entre equipes",
  q4: "Praticar forças de caráter de forma voluntária",
};

const reviewApplications = {
  q1: [
    { question: reviewScenarios.q1, answer: "Aprofunde com quem trabalha no horário crítico. Levante volume, cobertura e apoio antes de propor um ajuste e combine como observar o resultado.", source: workloadInterventionEvidence },
    { question: "Os prazos foram reorganizados, mas outro turno passou a acumular pedidos. O que você precisa conferir antes de manter a medida?", answer: "Observe como a carga se distribuiu antes e depois da mudança. Ouça os dois turnos e reveja prazos, capacidade e apoio com a equipe.", source: workloadInterventionEvidence },
  ],
  q2: [
    { question: reviewScenarios.q2, answer: "Explique o que segue pendente, quem pode decidir e quando haverá nova atualização. Se estiver na equipe, use o canal combinado para pedir clareza.", source: employeeVoiceEvidence },
    { question: "A equipe recebe avisos sobre decisões prontas, mas não sabe onde encaminhar uma contribuição. O que vale esclarecer primeiro?", answer: "Confirme qual canal recebe a contribuição, quem a acompanha e de que forma a equipe consegue verificar seu encaminhamento.", source: employeeVoiceEvidence },
  ],
  q3: [
    { question: reviewScenarios.q3, answer: "Explicite a divergência e confirme com as duas equipes o prazo, o responsável e o próximo passo.", source: q3Case.evidence },
    { question: "Uma tarefa mudou de prioridade depois do repasse. Como conferir se a atualização chegou a quem vai executar?", answer: "Envie a mudança pelo canal combinado e peça que quem recebe confirme em palavras próprias o que mudou e qual será o próximo passo.", source: q3Case.evidence },
  ],
  q4: [
    { question: reviewScenarios.q4, answer: "Ofereça exemplos de comportamentos e deixe a escolha com a pessoa. Ela pode refletir em particular sobre o que experimentou.", source: q4Case.evidence },
    { question: "Uma pessoa quer praticar curiosidade em uma reunião, mas prefere começar observando. O que a equipe pode oferecer?", answer: "Respeite o tempo da pessoa. Ofereça uma escolha concreta, como fazer uma pergunta aberta quando se sentir à vontade.", source: q4Case.evidence },
  ],
} as const;

const roleReviewApplications = {
  q1: {
    sst: {
      question: "A escala mudou e a fila diminuiu de manhã, mas aumentou na troca de turno da tarde. Como SST verificaria se o ajuste funcionou?",
      answer: "Observe a atividade nos dois horários e ouça quem executa as tarefas. Compare volume, cobertura e repasses antes de decidir com a equipe se o controle precisa de ajuste.",
      source: workloadInterventionEvidence,
      limit: "Use o estudo para discutir demandas e apoio. A distribuição da carga entre os turnos precisa ser verificada neste cenário.",
    },
  },
  q2: {
    lideranca: {
      question: "O prazo de retorno chegou. A equipe ainda teme se expor, e só o RH pode mudar o canal. Que retorno cabe à liderança hoje?",
      answer: "Dê uma atualização coletiva sem identificar quem falou, diga o que depende do RH e marque o próximo retorno. Antes de convidar novas contribuições, esclareça com o RH como elas serão tratadas.",
      source: employeeVoiceEvidence,
      limit: "O estudo ajuda a examinar como contribuições chegam a quem decide. O prazo e o formato de retorno são escolhas a testar com a equipe.",
    },
  },
};

function getReviewVariant(saved: SavedReview | null) {
  if (!saved) return 0;
  if (saved.nextVariant === 0 || saved.nextVariant === 1 || saved.nextVariant === 2) return saved.nextVariant;
  return (saved.schedule.repetition % 3 + saved.schedule.lapses % 3) % 3;
}

function scheduleLeadershipRehearsalReview(onSave: () => void) {
  const existing = readReview("q2", "lideranca");
  const due = existing ? new Date(existing.dueAt) : nextReviewDate(new Date(), 1);
  try {
    if (!existing) {
      const review: SavedReview = { dueAt: due.toISOString(), schedule: initialSchedule(), nextVariant: 1 };
      localStorage.setItem(reviewKey("q2", "lideranca"), JSON.stringify(review));
    }
    onSave();
    return due.getTime() <= Date.now()
      ? "Você já tem uma revisão disponível em Meu aprendizado."
      : `Revisão disponível em Meu aprendizado a partir de ${due.toLocaleDateString("pt-BR")}.`;
  } catch {
    return "O navegador não permitiu salvar a revisão. Você ainda pode praticar nesta visita.";
  }
}

function Q2RecallCard({ lens, role, onSave }: { lens: CaseLens; role: LabRole; onSave: () => void }) {
  const answerId = useId();
  const scenario = role === "sst" ? sstRecall : role === "gestor"
    ? managementRecall[lens === "q1" ? "q1" : "q2"]
    : (lens === "q3" || lens === "q4" ? extendedCases[lens].cases : lens === "q1" ? q1Cases : q2Cases)[role];
  const [saved, setSaved] = useState(() => readReview(lens, role));
  const [variant] = useState(() => getReviewVariant(saved));
  const roleApplication = variant === 1
    ? lens === "q1" && role === "sst"
      ? roleReviewApplications.q1.sst
      : lens === "q2" && role === "lideranca"
        ? roleReviewApplications.q2.lideranca
        : undefined
    : undefined;
  const application = roleApplication ?? reviewApplications[lens][variant - 1];
  const [showAnswer, setShowAnswer] = useState(false);
  const [message, setMessage] = useState("");
  const due = saved ? new Date(saved.dueAt) : null;
  const canSchedule = !due || due.getTime() <= Date.now();

  function scheduleReview(quality: (typeof recallGrades)[number]["quality"]) {
    const schedule = reviewCard(saved?.schedule ?? initialSchedule(), quality);
    const next = nextReviewDate(new Date(), schedule.intervalDays);
    if (!Number.isFinite(next.getTime())) {
      setMessage("Não foi possível calcular uma nova data. Você ainda pode revisar agora.");
      return;
    }
    const value = { dueAt: next.toISOString(), schedule, nextVariant: (variant + 1) % 3 };
    try {
      localStorage.setItem(reviewKey(lens, role), JSON.stringify(value));
      setSaved(value);
      onSave();
      setMessage("Próxima revisão salva neste navegador.");
    } catch {
      setMessage("O navegador não permitiu salvar a data. Você ainda pode revisar agora.");
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border border-primary/30 bg-card p-4 sm:p-5">
      <h3 className="flex items-center gap-2 font-serif text-xl"><BookOpen aria-hidden="true" className="size-5 shrink-0 text-primary" /> Cartão de revisão · {scenario.label}</h3>
      {due && <p className="text-sm">{canSchedule ? "Revisão disponível desde " : "Próxima revisão em "}<time dateTime={due.toISOString()}>{due.toLocaleDateString("pt-BR")}</time>.</p>}
      <p className="rounded-lg border border-border bg-background p-3 text-sm"><strong>Competência:</strong> {reviewCompetencies[lens]}</p>
      {application && <p className="text-xs font-semibold text-primary">Aplique em outro cenário</p>}
      <p className="text-sm">{application?.question ?? scenario.recall} Tente formular sua resposta de memória.</p>
      <button type="button" className={secondaryClass} aria-expanded={showAnswer} aria-controls={answerId} onClick={() => setShowAnswer((value) => !value)}>{showAnswer ? "Ocultar resposta" : "Revelar resposta"}</button>
      <div id={answerId} hidden={!showAnswer} className="space-y-2 rounded-xl bg-primary/5 p-3 text-sm">
        {showAnswer && <>
          <p role="status">{application?.answer ?? scenario.reviewNote}</p>
          <EvidenceReference lens={lens} reference={application?.source} application={roleApplication?.limit ?? "Competência praticada: " + reviewCompetencies[lens] + ". " + applications[lens]} label="Ver fonte e limites da revisão" />
        </>}
      </div>
      {showAnswer && canSchedule && (
        <fieldset className="grid min-w-0 gap-2 sm:grid-cols-3">
          <legend className="mb-2 text-sm font-medium">Como foi lembrar?</legend>
          {recallGrades.map(({ label, quality }) => <button key={quality} type="button" className={actionClass} onClick={() => scheduleReview(quality)}>{label}</button>)}
        </fieldset>
      )}
      <p role="status" className="text-xs text-muted-foreground">{message || "O navegador guarda o calendário por perfil. Sua resposta fica só com você."}</p>
    </div>
  );
}

export function Q2LearningCase({ lens = "q2", initialRole = "rh", onRoleChange, onReviewSaved, onComplete }: { lens?: CaseLens; initialRole?: CaseRole; onRoleChange?: (role: CaseRole) => void; onReviewSaved?: () => void; onComplete?: () => void }) {
  const isQ1 = lens === "q1";
  const extended = lens === "q3" || lens === "q4" ? extendedCases[lens] : null;
  const cases = extended ? extended.cases : isQ1 ? q1Cases : q2Cases;
  const practiceOptions = extended ? extended.practice : isQ1 ? q1Practice : q2Practice;
  const id = useId();
  const title = useRef<HTMLHeadingElement>(null);
  const [role, setRole] = useState<CaseRole>(initialRole);
  const observation = lens === "q3" || lens === "q4" ? practiceObservation[lens][role] : null;
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [firstChoice, setFirstChoice] = useState<number | null>(null);
  const [practiceStatus, setPracticeStatus] = useState<"experimentar" | "observar">("observar");
  const [practiceAction, setPracticeAction] = useState("");
  const [practiceMoment, setPracticeMoment] = useState("");
  const [finished, setFinished] = useState(false);
  const [hasSavedReview, setHasSavedReview] = useState(false);
  useEffect(() => setHasSavedReview(Boolean(readReview(lens, role))), [lens, role]);
  const scenario = cases[role];
  const review = step === 3;
  const expected = role === "lideranca" ? 1 : 0;

  function goTo(next: number) {
    setChoice(null);
    setRevealed(false);
    if (next === 0 && step === 3) setFinished(true);
    if (next === 1 && step === 0) {
      setFinished(false);
      setPracticeAction("");
      setPracticeMoment("");
    }
    setStep(next);
    title.current?.focus();
  }

  return (
    <section aria-labelledby={id + "-title"} className="min-w-0 overflow-hidden rounded-3xl border border-primary/25 bg-card shadow-sm">
      <div className="bg-gradient-to-br from-primary/15 via-primary/5 to-card px-4 py-5 sm:px-7 sm:py-7">
        <p className="text-xs font-semibold uppercase tracking-widest text-foreground">{extended ? extended.label : isQ1 ? "Q1 · COPSOQ" : "Q2 · FIB-T"} · Caso fictício</p>
        <h2 id={id + "-title"} className="mt-2 max-w-2xl font-serif text-2xl leading-tight sm:text-4xl">{extended ? extended.title : isQ1 ? "Quando duas demandas disputam o mesmo tempo" : "Escutar, responder e comunicar o que mudou"}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{extended ? extended.description : isQ1 ? "Ensaie como tornar visível um conflito de prioridades e combinar um ajuste." : "Pratique uma decisão sobre a escuta da equipe e acompanhe como ela vira uma devolutiva."}</p>
        <ol aria-label="Etapas do caso" className="mt-5 grid grid-cols-2 gap-2 min-[480px]:grid-cols-4">
          {steps.map(({ name, action, Icon }, index) => (
            <li key={name} aria-current={index === step ? "step" : undefined} className={index === step ? "rounded-xl border-2 border-primary bg-card p-2.5" : "rounded-xl border-2 border-transparent bg-background/60 p-2.5"}>
              <Icon aria-hidden="true" className="mb-1 size-4 text-primary" />
              <span className="block text-sm font-semibold">{name}</span>
              <span className="text-xs text-muted-foreground">{action}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="space-y-4 p-4 sm:p-7">
        <h3 ref={title} tabIndex={-1} className="rounded-sm font-serif text-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary sm:text-2xl">
          {["A equipe levantou uma questão", scenario.question, "Escolha como praticar", scenario.review][step]}
        </h3>
        {step === 0 && (
          <>
            <p className="max-w-2xl text-sm leading-relaxed">{extended?.intro ?? (isQ1 ? "Duas entregas foram marcadas para o mesmo horário e exigem as mesmas pessoas. Escolha uma perspectiva para combinar um ajuste." : "Em uma conversa voluntária, a equipe conta que dúvidas sobre prioridades raramente recebem retorno. Escolha uma perspectiva para ensaiar o próximo passo.")}</p>
            <label className="block max-w-xs text-sm font-medium">
              Praticar como
              <select value={role} onChange={(event) => { const nextRole = event.target.value as CaseRole; setRole(nextRole); onRoleChange?.(nextRole); }} className="mt-1 block min-h-11 w-full rounded-xl border border-border bg-background px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                {Object.entries(cases).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}
              </select>
            </label>
            <button type="button" className={actionClass} onClick={() => { setFirstChoice(null); setPracticeStatus("observar"); goTo(1); }}>Começar o caso <ArrowRight aria-hidden="true" className="size-4" /></button>
            {(lens === "q3" || lens === "q4") && (
              <details className="rounded-xl border border-border bg-card p-3 text-sm">
                <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                  <BookOpen aria-hidden="true" className="size-4 shrink-0 text-primary" /> {extendedPractice[lens].title}
                </summary>
                <PrivatePracticeCase example={extendedPractice[lens].example} />
                <EvidenceReference lens={lens} application={extendedPractice[lens].application} label="Consultar a fonte da prática complementar" />
              </details>
            )}
          </>
        )}
        {(step === 1 || review) && (
          <>
            {review && <p className="text-sm text-muted-foreground">{practiceStatus === "experimentar" ? "Você escolheu experimentar a prática. Agora aplique o mesmo princípio em outra situação." : "Você escolheu observar primeiro. Use outro caso para procurar um encaminhamento claro."}</p>}
            {review && practiceStatus === "experimentar" && <p className="rounded-xl border border-primary/30 bg-primary/5 p-3 text-sm"><strong>Você escolheu:</strong> {practiceAction}. <strong>Momento:</strong> {practiceMoment}.</p>}
            {review && observation && <p className="rounded-xl border border-border bg-background p-3 text-sm"><strong>Na prática, observe:</strong> {observation}</p>}
            <fieldset disabled={revealed} className="min-w-0 space-y-2">
              <legend className="mb-2 text-sm font-medium">Escolha uma resposta</legend>
              {(review ? scenario.answers : scenario.choices).map((option, index) => (
                <label key={option} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-border px-3 py-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary">
                  <input type="radio" name={id + "-choice"} className="mt-0.5 shrink-0 accent-primary" checked={choice === index} onChange={() => setChoice(index)} />
                  <span>{option}</span>
                </label>
              ))}
            </fieldset>
            {revealed && choice !== null && (
              <div role="status" className="rounded-xl border border-primary/25 bg-primary/5 p-4 text-sm leading-relaxed motion-safe:animate-in motion-safe:fade-in">
                <p className="mb-1 font-semibold">{choice === expected ? "Escolha adequada ao caso" : "Vale reconsiderar"}</p>
                <p>{review ? scenario.reviewNote : scenario.feedback[choice]}</p>
                {review && firstChoice !== null && <p className="mt-2 text-muted-foreground">Na primeira situação você escolheu: {scenario.choices[firstChoice]}</p>}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {!revealed && <button type="button" disabled={choice === null} className={actionClass} onClick={() => { if (!review) setFirstChoice(choice);
                if (review && choice === expected) onComplete?.();
                setRevealed(true); }}>Ver consequência</button>}
              {revealed && <button type="button" className={secondaryClass} onClick={() => goTo(step)}>Tentar outra resposta</button>}
              {revealed && <button type="button" className={actionClass} onClick={() => goTo(review ? 0 : 2)}>{review ? "Voltar ao início" : "Ir para a prática"}</button>}
            </div>
          </>
        )}
        {revealed && (step === 1 || review) && <EvidenceReference lens={lens} application={review ? "O segundo cenário verifica se você consegue aplicar a ideia em outra situação. " + applications[lens] : scenario.practice} label="Ver fonte e aplicação no caso" />}
        {step === 2 && (
          <>
            <p className="max-w-2xl rounded-xl border border-border bg-background p-4 text-sm leading-relaxed">{scenario.practice}</p>
            <fieldset className="grid min-w-0 gap-3 sm:grid-cols-2">
              <legend className="mb-2 text-sm font-semibold">Monte um ensaio para o seu papel</legend>
              <label className="block min-w-0 text-sm font-medium">O que vou experimentar?
                <select value={practiceAction} onChange={(event) => setPracticeAction(event.target.value)} className="mt-1 block min-h-11 w-full min-w-0 rounded-xl border border-border bg-background px-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                  <option value="">Escolha uma ação</option>
                  {practiceOptions[role].actions.map((action) => <option key={action}>{action}</option>)}
                </select>
              </label>
              <label className="block min-w-0 text-sm font-medium">Em que momento?
                <select value={practiceMoment} onChange={(event) => setPracticeMoment(event.target.value)} className="mt-1 block min-h-11 w-full min-w-0 rounded-xl border border-border bg-background px-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                  <option value="">Escolha um momento</option>
                  {practiceOptions[role].moments.map((moment) => <option key={moment}>{moment}</option>)}
                </select>
              </label>
            </fieldset>
            {practiceAction && practiceMoment && (
              <p className="rounded-xl border border-primary/30 bg-primary/5 p-3 text-sm leading-relaxed">
                <strong>Seu roteiro:</strong> {practiceMoment}, vou {practiceAction.charAt(0).toLowerCase() + practiceAction.slice(1)}.
              </p>
            )}
            {observation && (
              <div className="space-y-2 rounded-xl border border-border bg-background p-4 text-sm leading-relaxed">
                <h4 className="font-semibold">O que observar depois</h4>
                <p>{observation}</p>
                <EvidenceReference lens={lens} application={scenario.practice} label="Ver fonte e aplicação no caso" />
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <button type="button" className={actionClass} disabled={!practiceAction || !practiceMoment} onClick={() => { setPracticeStatus("experimentar"); goTo(3); }}>Quero experimentar</button>
              <button type="button" className={secondaryClass} onClick={() => { setPracticeStatus("observar"); goTo(3); }}>Vou observar primeiro</button>
            </div>
          </>
        )}
        {((review && revealed) || (step === 0 && (finished || hasSavedReview))) && (
          <Q2RecallCard key={lens + role} lens={lens} role={role} onSave={() => { setHasSavedReview(true); onReviewSaved?.(); }} />
        )}
        <p className="text-xs leading-relaxed text-muted-foreground">Exercício de demonstração. Suas escolhas ficam nesta visita.</p>
      </div>
    </section>
  );
}


const caseChoices: ReadonlyArray<{ lens: CaseLens; label: string }> = [
  { lens: "q1", label: "Q1 · Demandas de trabalho" },
  { lens: "q2", label: "Q2 · Escuta e devolutiva" },
  { lens: "q3", label: "Q3 · Relações de trabalho" },
  { lens: "q4", label: "Q4 · Forças em ação" },
];

const allCaseChoices = [...caseChoices, { lens: "q5", label: "Q5 · Consolidar e decidir" } as const];

type TrailStage = (typeof allCaseChoices)[number]["lens"];
const trailProgressKey = "vitalos:academia:demo:practiced:v1";

function readPracticed(): TrailStage[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(trailProgressKey) ?? "[]");
    if (Array.isArray(saved)) return allCaseChoices.map(({ lens }) => lens).filter((lens) => saved.includes(lens));
  } catch {
    // A prática continua disponível nesta visita se o navegador bloquear o armazenamento.
  }
  return [];
}

const reviewRoles: ReadonlyArray<{ role: LabRole; label: string }> = [
  { role: "rh", label: "RH" },
  { role: "lideranca", label: "Liderança" },
  { role: "colaborador", label: "Colaborador" },
  { role: "gestor", label: "Gestão" },
  { role: "sst", label: "SST" },
];

function listSavedReviews() {
  return caseChoices.flatMap(({ lens, label }) => reviewRoles.flatMap(({ role, label: roleLabel }) => {
    if (role === "gestor" && lens !== "q1" && lens !== "q2") return [];
    if (role === "sst" && lens !== "q1") return [];
    const review = readReview(lens, role);
    return review ? [{ lens, label, role, roleLabel, dueAt: review.dueAt }] : [];
  })).sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt));
}

type ReviewEntry = ReturnType<typeof listSavedReviews>[number];

const evidenceTopics: Record<CaseLens, string> = {
  q1: "carga volume prazos demandas riscos psicossociais copsoq",
  q2: "escuta devolutiva voz segurança psicológica aprendizagem equipe fibt fib-t",
  q3: "relações colaboração florescimento perma",
  q4: "forças caráter curiosidade virtudes via via-t",
};

function normalizeEvidenceSearch(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

const evidenceType: Record<CaseLens, string> = {
  q1: "Adaptação brasileira de instrumento",
  q2: "Estudo com equipes",
  q3: "Desenvolvimento de instrumento",
  q4: "Manual de classificação",
};

const additionalEvidence = [
  { id: "q1-apoio-demandas", lens: "q1", source: workloadInterventionEvidence, topic: "apoio demandas crônicas intervenção bombeiros Ângelo Chambel", kind: "Estudo com grupo de comparação", application: "Compare o que mudou em apoio e em demandas antes de sugerir o que acompanhar." },
  { id: "q2-canais-escuta", lens: "q2", source: employeeVoiceEvidence, topic: "canais escuta encaminhamento voz Mowbray devolutiva encaminhamento", kind: "Estudo qualitativo", application: "Identifique quem recebe a contribuição e em que ponto o retorno pode se perder." },
] as const;

function AcademyEvidenceLibrary({ onOpenCase, onOpenLab }: { onOpenCase: (lens: CaseLens) => void; onOpenLab: (lens: LabLens, trigger: HTMLButtonElement) => void }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [lensFilter, setLensFilter] = useState<CaseLens | "all">("all");
  const queryField = useRef<HTMLInputElement>(null);
  const terms = normalizeEvidenceSearch(query).split(/[^a-z0-9]+/).filter(Boolean);
  const matches = caseChoices.filter(({ lens, label }) => {
    if (lensFilter !== "all" && lens !== lensFilter) return false;
    const source = evidenceByLens[lens];
    const text = normalizeEvidenceSearch([label, source.title, source.citation, source.url, evidenceType[lens], evidenceTopics[lens]].join(" "));
    return terms.every((term) => text.includes(term));
  });
  const additionalMatches = additionalEvidence.filter(({ lens, source, topic, kind }) => {
    if (lensFilter !== "all" && lens !== lensFilter) return false;
    const text = normalizeEvidenceSearch([lens, source.title, source.citation, source.url, topic, kind].join(" "));
    return terms.every((term) => text.includes(term));
  });
  const resultCount = matches.length + additionalMatches.length;

  return (
    <details className="rounded-2xl border border-primary/25 bg-card p-3 sm:p-4">
      <summary className="min-h-11 cursor-pointer rounded-lg px-1 py-2 font-serif text-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">Biblioteca de evidências</summary>
      <p className="mb-3 px-1 text-sm text-muted-foreground">Encontre as fontes usadas nos casos e na Arena. Confira o que cada estudo ajuda a interpretar e os limites para aplicá-lo.</p>
      <div role="search" aria-label="Buscar na biblioteca" className="mb-3 space-y-1 px-1">
        <label htmlFor={id} className="text-sm font-medium">Buscar por tema, autor ou caso</label>
        <div className="flex flex-wrap gap-2">
          <input ref={queryField} id={id} type="search" maxLength={120} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ex.: segurança psicológica" className="min-h-11 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" />
          {(query || lensFilter !== "all") && <button type="button" className={secondaryClass} onClick={() => { setQuery(""); setLensFilter("all"); queryField.current?.focus(); }}>Limpar busca</button>}
        </div>
        <label className="flex flex-wrap items-center gap-2 text-sm">
          Etapa da evidência
          <select value={lensFilter} onChange={(event) => setLensFilter(event.target.value as CaseLens | "all")} className="min-h-11 max-w-full rounded-xl border border-border bg-background px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
            <option value="all">Todas as etapas</option>
            {caseChoices.map(({ lens, label }) => <option key={lens} value={lens}>{label}</option>)}
          </select>
        </label>
        <p role="status" className="text-xs text-muted-foreground">{resultCount === 1 ? "1 fonte encontrada" : resultCount + " fontes encontradas"}</p>
      </div>
      {resultCount === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-3 text-sm">Nenhuma ficha corresponde à busca. Experimente limpar os filtros ou buscar outro tema, como <strong>relações</strong>.</p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {matches.map(({ lens, label }) => (
            <li key={lens} className="min-w-0 rounded-xl border border-border bg-background p-3">
              <p className="text-xs font-semibold text-primary">{label}</p>
              <h3 className="mt-1 text-sm font-semibold">{evidenceByLens[lens].title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{evidenceType[lens]}</p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{evidenceByLens[lens].citation}</p>
              <div className="mt-2 flex flex-wrap items-center gap-1">
                <EvidenceReference lens={lens} application={applications[lens]} label={"Consultar fonte de " + lens.toUpperCase()} />
                <button type="button" className={actionClass} onClick={() => onOpenCase(lens)}>Praticar {lens.toUpperCase()} <ArrowRight aria-hidden="true" className="size-4 shrink-0" /></button>
                {(lens === "q1" || lens === "q2") && <button type="button" className={secondaryClass} onClick={(event) => onOpenLab(lens, event.currentTarget)}>Praticar com esta evidência · {lens.toUpperCase()}</button>}
              </div>
            </li>
          ))}
          {additionalMatches.map(({ id: sourceId, lens, source, kind, application }) => (
            <li key={sourceId} className="min-w-0 space-y-2 rounded-xl border border-border bg-background p-3">
              <p className="text-xs font-semibold text-primary">{lens.toUpperCase()} · Arena de Evidências</p>
              <h3 className="text-sm font-semibold">{source.title}</h3>
              <p className="text-xs text-muted-foreground">{kind} · {source.citation}</p>
              <p className="text-xs leading-relaxed">{application}</p>
              <EvidenceReference lens={lens} application={application} reference={source} label="Ver achados e limites" />
              <button type="button" className={secondaryClass} onClick={(event) => onOpenLab(lens, event.currentTarget)}>Abrir missão que usa este estudo</button>
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}

const practiceOutcomes = [
  { id: "ainda-nao", label: "Ainda não tive oportunidade", guidance: "Escolha uma ocasião concreta para experimentar a prática. Pode ser uma conversa ou uma reunião que já esteja prevista." },
  { id: "experimentada", label: "Experimentei a prática", guidance: "Relembre o que você fez e o que observou. Pense em qual parte vale repetir em outra situação." },
  { id: "ajustar", label: "Quero ajustar antes de tentar de novo", guidance: "Mude um detalhe de cada vez. Você pode ajustar o momento, o canal ou a forma de fazer a pergunta." },
] as const;

const practiceNotes = {
  tried: ["Combinei o próximo passo", "Fiz uma pergunta de esclarecimento", "Observei como a rotina acontece"],
  observed: ["Ficou claro quem acompanha", "Ainda há um impedimento", "Preciso observar outra vez"],
  adjust: ["Rever o momento", "Esclarecer o encaminhamento", "Manter e voltar a observar"],
} as const;
type PracticeNote = Record<keyof typeof practiceNotes, string>;
const emptyPracticeNote: PracticeNote = { tried: "", observed: "", adjust: "" };
const practiceNoteFields = [
  ["tried", "O que experimentei"],
  ["observed", "O que observei"],
  ["adjust", "O que ajustaria"],
] as const;
const diaryPrompt: Record<CaseLens, string> = {
  q1: "Observe em que horário ou situação a demanda excede os recursos disponíveis.",
  q2: "Observe se a equipe consegue dizer quem acompanha a contribuição e quando haverá retorno.",
  q3: "Observe se quem recebe a tarefa consegue confirmar o prazo e o próximo passo.",
  q4: "Observe se houve espaço para escolher e experimentar um comportamento de forma voluntária.",
};

function PracticeFollowUp({ lens, role }: { lens: CaseLens; role: LabRole }) {
  const id = useId();
  const key = "vitalos:academia:demo:practice:v1:" + lens + ":" + role;
  const [saved, setSaved] = useState<string | null>(null);
  const [selected, setSelected] = useState<string>("");
  const [notice, setNotice] = useState("");
  const [note, setNote] = useState<PracticeNote>(emptyPracticeNote);
  const [savedNote, setSavedNote] = useState<PracticeNote>(emptyPracticeNote);
  const outcome = practiceOutcomes.find((item) => item.id === selected);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      const record = raw?.startsWith("{") ? JSON.parse(raw) as { outcome?: unknown; note?: unknown } : null;
      const previous = practiceOutcomes.find((item) => item.id === (record?.outcome ?? raw));
      if (previous) {
        setSelected(previous.id);
        setSaved(previous.id);
      }
      const stored = record?.note;
      if (stored && typeof stored === "object") {
        const restored = { ...emptyPracticeNote };
        for (const [field] of practiceNoteFields) {
          const value = (stored as Record<string, unknown>)[field];
          if (typeof value === "string" && (practiceNotes[field] as readonly string[]).includes(value)) restored[field] = value;
        }
        setNote(restored);
        setSavedNote(restored);
      }
    } catch {
      // A revisão continua disponível se o armazenamento estiver indisponível.
    }
  }, [key]);

  function save() {
    if (!outcome) return;
    try {
      const nextNote = outcome.id === "ainda-nao" ? emptyPracticeNote : note;
      localStorage.setItem(key, JSON.stringify({ outcome: outcome.id, note: nextNote }));
      setSaved(outcome.id);
      setNote(nextNote);
      setSavedNote(nextNote);
      setNotice("Acompanhamento salvo neste navegador.");
    } catch {
      setNotice("O navegador não permitiu salvar o acompanhamento.");
    }
  }

  return (
    <section aria-labelledby={id + "-heading"} className="space-y-3 rounded-2xl border border-border bg-card p-4 sm:p-5">
      <h3 id={id + "-heading"} className="font-serif text-xl">Como foi a prática?</h3>
      <p className="text-sm text-muted-foreground">Diário de aplicação da simulação. As escolhas ficam neste navegador. O envio de uma proposta ao Agir faz parte de um passo separado.</p>
      <p className="text-sm"><strong>Pergunta para guiar sua observação:</strong> {diaryPrompt[lens]}</p>
      <fieldset className="min-w-0 space-y-2">
        <legend className="mb-2 text-sm font-semibold">Escolha uma opção</legend>
        {practiceOutcomes.map((item) => (
          <label key={item.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-border px-3 py-2 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/5 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary">
            <input type="radio" name={id + "-outcome"} checked={selected === item.id} onChange={() => { setSelected(item.id); setNotice(""); }} className="shrink-0 accent-primary" />
            <span>{item.label}</span>
          </label>
        ))}
      </fieldset>
      {outcome && <p className="rounded-xl bg-primary/5 p-3 text-sm"><strong>Próximo passo:</strong> {outcome.guidance}</p>}
      {outcome && outcome.id !== "ainda-nao" && (
        <div className="grid gap-3 sm:grid-cols-3">
          {practiceNoteFields.map(([field, label]) => (
            <label key={field} className="grid min-w-0 gap-1 text-sm font-medium">
              {label}
              <select value={note[field]} onChange={(event) => { setNote({ ...note, [field]: event.target.value }); setNotice(""); }} className="min-h-11 w-full min-w-0 rounded-xl border border-border bg-background px-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                <option value="">Escolha opcional</option>
                {practiceNotes[field].map((option) => <option key={option}>{option}</option>)}
              </select>
            </label>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={actionClass} disabled={!outcome || (saved === selected && savedNote === note)} onClick={save}>Salvar acompanhamento</button>
        <p role="status" className="text-sm text-muted-foreground">{notice || (saved && saved === selected && savedNote === note ? "Registro anterior recuperado." : "")}</p>
      </div>
    </section>
  );
}

export function AcademyLearningCases({ recommendationAvailability = "available", showDriverCatalog = false, initialDriver }: { recommendationAvailability?: RecommendationAvailability; showDriverCatalog?: boolean; initialDriver?: string } = {}) {
  const nextCycleTitle = useId();
  const [lens, setLens] = useState<TrailStage>("q1");
  const [practiced, setPracticed] = useState<TrailStage[]>([]);
  const [currentComplete, setCurrentComplete] = useState(false);
  const [nextCyclePractice, setNextCyclePractice] = useState<Q5PracticeFollowUp | null>(null);
  const caseContainer = useRef<HTMLElement>(null);
  const [practiceRole, setPracticeRole] = useState<CaseRole>("rh");
  const [caseReplay, setCaseReplay] = useState(0);
  const [guidedRoles, setGuidedRoles] = useState<Record<LabLens, LabRole>>({ q1: "rh", q2: "lideranca" });
  const [labLens, setLabLens] = useState<LabLens | null>(null);
  const [labRole, setLabRole] = useState<LabRole>("rh");
  const [labOrigin, setLabOrigin] = useState<PracticeOrigin>("curated");
  const labContainer = useRef<HTMLElement>(null);
  const labTrigger = useRef<HTMLElement | null>(null);
  const [draftReview, setDraftReview] = useState<string | null>(null);
  const [reviewingDraft, setReviewingDraft] = useState(false);
  const [labCheckpoint, setLabCheckpoint] = useState<{ lens: LabLens; role: LabRole; review: string; origin: PracticeOrigin; owner?: string } | null>(null);
  const [resumeReview, setResumeReview] = useState<string>();
  const draftContainer = useRef<HTMLDivElement>(null);
  const draftTrigger = useRef<HTMLButtonElement | null>(null);

  function openDemoDraft(review: string, trigger: HTMLButtonElement) {
    draftTrigger.current = trigger;
    if (labLens) setLabCheckpoint((previous) => ({ lens: labLens, role: labRole, review: draftReview === review ? previous?.review ?? review : review, origin: labOrigin, owner: draftReview === review || resumeReview ? previous?.owner : undefined }));
    setDraftReview(review);
    setReviewingDraft(true);
    requestAnimationFrame(() => draftContainer.current?.focus());
  }

  function returnToMission() {
    setReviewingDraft(false);
    requestAnimationFrame(() => (draftTrigger.current ?? labContainer.current)?.focus());
  }

  function openLab(target: LabLens, trigger: HTMLButtonElement, role: LabRole = practiceRole, origin: "curated" | "self-selected" = "curated") {
    labTrigger.current = trigger;
    draftTrigger.current = null;
    setResumeReview(undefined);
    setLabRole(role);
    setLabLens(target);
    setLabOrigin(origin);
    requestAnimationFrame(() => labContainer.current?.focus());
  }

  function closeLab() {
    setLabLens(null);
    setResumeReview(undefined);
    setDraftReview(null);
    requestAnimationFrame(() => labTrigger.current?.focus());
  }
  const pending = allCaseChoices.find((entry) => !practiced.includes(entry.lens));
  const nextCase = allCaseChoices[allCaseChoices.findIndex((entry) => entry.lens === lens) + 1];
  useEffect(() => setPracticed(readPracticed()), []);

  function chooseCase(stage: TrailStage) {
    if (stage === lens) return;
    setCurrentComplete(false);
    setLens(stage);
  }

  function openCase(stage: TrailStage) {
    chooseCase(stage);
    caseContainer.current?.focus();
  }

  function markPracticed(stage: TrailStage) {
    const updated = [...new Set([...readPracticed(), ...practiced, stage])];
    setPracticed(updated);
    try { localStorage.setItem(trailProgressKey, JSON.stringify(updated)); } catch { /* uso local até fechar */ }
  }

  function completeCase() {
    markPracticed(lens);
    setCurrentComplete(true);
  }

  function continueFromLab() {
    setDraftReview(null);
    setResumeReview(undefined);
    if (labLens === "q1") {
      if (labRole === "sst") setLabRole(guidedRoles.q2);
      setLabOrigin("trail");
      setLabLens("q2");
      requestAnimationFrame(() => labContainer.current?.focus());
      return;
    }
    if (labRole !== "gestor" && labRole !== "sst") setPracticeRole(labRole);
    setLabLens(null);
    setActive(null);
    setCaseReplay((value) => value + 1);
    chooseCase("q3");
    requestAnimationFrame(() => caseContainer.current?.focus());
  }
  const [reviews, setReviews] = useState<ReviewEntry[]>([]);
  const [reviewFilter, setReviewFilter] = useState<"all" | "due" | "scheduled">("all");
  const [active, setActive] = useState<ReviewEntry | null>(null);
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const reviewTrigger = useRef<HTMLButtonElement>(null);
  const reviewFilterControl = useRef<HTMLSelectElement>(null);

  function revisitPractice(entry: ReviewEntry, trigger: HTMLButtonElement) {
    if (entry.lens === "q1" || entry.lens === "q2") {
      openLab(entry.lens, trigger, entry.role);
      return;
    }
    if (entry.role !== "sst" && entry.role !== "gestor") setPracticeRole(entry.role);
    setActive(null);
    setCaseReplay((value) => value + 1);
    chooseCase(entry.lens);
    requestAnimationFrame(() => caseContainer.current?.focus());
  }

  const refreshReviews = useCallback(() => setReviews(listSavedReviews()), []);

  useEffect(() => {
    refreshReviews();
    window.addEventListener("storage", refreshReviews);
    window.addEventListener("focus", refreshReviews);
    return () => {
      window.removeEventListener("storage", refreshReviews);
      window.removeEventListener("focus", refreshReviews);
    };
  }, [refreshReviews]);

  useEffect(() => {
    if (active) reviewHeading.current?.focus();
    else if (reviewTrigger.current) {
      if (reviewTrigger.current.isConnected) reviewTrigger.current.focus();
      else reviewFilterControl.current?.focus();
    }
  }, [active]);

  const now = Date.now();
  const dueCount = reviews.filter((entry) => Date.parse(entry.dueAt) <= now).length;
  const visibleReviews = reviews.filter((entry) => {
    if (reviewFilter === "all") return true;
    const isDue = Date.parse(entry.dueAt) <= now;
    return reviewFilter === "due" ? isDue : !isDue;
  });
  const guidedLens = lens === "q1" || lens === "q2" ? lens : null;
  const guidedRole = guidedLens ? guidedRoles[guidedLens] : practiceRole;
  const trailHeadingId = useId();
  const reviewsId = useId();
  const driversId = useId();
  const diplomaTitleId = useId();
  const diplomaDialog = useRef<HTMLDialogElement>(null);
  const diplomaTrigger = useRef<HTMLButtonElement>(null);
  const [diplomaLens, setDiplomaLens] = useState<LabLens | null>(null);

  return (
    <div className="space-y-4">
      <div hidden={active !== null || labLens !== null} className="space-y-4">
        <AcademyLearningHero lens={lens} role={guidedRole} nextStep={guidedLens && (
          <div className="space-y-2 border-t border-border pt-3">
            <p className="text-sm font-semibold">Seu próximo passo</p>
            <div className="flex flex-wrap items-end gap-2">
              <label className="grid min-w-0 gap-1 text-xs font-medium">
                Perfil da prática fictícia
                <select value={guidedRole} onChange={(event) => { const role = event.target.value as LabRole; setGuidedRoles((current) => ({ ...current, [guidedLens]: role })); }} className="min-h-11 rounded-xl border border-border bg-background px-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                  {reviewRoles.filter(({ role }) => role !== "sst" || guidedLens === "q1").map(({ role, label }) => <option key={role} value={role}>{label}</option>)}
                </select>
              </label>
              <button type="button" className={actionClass} onClick={(event) => openLab(guidedLens, event.currentTarget, guidedRole)}>
                Começar prática <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              </button>
            </div>
          </div>
        )} />
        {showDriverCatalog && <section aria-label="Meu aprendizado" className="space-y-3 rounded-2xl border border-primary/25 bg-card p-4 sm:p-5">
          <AcademyEditorialHeader section="learning" targetId={trailHeadingId} actionLabel="Ir para a trilha" />
          {dueCount > 0 && <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/5 p-3">
            <p className="text-sm"><strong>{dueCount === 1 ? "Uma revisão está disponível" : `${dueCount} revisões estão disponíveis`}</strong><br />Tente lembrar a decisão antes de revelar a resposta.</p>
            <a className={actionClass} href={`#${reviewsId}`} onClick={() => setReviewFilter("due")}>Ver revisões disponíveis</a>
          </div>}
          <nav aria-label="Próximos passos de aprendizagem" className="flex flex-wrap gap-2">
            <a className={secondaryClass} href={`#${trailHeadingId}`}>Continuar</a>
            {reviews.length > 0 && <a className={secondaryClass} href={`#${reviewsId}`}>Revisar cartões</a>}
            <a className={secondaryClass} href={`#${driversId}`}>Explorar drivers</a>
          </nav>
          <FlorescerHistory practice episodes={labRecognitions} onOpen={(id, trigger) => {
            diplomaTrigger.current = trigger;
            setDiplomaLens(id === "laboratorio-q1" ? "q1" : "q2");
            diplomaDialog.current?.showModal();
          }} />
          {labCheckpoint && <button type="button" className={secondaryClass} onClick={(event) => {
            openLab(labCheckpoint.lens, event.currentTarget, labCheckpoint.role);
            setLabOrigin(labCheckpoint.origin);
            setResumeReview(labCheckpoint.review);
          }}>Retomar planejamento {labCheckpoint.lens.toUpperCase()}</button>}
          <dialog ref={diplomaDialog} aria-labelledby={diplomaTitleId} onClose={() => { setDiplomaLens(null); diplomaTrigger.current?.focus(); }} className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-border bg-card p-4 text-foreground shadow-xl backdrop:bg-black/60">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 id={diplomaTitleId} className="font-serif text-xl">Conquista da Academia Viva</h3>
              <form method="dialog"><button type="submit" className="grid size-11 place-items-center rounded-full border border-border focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" aria-label="Fechar diploma"><X aria-hidden="true" className="size-5" /></button></form>
            </div>
            {diplomaLens && <LabRecognition key={diplomaLens} lens={diplomaLens} />}
          </dialog>
        </section>}
        {showDriverCatalog && <div id={driversId} tabIndex={-1} className="scroll-mt-4"><PlaybookDriverCatalog initialDriver={initialDriver} onPractice={(target, trigger) => openLab(target, trigger, guidedRoles[target], "self-selected")} /></div>}
        {showDriverCatalog && <FlorescerBenefits showPilot />}
        {reviews.length > 0 && (
          <section id={reviewsId} tabIndex={-1} aria-label="Minhas revisões" className="scroll-mt-4 space-y-3 rounded-2xl border border-primary/25 bg-card p-4 sm:p-5">
            <div>
              <h2 className="flex items-center gap-2 font-serif text-xl"><BookOpen aria-hidden="true" className="size-5 shrink-0 text-primary" /> Minhas revisões</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {dueCount > 0 ? (dueCount === 1 ? "1 cartão disponível para revisar." : dueCount + " cartões disponíveis para revisar.") : "Você pode consultar os cartões antes da próxima data."}
              </p>
            </div>
            <label className="flex flex-wrap items-center gap-2 text-sm">
              Mostrar cartões
              <select ref={reviewFilterControl} value={reviewFilter} onChange={(event) => setReviewFilter(event.target.value as typeof reviewFilter)} className="min-h-11 rounded-xl border border-border bg-background px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                <option value="all">Todos ({reviews.length})</option>
                <option value="due">Disponíveis agora ({dueCount})</option>
                <option value="scheduled">Agendados ({reviews.length - dueCount})</option>
              </select>
            </label>
            {visibleReviews.length === 0 && <p role="status" className="text-sm text-muted-foreground">{reviewFilter === "due" ? "Nenhum cartão disponível agora. Em Todos, você pode consultar as revisões agendadas." : "Nenhum cartão agendado. Em Todos, você pode consultar as revisões disponíveis."}</p>}
            <ul className="grid gap-2 sm:grid-cols-2">
              {visibleReviews.map((entry) => {
                const date = new Date(entry.dueAt);
                const isDue = date.getTime() <= now;
                return (
                  <li key={entry.lens + entry.role} className="min-w-0">
                    <button type="button" onClick={(event) => { reviewTrigger.current = event.currentTarget; setActive(entry); }} className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-border bg-background px-3 py-2 text-left hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">{entry.label} · {entry.roleLabel}</span>
                        <span className="block text-xs text-muted-foreground">{isDue ? "Disponível desde " : "Agendada para "}<time dateTime={entry.dueAt}>{date.toLocaleDateString("pt-BR")}</time></span>
                      </span>
                      <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-primary" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id={trailHeadingId} tabIndex={-1} className="scroll-mt-4 font-serif text-xl">Sua trilha Q1 a Q5</h2>
          <p className="text-sm text-muted-foreground">{practiced.length} de {allCaseChoices.length} casos praticados neste navegador</p>
        </div>
        <AcademyEvidenceLibrary onOpenCase={openCase} onOpenLab={openLab} />
        {pending && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/5 p-3 sm:p-4">
            <div><p className="text-xs font-semibold uppercase tracking-wide text-primary">{practiced.length ? "Próximo caso pendente" : "Comece pelo Q1"}</p><p className="mt-1 text-sm font-medium">{pending.label}</p></div>
            <button type="button" className={actionClass} onClick={() => openCase(pending.lens)}>{practiced.length ? "Retomar trilha" : "Começar trilha"} <ArrowRight aria-hidden="true" className="size-4" /></button>
          </div>
        )}
        {!pending && <p className="rounded-xl border border-primary/30 bg-primary/5 p-3 text-sm">Você praticou os cinco casos. Volte a um exercício ou abra um cartão em Minhas revisões.</p>}
        <fieldset className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 lg:grid-cols-5">
          <legend className="mb-2 text-sm font-medium">Escolha o caso para praticar</legend>
          {allCaseChoices.map((option) => (
            <button key={option.lens} type="button" aria-pressed={lens === option.lens} onClick={() => chooseCase(option.lens)} className="min-h-11 rounded-xl border border-border bg-card px-2 py-2 text-sm font-semibold aria-pressed:border-primary aria-pressed:bg-primary/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{option.label}{practiced.includes(option.lens) && <span className="mt-1 block text-xs font-normal text-muted-foreground">Praticado</span>}</button>
          ))}
        </fieldset>
        <section ref={caseContainer} tabIndex={-1} aria-label="Caso selecionado" className="rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
          {lens === "q1" && nextCyclePractice && (
            <section aria-labelledby={nextCycleTitle} className="mb-4 space-y-3 rounded-2xl border border-primary/25 bg-primary/5 p-4 sm:p-5">
              <h3 id={nextCycleTitle} className="font-serif text-xl">Da síntese Q5 à próxima escuta</h3>
              <p className="text-sm text-muted-foreground">
                Esta proposta vem do seu exercício fictício. Use-a como pauta de acompanhamento ao planejar a próxima escuta. A avaliação de demandas do Q1 começa com as condições de trabalho do novo ciclo.
              </p>
              <dl className="grid gap-2 text-sm sm:grid-cols-2 [&>div]:min-w-0 [&>div]:rounded-xl [&>div]:border [&>div]:border-border [&>div]:bg-card [&>div]:p-3 [&_dt]:font-semibold [&_dd]:mt-1">
                <div className="sm:col-span-2"><dt>Proposta da síntese</dt><dd>{nextCyclePractice.proposal}</dd></div>
                <div><dt>Quando revisar</dt><dd>{nextCyclePractice.reviewPoint}</dd></div>
                <div><dt>O que observar</dt><dd>{nextCyclePractice.observation}</dd></div>
              </dl>
            </section>
          )}
          {guidedLens && <LabRecommendation lens={guidedLens} role={guidedRole} availability={recommendationAvailability} />}
          {(lens === "q1" || lens === "q2") && <button type="button" className={actionClass + " mb-3"} onClick={(event) => openLab(lens, event.currentTarget, practiceRole, "self-selected")}>Abrir Laboratório de Decisões <ArrowRight aria-hidden="true" className="size-4" /></button>}
          {lens === "q5" ? (
            <Q5SynthesisCase onComplete={completeCase} onNextCycle={(followUp) => {
              setNextCyclePractice(followUp);
              openCase("q1");
            }} />
          ) : (
            <Q2LearningCase key={lens + ":" + caseReplay} lens={lens} initialRole={practiceRole} onRoleChange={setPracticeRole} onReviewSaved={refreshReviews} onComplete={completeCase} />
          )}
        </section>
        {currentComplete && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4">
            <p className="text-sm"><strong>Caso praticado.</strong> {nextCase ? "Você pode seguir para o próximo caso." : pending ? "Você ainda tem casos para praticar nesta trilha." : "Revise o caminho ou retome um cartão quando quiser."}</p>
            {showDriverCatalog && (lens === "q1" || lens === "q2") && <PracticeContribution />}
            {nextCase && <button type="button" className={actionClass} onClick={() => openCase(nextCase.lens)}>Seguir para {nextCase.label} <ArrowRight aria-hidden="true" className="size-4" /></button>}
            {!nextCase && pending && <button type="button" className={secondaryClass} onClick={() => openCase(pending.lens)}>Retomar primeiro caso pendente <ArrowRight aria-hidden="true" className="size-4" /></button>}
          </div>
        )}

      </div>
      {labLens && (
        <section hidden={reviewingDraft} ref={labContainer} tabIndex={-1} aria-label="Missão do Laboratório de Decisões" className="rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
          <label className="mb-3 flex flex-wrap items-center gap-2 text-sm font-medium">
            Perfil no laboratório
            <select value={labRole} onChange={(event) => {
              setLabRole(event.target.value as LabRole);
              setResumeReview(undefined);
              setDraftReview(null);
            }} className="min-h-11 rounded-xl border border-border bg-card px-3 text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
              <option value="rh">RH</option>
              {labLens === "q1" && <option value="sst">SST</option>}
              <option value="gestor">Gestão</option>
              <option value="lideranca">Liderança</option>
              <option value="colaborador">Colaborador</option>
            </select>
          </label>
          {recommendationAvailability === "available" && <LabRecommendation lens={labLens} role={labRole} origin={labOrigin} />}
          {recommendationAvailability !== "available" && labOrigin !== "curated" && <p className="text-sm text-muted-foreground">{practiceOriginLabel[labOrigin]}</p>}
          {labLens === "q1" && <Q1LearningMatrix />}
          <DecisionLab key={labLens + ":" + labRole} lens={labLens} role={labRole} resumeReview={resumeReview} onBack={closeLab} backLabel={active ? "Voltar ao cartão de revisão" : undefined}
            evidence={<>
              <EvidenceReference lens={labLens} application={applications[labLens]} label="Ver evidência" />
              {labLens === "q1" && <EvidenceReference lens="q1" reference={nr1Guidance} guidance application="O caso ensaia como aprofundar um sinal de pressão no trabalho e discutir medidas de prevenção." label="Como isso se conecta à NR-1?" />}
              {labLens === "q2" && <EvidenceReference lens="q2" reference={employeeVoiceEvidence} application="O caso propõe pactuar o tratamento das contribuições para que as preocupações da equipe tenham encaminhamento." label="Ver estudo sobre canais de escuta" />}
            </>}
            onComplete={() => markPracticed(labLens)}
            onNext={continueFromLab}
            showRecognition={showDriverCatalog}
            rehearsal={showDriverCatalog && labLens === "q2" && labRole === "lideranca" && <VoiceRehearsal
              onScheduleReview={() => scheduleLeadershipRehearsalReview(refreshReviews)}
              evidence={<EvidenceReference lens="q2" reference={employeeVoiceEvidence} label="Estudo e limites do ensaio"
                application="O ensaio usa o estudo para discutir como as sugestões circulam. As falas e o prazo são exemplos didáticos." />} />}
            onDraft={labRole === "rh" || labRole === "lideranca" || (labLens === "q1" && labRole === "sst") ? openDemoDraft : undefined}
            recall={<div className="space-y-4">
              <Q2RecallCard lens={labLens} role={labRole} onSave={refreshReviews} />
              <PracticeFollowUp lens={labLens} role={labRole} />
            </div>}
            arenaEvidence={labLens === "q1"
              ? <EvidenceReference lens="q1" reference={workloadInterventionEvidence} application="Compare apoio e demandas. Um avanço em uma dimensão pode conviver com uma piora em outra." label="Ver estudo sobre demandas e apoio" />
              : <div className="space-y-3">
                {showDriverCatalog && <VoiceEvidenceComparison />}
                <div className="flex flex-wrap gap-2">
                  <EvidenceReference lens="q2" application={applications.q2} label="Consultar estudo sobre segurança psicológica" />
                  <EvidenceReference lens="q2" reference={employeeVoiceEvidence} application={additionalEvidence[1].application} label="Comparar com o estudo sobre canais" />
                </div>
              </div>}
          />
        </section>
      )}
      {draftReview && labLens && (
        <div hidden={!reviewingDraft} ref={draftContainer} tabIndex={-1} className="rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
          <DemoAgirDraft key={labLens + ":" + draftReview} lens={labLens} review={draftReview} onBack={returnToMission} studioRole={showDriverCatalog ? labRole : undefined} origin={labOrigin}
            initialOwner={labCheckpoint?.owner} onSelectionChange={(owner, review) => setLabCheckpoint((current) => current && { ...current, owner, review })} />
        </div>
      )}
      {active && (
        <section hidden={labLens !== null} aria-label="Revisão selecionada" className="space-y-3">
          <button type="button" className={secondaryClass} onClick={() => setActive(null)}>Voltar às revisões</button>
          <h2 ref={reviewHeading} tabIndex={-1} className="font-serif text-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{active.label}</h2>
          <Q2RecallCard key={active.lens + active.role} lens={active.lens} role={active.role} onSave={refreshReviews} />
          <PracticeFollowUp key={"practice:" + active.lens + active.role} lens={active.lens} role={active.role} />
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/25 bg-primary/5 p-4">
            <div className="min-w-0">
              <h3 className="font-semibold">Da revisão à prática</h3>
              <p className="mt-1 text-sm text-muted-foreground">Ensaie a competência em um caso fictício com o perfil deste cartão.</p>
            </div>
            <button type="button" className={actionClass} onClick={(event) => revisitPractice(active, event.currentTarget)}>
              Retomar a prática <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

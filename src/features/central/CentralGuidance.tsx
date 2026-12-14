import { meteStudyScope } from "@/lib/central/mete-study";
import { verifyCycleAnswer } from "@/lib/central/answer-fidelity";
import { cycleContinuity } from "@/lib/central/cycle-continuity";
import { conversationPrompt } from "@/lib/central/conversation-prompt";
import { practiceScope } from "@/lib/central/practice-scope";
import { IndependentCase } from "./IndependentCase";
import { GuidedLesson } from "./GuidedLesson";
import { useId, useState } from "react";
import { MessagesSquare, ChevronDown, BookOpen, Compass } from "lucide-react";
import { centralGuidance } from "@/lib/central/central-guidance";
import { PracticeBreak } from "@/app/dashboards/colaborador/PracticeBreak";
import { CentralStageGuides } from "./CentralStageGuides";
import type { CentralReady } from "./CentralView";
import { studyHref } from "./NextStepCard";

export function CentralGuidance({
  data,
  dashboard = false,
}: {
  data: CentralReady;
  dashboard?: boolean;
}) {
  const { operation, perspective, activeStage, unavailable } = data.context;
  if (!operation || unavailable || data.context.environment === "demonstracao") return null;
  const studyScope = meteStudyScope(data.context);
  const studyCase =
    studyScope &&
    data.studyCase?.role === studyScope.role &&
    data.studyCase.lens === studyScope.lens
      ? data.studyCase
      : undefined;
  const answer = verifyCycleAnswer(data.context, data.answer);
  const continuity = cycleContinuity(data.context);
  const prompt = conversationPrompt(data.context);
  const guide = centralGuidance(perspective, operation.signal, !!operation.action);
  if (!guide) return null;
  const lesson =
    data.lesson?.perspective === perspective &&
    data.lesson.lens === activeStage &&
    data.context.availableLenses.includes(activeStage)
      ? data.lesson
      : null;
  const scope = practiceScope(data.context);
  const practice =
    scope && !data.lesson && data.practice?.role === scope.role && data.practice.lens === scope.lens
      ? data.practice
      : null;
  const lens = data.lenses.find((l) => l.lens === activeStage);
  return (
    <Questions
      key={JSON.stringify([
        answer,
        perspective,
        activeStage,
        operation.signal,
        !!operation.action,
        prompt,
        continuity,
        studyCase?.version,
        practice?.version,
        lesson?.version,
        lesson?.check.id,
        lesson?.exerciseVersion,
      ])}
      studyCase={studyCase}
      answer={answer}
      continuity={continuity}
      prompt={prompt}
      guide={guide}
      practice={practice}
      lesson={lesson}
      study={
        lens && (
          <>
            <p>{lens.voice || lens.question}</p>
            <a
              className="inline-flex min-h-11 items-center underline"
              href={studyHref(lens.lens, data.context)}
            >
              Estudar {lens.lens} no guia do meu perfil
            </a>
            <CentralStageGuides lens={lens.lens} perfil={perspective} />
          </>
        )
      }
      learner={!dashboard && perspective === "colaborador"}
      caption={
        dashboard ? [data.context.roleLabel, activeStage].filter(Boolean).join(" · ") : undefined
      }
    />
  );
}
function Questions({
  studyCase,
  answer,
  continuity,
  prompt,
  guide,
  practice,
  lesson,
  study,
  learner,
  caption,
}: {
  studyCase: CentralReady["studyCase"];
  answer: ReturnType<typeof verifyCycleAnswer>;
  continuity: ReturnType<typeof cycleContinuity>;
  prompt: string | null;
  practice: CentralReady["practice"];
  guide: NonNullable<ReturnType<typeof centralGuidance>>;
  lesson: CentralReady["lesson"];
  study: React.ReactNode;
  learner: boolean;
  caption?: string;
}) {
  const [selected, select] = useState<string | null>(null);
  const id = useId();
  const guidance = [
    {
      label: guide.question,
      body: continuity ? (
        <dl className="grid gap-3">
          {[
            ["O que sabemos", continuity.progress ?? guide.explanation],
            ["Próximo passo", "decision" in continuity ? continuity.decision : guide.answer],
            ["Evidência a conferir", continuity.evidence],
            ["Quando revisar", continuity.revisit],
          ].map(([title, body]) => (
            <div key={title} className="min-w-0 border-l-2 border-primary/50 pl-3">
              <dt className="font-semibold">{title}</dt>
              <dd>{body}</dd>
            </div>
          ))}
        </dl>
      ) : (
        guide.answer
      ),
    },
    {
      label: "O que posso concluir?",
      body: (
        <div className="space-y-2">
          <p className="font-medium">
            {answer.kind === "supported" ? "O que a Central confirmou" : "Por que aguardar"}
          </p>
          <p>{answer.fact}</p>
          <p>
            <strong>Limite da interpretação</strong> · {answer.limit}
          </p>
          <p>
            <strong>O que conferir</strong> · {answer.check}
          </p>
          <p className="text-xs text-muted-foreground">
            Fonte · Estado do ciclo e permissões da sessão na Central
          </p>
        </div>
      ),
    },
    {
      label: "Por que recebi esta orientação?",
      body: (
        <>
          <p className="font-medium">
            Fonte · Estado do ciclo informado pela Central e perfil da sessão
          </p>
          <p>{guide.explanation}</p>
          <p>Esta orientação não usa respostas individuais nem concede acesso.</p>
        </>
      ),
    },
    ...(prompt
      ? [
          {
            label: "Como conversar sobre isso?",
            body: (
              <div className="space-y-3">
                <p className="font-medium">O que a Central confirmou</p>
                <p>{guide.explanation}</p>
                <blockquote className="border-l-2 border-primary pl-3 font-medium">
                  “{prompt}”
                </blockquote>
                <p>{guide.limit}</p>
                <p className="text-xs text-muted-foreground">
                  Sugestão para a conversa. Nenhuma mensagem foi enviada.
                </p>
              </div>
            ),
          },
        ]
      : []),
    { label: "Quais são os limites do meu papel?", body: guide.limit },
  ];
  const learning = [
    ...(study ? [{ label: "Onde posso estudar?", body: study }] : []),
    ...(!lesson && practice
      ? [
          {
            label: "Ensaiar uma situação",
            body: (
              <>
                <p className="font-medium">
                  Caso fictício · prática opcional · em revisão v{practice.version}
                </p>
                <p>{practice.content.prompt}</p>
                <details>
                  <summary className="min-h-11 cursor-pointer py-3 font-medium underline focus-visible:ring-2">
                    Conferir uma resposta possível
                  </summary>
                  <p>{practice.content.response}</p>
                </details>
                <IndependentCase
                  exercise={practice.content.transfer}
                  topic="Aplicação em outro cenário"
                />
                <p>Esta prática não registra uma tarefa nem altera o ciclo.</p>
              </>
            ),
          },
        ]
      : []),
    ...(lesson ? [{ label: "Testar uma decisão", body: <GuidedLesson lesson={lesson} /> }] : []),
    ...(studyCase
      ? [
          {
            label: "Explorar a Matriz IFT · " + studyCase.lens,
            body: (
              <div className="space-y-3">
                <p>
                  Estudo opcional de {studyCase.lens} para seu perfil · Em revisão v
                  {studyCase.version}
                </p>
                <p>
                  Você está sem tarefa confirmada. Este exemplo fictício não muda a etapa do ciclo.
                  Suas escolhas ficam nesta tela.
                </p>
                <ol className="space-y-2">
                  <li>
                    <strong>Mensurar</strong> · {studyCase.content.observe}
                  </li>
                  <li>
                    <strong>Educar</strong> · {studyCase.content.learn}
                  </li>
                </ol>
                <IndependentCase
                  topic="Transformar"
                  exercise={studyCase.content}
                  revisit={studyCase.content.revisit}
                />
              </div>
            ),
          },
        ]
      : []),
    ...(learner ? [{ label: "Quero praticar", body: <PracticeBreak /> }] : []),
  ];
  const groups = [
    { title: "Entender o ciclo", icon: Compass, items: guidance },
    { title: "Estudo opcional", icon: BookOpen, items: learning },
  ];
  return (
    <section
      aria-labelledby={id}
      className="min-w-0 space-y-4 rounded-2xl border bg-card p-4 sm:p-5"
    >
      <header className="flex items-start gap-3">
        <span className="shrink-0 rounded-xl bg-primary/10 p-2.5 text-primary">
          <MessagesSquare aria-hidden className="size-5" />
        </span>
        <div className="min-w-0">
          <h2 id={id} className="flex flex-wrap items-center gap-x-3 gap-y-1 font-serif text-xl">
            FlorêncIA
            {caption && (
              <span className="font-sans text-sm font-medium text-muted-foreground">{caption}</span>
            )}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Respostas pré-escritas para seu perfil e etapa. Estudar não altera sua tarefa.
          </p>
        </div>
      </header>
      {groups.map(
        ({ title, icon: Icon, items }, group) =>
          items.length > 0 && (
            <div key={title} className="min-w-0 space-y-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-primary">
                <Icon aria-hidden className="size-4" />
                {title}
              </h3>
              <div className="divide-y rounded-xl border">
                {items.map(({ label, body }, index) => {
                  const expanded = selected === label;
                  const trigger = id + "-" + group + "-" + index;
                  const panel = trigger + "-answer";
                  return (
                    <div
                      key={label}
                      className="min-w-0"
                      onKeyDown={(event) => {
                        if (expanded && event.key === "Escape" && !event.defaultPrevented) {
                          event.preventDefault();
                          select(null);
                          document.getElementById(trigger)?.focus();
                        }
                      }}
                    >
                      <button
                        id={trigger}
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={panel}
                        onClick={() => select(expanded ? null : label)}
                        className="group flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium hover:bg-muted/60 aria-expanded:bg-primary/10 aria-expanded:text-primary focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <span className="min-w-0 break-words">{label}</span>
                        <ChevronDown
                          aria-hidden
                          className="size-4 shrink-0 group-aria-expanded:rotate-180 motion-safe:transition-transform"
                        />
                      </button>
                      <div
                        id={panel}
                        hidden={!expanded}
                        aria-labelledby={trigger}
                        role="group"
                        className="min-w-0 space-y-3 p-3 text-sm leading-relaxed [overflow-wrap:anywhere] sm:p-4"
                      >
                        {expanded && body}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ),
      )}
    </section>
  );
}

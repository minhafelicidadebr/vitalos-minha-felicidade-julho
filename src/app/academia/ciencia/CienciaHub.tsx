// Bloco "Ciência em prática": Meu aprendizado (uma ação principal), escolha de tema com
// recomendação explicável e catálogo dos estudos. Usado na Academia e na rota própria.
import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Compass, FlaskConical, RotateCcw } from "lucide-react";
import {
  nextAction,
  recommendByTheme,
  upcomingReview,
  type LoadNotice,
  type ProgressDoc,
} from "@/engine/learning/study-progress";
import {
  CATALOG,
  ROLE_LABEL,
  THEMES,
  type StudyId,
  type StudyRole,
  type ThemeId,
} from "@/domain/academia/ciencia-em-pratica";
import { NOTICE_TEXT } from "./useStudyProgress";

const IDS = CATALOG.map((c) => c.id);
const fmt = (iso: string) => new Date(iso).toLocaleDateString("pt-BR");
const STEP_TOTAL = 4;

function stepLabel(step: number) {
  return step >= 1 && step <= STEP_TOTAL ? `etapa ${step} de ${STEP_TOTAL}` : "início";
}

export function CienciaHub({
  doc,
  notice,
  role,
  theme,
  onTheme,
  now,
  institutional,
  compact = false,
}: {
  doc: ProgressDoc;
  notice: LoadNotice;
  role: StudyRole | null;
  theme: ThemeId | null;
  onTheme: (t: ThemeId | null) => void;
  now: Date;
  institutional: boolean;
  compact?: boolean;
}) {
  const chosen = THEMES.find((t) => t.id === theme) ?? null;
  const rec = recommendByTheme(CATALOG, chosen, role);
  const next = nextAction(doc, IDS, now, rec?.itemId ?? null);
  const nextRecord = next ? CATALOG.find((c) => c.id === next.activityId)! : null;
  const later = upcomingReview(doc, IDS, now);
  const notes = NOTICE_TEXT[notice];
  const recRecord = rec ? CATALOG.find((c) => c.id === rec.itemId)! : null;

  return (
    <section
      data-ciencia
      aria-labelledby="ciencia-titulo"
      className="space-y-4 rounded-3xl border border-primary/25 bg-card p-5 shadow-sm sm:p-7"
    >
      <div>
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          <FlaskConical aria-hidden="true" className="size-4" /> Academia Viva · piloto
        </p>
        <h2 id="ciencia-titulo" className="mt-1 font-serif text-2xl sm:text-3xl">
          Ciência em prática
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Formule uma hipótese, experimente uma decisão num caso fictício, compare com a pesquisa e
          volte para revisar a aplicação.
        </p>
      </div>

      <article
        aria-labelledby="meu-aprendizado"
        className="rounded-2xl border border-primary/30 bg-primary/5 p-4"
      >
        <h3 id="meu-aprendizado" className="flex items-center gap-2 text-sm font-semibold">
          <RotateCcw aria-hidden="true" className="size-4 text-primary" /> Meu aprendizado
        </h3>
        {next && nextRecord ? (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-serif text-lg">{nextRecord.title}</p>
              <p className="text-sm text-muted-foreground">
                {next.kind === "review_due" && "Revisão com um caso diferente disponível."}
                {next.kind === "in_progress" && `Você parou na ${stepLabel(next.step)}.`}
                {next.kind === "revisit" &&
                  "Na revisão, uma decisão pediu ajuste: vale praticar de novo."}
                {next.kind === "suggestion" && "Sugestão para começar."}
              </p>
            </div>
            <Link
              to="/academia/ciencia"
              search={{
                estudo: next.activityId as StudyId,
                modo: next.kind === "review_due" ? "revisao" : undefined,
                refazer: next.kind === "revisit" ? 1 : undefined,
              }}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              {next.label} <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        ) : (
          <p className="mt-2 text-sm">
            Os dois estudos foram concluídos e revisados. Explore o catálogo para praticar de novo.
          </p>
        )}
        <p className="mt-2 text-xs text-muted-foreground">
          {notice === "unavailable" ? "Progresso não salvo." : "Salvo neste navegador"}
          {institutional ? " · separado por conta e papel" : " · demonstração"}
          {later ? ` · próxima revisão em ${fmt(later)}` : ""}
        </p>
        {notes && (
          <p
            role="status"
            className="mt-2 rounded-lg border border-amber-500/40 bg-amber-500/5 p-2 text-xs"
          >
            {notes}
          </p>
        )}
      </article>

      {!compact && (
        <dl className="grid gap-3 text-sm sm:grid-cols-3 [&>div]:rounded-xl [&>div]:border [&>div]:border-border [&>div]:p-3">
          <div>
            <dt className="font-semibold">O que vou aprender?</dt>
            <dd className="mt-1 text-muted-foreground">
              Distinguir o que é da pessoa e o que é do trabalho, e transformar uma prioridade em
              acordo observável.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">O que faço no meu papel?</dt>
            <dd className="mt-1 text-muted-foreground">
              {role
                ? `Cada estudo termina com uma escolha para ${ROLE_LABEL[role]}.`
                : "Cada estudo termina com uma escolha por papel."}
            </dd>
          </div>
          <div>
            <dt className="font-semibold">De onde veio a orientação?</dt>
            <dd className="mt-1 text-muted-foreground">
              De um estudo publicado por atividade, com limites, e da adaptação didática
              identificada.
            </dd>
          </div>
        </dl>
      )}

      <fieldset>
        <legend className="flex items-center gap-2 text-sm font-semibold">
          <Compass aria-hidden="true" className="size-4 text-primary" /> O que você quer trabalhar
          agora?
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={theme === t.id}
              onClick={() => onTheme(theme === t.id ? null : t.id)}
              className="min-h-11 rounded-full border border-border px-4 text-sm aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
              {t.label}
            </button>
          ))}
        </div>
        {rec && recRecord && (
          <p className="mt-2 text-sm" aria-live="polite">
            <span className="font-semibold">
              {rec.basis === "tema_escolhido" ? "Recomendado: " : "Sugestão editorial: "}
            </span>
            {recRecord.title} — {rec.reasons[0]}
          </p>
        )}
      </fieldset>

      <ul className="grid gap-3 md:grid-cols-2" aria-label="Estudos disponíveis">
        {CATALOG.map((c) => {
          const a = doc.activities[c.id];
          const status = a?.completedAt
            ? a.transferOk === true
              ? "Concluído e revisado"
              : a.transferOk === false
                ? "Revisão pede ajuste"
                : "Concluído · revisão agendada"
            : a && a.step > 0
              ? `Em andamento · ${stepLabel(a.step)}`
              : "Não iniciado";
          return (
            <li
              key={c.id}
              id={`estudo-${c.id}`}
              className="flex flex-col gap-2 rounded-2xl border border-border p-4"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {c.qStage} · {status}
              </p>
              <p className="font-serif text-lg">{c.title}</p>
              <p className="text-sm text-muted-foreground">{c.competency}</p>
              <p className="flex items-start gap-1 text-xs text-muted-foreground">
                <BookOpen aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />{" "}
                {c.sources[0]!.citation.split(" · ")[0]}
              </p>
              <div className="mt-auto flex flex-wrap gap-x-4">
                <Link
                  to="/academia/ciencia"
                  search={{ estudo: c.id }}
                  className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary underline underline-offset-4"
                >
                  {a && a.step > 0 && !a.completedAt
                    ? "Retomar"
                    : a?.completedAt
                      ? "Ver de novo"
                      : "Abrir estudo"}
                  <span className="sr-only">: {c.title}</span>
                </Link>
                {a?.completedAt && a.transferOk === null && (
                  <Link
                    to="/academia/ciencia"
                    search={{ estudo: c.id, modo: "revisao" }}
                    className="inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-4"
                  >
                    Fazer a revisão agora<span className="sr-only">: {c.title}</span>
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

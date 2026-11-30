import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FlaskConical,
  Gavel,
  ShieldCheck,
} from "lucide-react";
import type { ReactNode } from "react";
import type { Q5Contract, Q5Phase } from "@/engine/q5/q5-evidence-contract";
import { NEXT_CYCLE_QUESTION, type NextCycleProposal } from "@/lib/ivo/q5-next-cycle";

// Síntese do ciclo (Q5), só leitura. Cada fase vem separada: execução não vira efeito. Campo sem avaliação
// diz "Ainda não avaliado" e o próximo passo. Não grava nada; a proposta de próximo ciclo é conversa, não decisão.

export interface Q5Learning {
  count: number;
  latest: string | null;
}

const PHASE_META: Record<Q5Phase, { icon: typeof Eye; next: string }> = {
  execution: { icon: ClipboardCheck, next: "registre a execução no plano de ações do ciclo." },
  decision: { icon: Gavel, next: "o RH ativa o plano do ciclo para registrar a decisão." },
  observed_change: {
    icon: Eye,
    next: "aparece quando houver duas leituras publicadas de ciclos diferentes para o mesmo recorte.",
  },
  evaluated_effect: {
    icon: FlaskConical,
    next: "registre um protocolo de eficácia antes de falar em efeito.",
  },
};

const DECISION_LABEL = { manter: "Manter", ajustar: "Ajustar", encerrar: "Encerrar" } as const;

export function formatDay(iso: string | null): string | null {
  if (!iso) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : null;
}

function period(p: { from: string | null; to: string | null }): string | null {
  const a = formatDay(p.from);
  const b = formatDay(p.to);
  if (a && b && a !== b) return `${a} a ${b}`;
  return a ?? b;
}

function emptyLabel(phase: Q5Phase, hasProtected: boolean): string {
  if (phase === "evaluated_effect") return "Ainda não avaliado";
  if (phase === "observed_change")
    return hasProtected ? "Leitura protegida" : "Sem comparação disponível";
  return "Sem registro";
}

function Card({
  icon: Icon,
  title,
  children,
  pending,
}: {
  icon: typeof Eye;
  title: string;
  children: ReactNode;
  /** Rótulo do estado vazio: distingue sem registro, leitura protegida, sem comparação e não avaliado. */
  pending?: string | null;
}) {
  return (
    <section
      className="min-w-0 rounded-xl border border-border bg-card p-4 sm:p-5"
      aria-label={title}
    >
      <h3 className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
        <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden />
        <span className="min-w-0">{title}</span>
        {pending ? (
          <span className="ml-auto shrink-0 rounded-full border border-border bg-muted px-2 py-0.5 text-xs font-normal text-muted-foreground">
            {pending}
          </span>
        ) : null}
      </h3>
      <div className="mt-3 space-y-2 text-sm">{children}</div>
    </section>
  );
}

export function Q5SynthesisPanel({
  contract,
  learning,
  proposals,
  scope = "all",
}: {
  contract: Q5Contract;
  learning: Q5Learning;
  proposals: NextCycleProposal[];
  scope?: "all" | "own_actions";
}) {
  const protectedCount = contract.excluded.filter((e) => e.reason === "abaixo_do_limiar_k").length;
  const incomplete = contract.excluded.length - protectedCount;
  const nothing =
    contract.sections.every((s) => s.rows.length === 0) &&
    learning.count === 0 &&
    proposals.length === 0;

  return (
    <div className="space-y-6">
      <p className="rounded-lg border border-border bg-muted/30 p-3 text-sm text-muted-foreground">
        <ShieldCheck className="mr-1.5 inline h-4 w-4 align-text-bottom" aria-hidden />
        {contract.notices[0]}
        {scope === "own_actions" ? " Você vê as ações das quais é responsável." : ""}
      </p>

      {nothing ? (
        <div role="status" className="rounded-xl border border-dashed border-border p-6 text-sm">
          <p className="font-medium text-foreground">Ainda não há registros neste ciclo.</p>
          <p className="mt-1 text-muted-foreground">
            A síntese aparece quando o plano de ações do ciclo tiver decisão, execução ou
            aprendizagem registradas.
          </p>
          <a
            href="/ivo-integral/acoes"
            className="mt-3 inline-flex min-h-11 items-center gap-1 text-primary underline"
          >
            Abrir ações do ciclo <ArrowRight className="h-4 w-4" aria-hidden />
          </a>
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        {contract.sections.map((s) => {
          const meta = PHASE_META[s.phase];
          const empty = s.rows.length === 0;
          return (
            <div key={s.phase} className="contents">
              <Card
                icon={meta.icon}
                title={s.title}
                pending={empty ? emptyLabel(s.phase, protectedCount > 0) : null}
              >
                {empty ? (
                  <>
                    <p>{s.emptyReason}</p>
                    <p className="text-muted-foreground">Próximo passo: {meta.next}</p>
                  </>
                ) : (
                  <ul className="space-y-2">
                    {s.rows.map((r) => (
                      <li key={r.id} className="rounded-md bg-muted/30 p-2.5">
                        <p>{r.statement}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {r.origin.source}
                          {period(r.period) ? ` · ${period(r.period)}` : ""} · {r.coverage}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
                <details className="text-xs text-muted-foreground">
                  <summary className="min-h-11 cursor-pointer py-2 focus-visible:outline-2 focus-visible:outline-ring">
                    O que isto não mostra
                  </summary>
                  <ul className="list-disc pl-5">
                    {s.limitations.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                </details>
              </Card>
              {s.phase === "decision" ? (
                <Card
                  icon={BookOpen}
                  title="Aprendizagem relatada"
                  pending={learning.count === 0 ? "Sem registro" : null}
                >
                  {learning.count === 0 ? (
                    <>
                      <p>Nenhuma aprendizagem relatada neste ciclo.</p>
                      <p className="text-muted-foreground">
                        Próximo passo: ao registrar uma evidência de aprendizagem na ação, ela
                        aparece aqui como contagem.
                      </p>
                    </>
                  ) : (
                    <p>
                      {learning.count} registro(s) de aprendizagem relatado(s) nas ações
                      {formatDay(learning.latest)
                        ? `; o mais recente em ${formatDay(learning.latest)}`
                        : ""}
                      . O conteúdo fica na ação, não nesta síntese.
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Aprendizagem relatada mostra o que as pessoas dizem ter aprendido; não mede
                    resultado.
                  </p>
                </Card>
              ) : null}
            </div>
          );
        })}
      </div>

      {protectedCount > 0 ? (
        <p
          role="status"
          className="rounded-lg border border-border bg-muted/30 p-3 text-sm text-muted-foreground"
        >
          {protectedCount} leitura(s) ficaram protegidas por privacidade (grupo pequeno) e não
          aparecem aqui, nem como número.
        </p>
      ) : null}
      {incomplete > 0 ? (
        <p
          role="status"
          className="rounded-lg border border-border bg-muted/30 p-3 text-sm text-muted-foreground"
        >
          {incomplete} registro(s) não entraram por falta de origem, período ou cobertura.
        </p>
      ) : null}

      <section
        aria-labelledby="q5-next"
        className="space-y-3 rounded-xl border border-primary/30 bg-primary/5 p-4 sm:p-5"
      >
        <h3 id="q5-next" className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden /> Passagem para o próximo
          ciclo
        </h3>
        <p className="text-sm text-muted-foreground">
          Proposta de conversa, calculada do estado registrado. Nada é gravado aqui.
        </p>
        {proposals.length === 0 ? (
          <p className="text-sm">
            Sem ações neste ciclo para propor. Abra o próximo ciclo pela preparação do Q1.
          </p>
        ) : (
          <ul className="space-y-2">
            {proposals.map((p) => (
              <li key={p.actionId} className="rounded-md border border-border bg-card p-3 text-sm">
                <p className="font-medium">
                  <span className="mr-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                    {DECISION_LABEL[p.decision]}
                  </span>
                  {p.factorName}
                  {p.cohortLabel ? ` · ${p.cohortLabel}` : ""}
                </p>
                <p className="mt-1 text-muted-foreground">{p.rationale}</p>
                <dl className="mt-2 grid gap-x-4 gap-y-1 text-xs sm:grid-cols-3">
                  <div>
                    <dt className="text-muted-foreground">Responsável</dt>
                    <dd>{p.owner ?? "Ainda não definido"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Revisão</dt>
                    <dd>{formatDay(p.reviewOn) ?? "Ainda não definida"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">O que observar</dt>
                    <dd>{p.observe ?? "Ainda não definido"}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        )}
        <div className="rounded-md bg-card p-3 text-sm">
          <p className="text-xs font-semibold text-muted-foreground">
            Pergunta que abre o novo ciclo
          </p>
          <p className="mt-1">{NEXT_CYCLE_QUESTION}</p>
          <div className="mt-2 flex flex-wrap gap-x-4">
            <a
              href="/ivo-integral/preparar-q1"
              className="inline-flex min-h-11 items-center gap-1 font-medium text-primary underline"
            >
              Preparar a próxima escuta (Q1) <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
            <a
              href="/academia"
              className="inline-flex min-h-11 items-center text-primary underline"
            >
              Praticar na Academia
            </a>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Registrar a decisão de manter, ajustar ou encerrar na organização ainda não tem suporte de
          gravação: hoje a orientação é só de leitura.
        </p>
      </section>
    </div>
  );
}

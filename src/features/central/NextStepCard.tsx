// Central · cartão "Próximo passo". Decide sobre o que já existe: resolveGuideEntry (ordem
// tarefa → etapa ativa → mapa) e operationalCta (fluxo verificado NO AMBIENTE e capacidade
// confirmada pelo SERVIDOR). No máximo UM botão primário.
import type { GuideLens } from "@/domain/guide/guide-types";
import { operationalCta, resolveGuideEntry, type GuideServerContext } from "@/lib/guide/guide-entry";
import { STATION_CAPABILITY } from "@/lib/central/central-stations";

const PRIMARY =
  "inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-4 text-center text-sm font-medium text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
const SECONDARY = "inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Leva à etapa no Guia da minha jornada, no perfil da sessão. */
export function studyHref(lens: GuideLens, ctx: Pick<GuideServerContext, "perspective"> | null): string {
  return `/ivo-integral/guia?etapa=${lens}${ctx ? `&perfil=${ctx.perspective}` : ""}`;
}

export function NextStepCard({ context, demo = false }: { context: GuideServerContext | null; demo?: boolean }) {
  const entry = resolveGuideEntry(context);
  // Na demonstração nunca há CTA operacional: só "Estudar este passo".
  const ctaFor = (capability: string | undefined) => (demo ? null : operationalCta(capability, context));

  let kicker: string;
  let title: string;
  let text: string;
  let primary: { label: string; href: string } | null = null;
  let note: string | null = null;
  let options: { label: string; href: string }[] = [];

  if (entry.kind === "task") {
    const cta = ctaFor(entry.task.capability);
    kicker = `Próximo passo · ${entry.task.lens}`;
    title = entry.task.title;
    text = `Quem recebe a entrega: ${entry.task.recipient}.`;
    primary = cta ?? { label: "Estudar este passo", href: studyHref(entry.task.lens, context) };
    if (!cta) note = demo ? "Demonstração: o botão leva ao estudo do passo, nunca à tela operacional." : "Neste ambiente o fluxo ainda está em liberação: por enquanto, estude o passo no guia.";
  } else if (entry.kind === "stage") {
    const cta = ctaFor(STATION_CAPABILITY[entry.lens]);
    kicker = `Etapa ativa · ${entry.lens}`;
    title = "Nada pendente para você agora";
    text = `Você não tem tarefa em aberto no ciclo. A etapa ativa da organização é o ${entry.lens}.`;
    primary = cta ?? { label: "Estudar este passo", href: studyHref(entry.lens, context) };
  } else if (entry.reason === "several_tasks") {
    kicker = "Próximo passo";
    title = "Você tem mais de uma tarefa em aberto";
    text = "Nenhuma tem prioridade reconhecida pelo fluxo. Escolha por onde começar.";
    options = entry.options.map((o) => ({ label: o.label, href: studyHref(o.lens, context) }));
  } else {
    kicker = "Próximo passo";
    title = "Nada pendente para você agora";
    text =
      entry.reason === "no_context"
        ? "O estado do ciclo não está disponível nesta sessão."
        : "Não há etapa ativa do ciclo para a sua organização neste momento. Quando houver, o próximo passo aparece aqui.";
    options = entry.options.map((o) => ({ label: o.label, href: studyHref(o.lens, context) }));
  }

  return (
    <section aria-labelledby="central-next-title" className="min-w-0 space-y-3 rounded-xl border border-border border-l-8 border-l-accent bg-card p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{kicker}</p>
      <h2 id="central-next-title" className="break-words font-serif text-xl">{title}</h2>
      <p className="break-words text-sm">{text}</p>
      {primary ? (
        <div className="space-y-1">
          <a href={primary.href} className={PRIMARY} data-primary="true">
            {primary.label}
          </a>
          {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
        </div>
      ) : null}
      {options.length > 0 ? (
        <ul className="flex flex-wrap gap-x-4" aria-label="Etapas e tarefas para abrir">
          {options.map((o) => (
            <li key={`${o.label}-${o.href}`}>
              <a href={o.href} className={SECONDARY}>{o.label}</a>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

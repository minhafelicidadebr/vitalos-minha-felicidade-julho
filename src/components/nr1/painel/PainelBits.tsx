// Peças pequenas do painel: selo de demonstração, janela "i" pedagógica e bloco "a fazer".
import { useState, type ReactNode } from "react";
import { CircleDashed, Info, ShieldCheck, Target } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { ARVORE_GRO_Q1_V1 } from "@/domain/nr1/gro-tree/arvore-gro";
import { PAINEL_COPY, PAINEL_PENDING_COPY } from "@/domain/nr1/painel-copy";

/** Selo obrigatório em cada bloco no modo demonstração (I5). */
export function DemoStamp({ onDark = false }: { onDark?: boolean }) {
  return (
    <span
      data-demo-stamp=""
      className={cn(
        "inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide",
        onDark ? "bg-institutional-gold text-institutional-deep" : "bg-accent text-accent-foreground",
      )}
    >
      {PAINEL_COPY.demoStamp}
    </span>
  );
}

export interface GuideContent {
  title: string;
  meaning: string;
  next: string;
  limit: string;
}

/** Janela "i": o que significa · próxima decisão · limite de interpretação. */
export function GuideButton({ guide, label }: { guide: GuideContent; label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-1.5 inline-flex min-h-9 items-center gap-1 rounded-md text-[11px] font-semibold text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{label}</span>
        <span className="sr-only">: {guide.title}</span>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="pr-5 font-serif text-2xl leading-tight">{guide.title}</DialogTitle>
            <DialogDescription className="text-xs">{PAINEL_COPY.disclaimer}</DialogDescription>
          </DialogHeader>
          <div className="space-y-5 pt-2">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider">O que significa</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{guide.meaning}</p>
            </div>
            <div className="border-l-2 border-primary pl-4">
              <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                <Target className="h-4 w-4 text-primary" aria-hidden="true" />
                Próxima decisão
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{guide.next}</p>
            </div>
            <div className="border-t border-border pt-4">
              <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="h-4 w-4 text-phase-2" aria-hidden="true" />
                Limite de interpretação
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{guide.limit}</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Cartão-padrão do painel, com filete colorido opcional e selo de demonstração. */
export function PainelCard({
  title,
  label,
  demo,
  stripe,
  aside,
  children,
  className,
  id,
}: {
  id?: string;
  title?: ReactNode;
  label?: string;
  demo: boolean;
  stripe?: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} aria-label={label} className={cn("relative scroll-mt-24 overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6", className)}>
      {stripe && <div aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-1", stripe)} />}
      {(title || demo || aside) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {title}
            {demo && <DemoStamp />}
          </div>
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

/** Bloco da visão geral que fica no lugar, em "a fazer", com a folha que o libera. Sem número. */
export function PendingBlock({ n, title, leaf, why }: { n: number; title: string; leaf: { folha: string; fatias: readonly string[] }; why: string }) {
  const folha = ARVORE_GRO_Q1_V1.folhas.find((f) => f.id === leaf.folha);
  return (
    <section
      aria-label={title}
      data-pending-block={n}
      className="flex flex-col justify-between rounded-2xl border border-dashed border-border bg-card/60 p-5"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            <CircleDashed className="h-3.5 w-3.5" aria-hidden="true" />
            {PAINEL_PENDING_COPY.stamp}
          </p>
          <span className="font-mono text-[10.5px] text-muted-foreground">#{n}</span>
        </div>
        <h2 className="mt-2 font-serif text-lg font-semibold">{title}</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{why}</p>
      </div>
      <p className="mt-3 border-t border-border pt-2.5 text-[11px] font-semibold">
        {PAINEL_PENDING_COPY.unlocks(leaf.folha, leaf.fatias)}
        {folha && <span className="font-normal text-muted-foreground"> · {folha.titulo}</span>}
      </p>
    </section>
  );
}

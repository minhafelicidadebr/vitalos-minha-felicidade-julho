// Bloco 1 · hero escuro "Cuidar. Decidir. Acompanhar." com data de referência e os botões
// Roteiro e Gerenciar ciclos. A data de referência vem do servidor (P2).
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PAINEL_COPY } from "@/domain/nr1/painel-copy";
import { DemoStamp } from "./PainelBits";

export function formatReferenceDate(isoDate: string): string {
  const d = new Date(`${isoDate}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? isoDate : d.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" });
}

export function PainelHero({
  orgName,
  referenceDate,
  demo,
  onRoteiro,
  canManage = true,
}: {
  orgName: string;
  referenceDate: string;
  demo: boolean;
  onRoteiro: () => void;
  /** Leitura executiva não recebe o atalho de gestão de ciclos. */
  canManage?: boolean;
}) {
  return (
    <header className="relative overflow-hidden rounded-2xl bg-institutional-deep px-5 py-6 text-white shadow-sm sm:px-7 sm:py-7 dark:border dark:border-border">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-phase-1 via-phase-2 to-phase-4" />
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-institutional-gold">{PAINEL_COPY.hero.eyebrow}</p>
            <span className="min-w-0 truncate border-l border-white/20 pl-2 text-[11px] font-medium text-white/75">{orgName}</span>
            {demo && <DemoStamp onDark />}
          </div>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl">{PAINEL_COPY.hero.title}</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/80">{PAINEL_COPY.hero.lead}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
          <div className="pr-2 sm:border-r sm:border-white/15 sm:text-right">
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-white/65">{PAINEL_COPY.hero.reference}</p>
            <p className="text-xs font-semibold text-white">{formatReferenceDate(referenceDate)}</p>
          </div>
          <button
            type="button"
            onClick={onRoteiro}
            className="inline-flex min-h-11 items-center rounded-xl border border-white/25 bg-white/5 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-institutional-gold"
          >
            {PAINEL_COPY.hero.roteiro}
          </button>
          {canManage && (
          <Link
            to="/ondas"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-institutional-gold px-4 text-xs font-bold text-institutional-deep shadow-xs transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span>{PAINEL_COPY.hero.ciclos}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          )}
        </div>
      </div>
    </header>
  );
}

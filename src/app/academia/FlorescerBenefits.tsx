import { useId } from "react";
import { ArrowRight, BookOpen, HeartHandshake, LockKeyhole } from "lucide-react";
import instituteLogo from "../../assets/proposal/instituto-logo-on-dark.webp";
import { AcademyEditorialHeader } from "./AcademyEditorialHeader";
import { BenefitOfferPilot } from "./BenefitOfferPilot";
import { familyCampaignDemo } from "./family-campaign-demo";

const familyCourse = {
  ...familyCampaignDemo,
  description: "Um curso do Instituto Felicidade para Todos para adolescentes e suas famílias explorarem o bem-estar no dia a dia.",
  purpose: "Uma oportunidade para abrir conversas em família sobre emoções, relações e hábitos de bem-estar.",
};

export function FlorescerBenefits({ showPilot = false }: { showPilot?: boolean } = {}) {
  const vitrineId = useId();
  const { title, description, purpose, sector, completed: earned, target } = familyCourse;
  const percent = Math.min(100, Math.floor((earned / target) * 100));
  const remaining = Math.max(0, target - earned);
  const format = new Intl.NumberFormat("pt-BR");
  return <section aria-label="Meta coletiva de aprendizagem" className="overflow-hidden rounded-2xl border border-[#c9a227]/40 bg-card">
    {showPilot ? <div className="px-4 pt-4">
      <AcademyEditorialHeader section="families" targetId={vitrineId} actionLabel="Ir para a Vitrine" />
    </div> : <div className="grid gap-3 bg-[#132b22] p-4 text-white sm:grid-cols-[1fr_auto] sm:items-center">
      <div>
        <p className="flex items-center gap-2 text-xs font-semibold text-[#f3d889]"><BookOpen aria-hidden className="size-4 shrink-0" /> Benefício coletivo · Prévia</p>
        <h3 className="mt-2 font-serif text-xl leading-snug">{title}</h3>
      </div>
      <img src={instituteLogo} alt="Instituto Felicidade para Todos" className="h-auto w-28 object-contain sm:w-32" />
    </div>}
    <div className="space-y-4 p-4 text-sm">
      {!showPilot && <p>{description}</p>}
      <div className="space-y-2 rounded-xl border border-border bg-background p-3">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <p className="flex items-center gap-2 font-semibold"><HeartHandshake aria-hidden className="size-4 shrink-0 text-primary" /> Meta do setor de {sector}</p>
          <p className="font-semibold tabular-nums">{format.format(earned)} de {format.format(target)} participações</p>
        </div>
        <progress aria-label="Participação demonstrativa do setor" value={earned} max={target} className="block h-2.5 w-full appearance-none overflow-hidden rounded-full [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-[#c9a227] [&::-moz-progress-bar]:bg-[#c9a227]" />
        <p className="flex items-start gap-2 text-muted-foreground"><LockKeyhole aria-hidden className="mt-0.5 size-4 shrink-0" /> <span>{percent}% da meta · Faltam {format.format(remaining)} participações no cenário demonstrativo.</span></p>
      </div>
      {!showPilot && <details className="rounded-xl border border-border px-3">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold text-primary">Por que este curso importa?</summary>
        <p className="pb-3">{purpose} Neste exemplo, alcançar a meta habilitaria acesso gratuito ao curso completo para familiares elegíveis do setor.</p>
      </details>}
      {showPilot ? <BenefitOfferPilot disclosureId={vitrineId} /> : <details className="rounded-xl border border-border px-3">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold text-primary"><span className="inline-flex items-center gap-2">Ver benefícios na Vitrine do Bem Comum <ArrowRight aria-hidden className="size-4" /></span></summary>
        <div className="space-y-2 pb-3">
          <p className="text-xs font-semibold text-muted-foreground">Catálogo demonstrativo</p>
          <p className="font-semibold">{title}</p>
          <p>Benefício familiar do setor · Meta coletiva em andamento.</p>
          <p className="text-muted-foreground">A prévia ilustra uma campanha. A oferta, a meta e o público elegível dependem da configuração da organização.</p>
        </div>
      </details>}
      <a href="/vitrine#vitrine-campanha" className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline underline-offset-4">Acompanhar campanha na Vitrine <ArrowRight aria-hidden className="size-4" /></a>
    </div>
  </section>;
}

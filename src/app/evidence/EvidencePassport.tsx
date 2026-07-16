// Evidence Passport — o selo de honestidade científica do VitalOS.
//
// Renderiza EXCLUSIVAMENTE a saída de buildPassport(): todo texto de status é
// derivado dos códigos do registro congelado. Nenhuma string de confiança é
// digitada aqui — é o fix por construção do bug RECOG-2020 (protótipo que
// exibia "verificado" para estudo pendente).

import { useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Briefcase,
  CalendarCheck2,
  Eye,
  FileText,
  FlaskConical,
  Gauge,
  IdCard,
  Info,
  Layers,
  Link2,
  Scale,
  StickyNote,
  Tags,
  Target,
  User,
  type LucideIcon,
} from "lucide-react";
import { buildPassport, type EvidenceStudy, type PassportLevel } from "@/engine/evidence/passport-engine";

const LEVELS: { id: PassportLevel; label: string; hint: string; icon: LucideIcon }[] = [
  { id: "humano", label: "Humano", hint: "para qualquer pessoa", icon: User },
  { id: "profissional", label: "Profissional", hint: "RH · SST · CHRO", icon: Briefcase },
  { id: "auditoria", label: "Auditoria", hint: "DPO · jurídico", icon: Scale },
];

/** Decorativo — mapeia os labels fechados que passport-engine.ts gera; label novo cai no fallback. */
const LINE_ICONS: Record<string, LucideIcon> = {
  "Confiança": Gauge,
  "Fonte": BookOpen,
  DOI: Link2,
  Desenho: FlaskConical,
  Alinhamento: Target,
  "Acesso na verificação": Eye,
  "Códigos": Tags,
  "Última verificação": CalendarCheck2,
  "Ocorrências consolidadas": Layers,
  "Notas": StickyNote,
  Claim: FileText,
};

export function EvidencePassport({
  study,
  role,
  defaultLevel = "humano",
}: {
  study: EvidenceStudy;
  /** "principal" | "complementar" — posição no orçamento de evidência da atividade. */
  role?: string;
  defaultLevel?: PassportLevel;
}) {
  const [level, setLevel] = useState<PassportLevel>(defaultLevel);
  const passport = buildPassport(study, level);

  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          <IdCard className="h-3.5 w-3.5 text-primary" aria-hidden />
          Passaporte de Evidência{role ? ` · fonte ${role}` : ""}
        </p>
        <div
          className="flex rounded-lg border border-border/70 bg-muted/40 p-0.5"
          role="group"
          aria-label="Nível de leitura do passaporte"
        >
          {LEVELS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLevel(l.id)}
              aria-pressed={level === l.id}
              title={l.hint}
              className={`flex min-h-8 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${
                level === l.id
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <l.icon className="h-3.5 w-3.5" aria-hidden />
              {l.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-card-foreground">{passport.claim}</p>

      {passport.caveat && (
        <div
          className="mt-3 flex gap-2 rounded-r-lg border-l-4 border-amber-400 bg-amber-50/60 px-3 py-2 dark:bg-amber-950/20"
          role="note"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
            aria-hidden
          />
          <p className="text-xs leading-relaxed text-amber-900 dark:text-amber-300">
            <span className="font-semibold">Ressalva obrigatória: </span>
            {passport.caveat}
          </p>
        </div>
      )}

      <dl className="mt-3 space-y-1.5">
        {passport.lines.map((line) => {
          const LineIcon = LINE_ICONS[line.label] ?? Info;
          return (
            <div key={line.label} className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
              <dt className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-muted-foreground sm:w-44">
                <LineIcon className="h-3.5 w-3.5 text-primary/70" aria-hidden />
                {line.label}
              </dt>
              <dd className="text-xs leading-relaxed text-card-foreground">{line.value}</dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

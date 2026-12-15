import { cycleOfInstant, formatCycleKey } from "@/domain/ivo/cycle-key";
import { assertNormalizedLensReading } from "@/engine/ivo/lens-contract";
import type { IvoQ2View } from "./ivo-views";
import { validDay, todayInSaoPaulo } from "./local-date";

function matchesOrigin({ reading: r, wave, cycleKey }: IvoQ2View) {
  try {
    assertNormalizedLensReading(r);
    return (
      r.lens === "fibt" &&
      r.quarter === "Q2" &&
      r.cycleKey === cycleKey &&
      formatCycleKey(cycleOfInstant(wave.createdAt)) === cycleKey &&
      !!wave.id &&
      r.evidenceReferences.length === 1 &&
      r.evidenceReferences[0] === `wave:${wave.id}`
    );
  } catch {
    // Contract errors may contain cohort identifiers.
    return false;
  }
}

export function readingPassport(view: IvoQ2View) {
  const { reading: r, methodology: m, privacy, wave, overall } = view;
  const issues: string[] = [];
  const origin = matchesOrigin(view);
  if (!origin) issues.push("Revisar o vínculo da leitura com a onda e o ciclo.");
  const version = m.waveInstrumentVersion;
  if (
    m.instrumentId !== "fib_t" ||
    !version.trim() ||
    version === "não confirmada" ||
    version !== r.instrumentVersion ||
    version !== m.manifestVersion ||
    m.calculationVersion !== r.calculationVersion ||
    r.calculationVersion !== `fibt-manifest/${version}`
  )
    issues.push("Conferir as versões do instrumento, do manifesto e do cálculo.");
  const threshold =
    Number.isInteger(m.kMin) && m.kMin >= 5 && m.kMin === r.kMin && m.kMin === privacy.kMin;
  if (!threshold) issues.push("Conciliar os limites de publicação.");
  const sectors = new Map(view.sectors.map((s) => [s.key, s.group]));
  const aligned =
    origin &&
    sectors.size === view.sectors.length &&
    sectors.size === r.cohorts.length &&
    new Set(r.cohorts.map((c) => c.cohortKey)).size === sectors.size &&
    r.cohorts.every(
      (c) =>
        sectors.has(c.cohortKey) &&
        (sectors.get(c.cohortKey) === "available") === (c.publication === "published"),
    );
  const published = origin && r.cohorts.some((c) => c.publication === "published");
  if (
    origin &&
    (!aligned ||
      published !== (overall === "available") ||
      published !== (r.publicationStatus === "published"))
  )
    issues.push("Conferir o estado de publicação dos recortes.");
  const consulted = new Date(r.generatedAt);
  const day = r.measuredOn ?? null;
  const measuredOn =
    origin &&
    validDay(day) &&
    Number.isFinite(consulted.getTime()) &&
    day >= todayInSaoPaulo(new Date(wave.createdAt)) &&
    day <= todayInSaoPaulo(consulted)
      ? day
      : null;
  const scope = issues.length
    ? "Revisão necessária antes de interpretar esta leitura."
    : published
      ? r.cohorts.every((c) => c.publication === "published")
        ? "Todos os recortes foram publicados."
        : "Publicação parcial. Considere apenas os recortes publicados."
      : overall === "protected"
        ? "Leitura protegida ou pendente de publicação."
        : overall === "collecting"
          ? "Coleta em andamento, sem publicação."
          : "Sem leitura publicada.";
  return {
    state: issues.length ? ("review" as const) : overall,
    issues,
    scope,
    measuredOn,
    threshold: threshold ? m.kMin : null,
    source: origin ? wave.label : null,
  };
}

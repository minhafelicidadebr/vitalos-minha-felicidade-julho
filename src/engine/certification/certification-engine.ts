// Certification engine — puro. Computa a elegibilidade ao Selo Empresa Viva a
// partir do ARCO inteiro (IVO, evidência, consentimento, NR-1), não de um badge
// hardcoded. Princípio Fable 5: o selo não se compra — exige PROVA real. O
// critério-âncora é "transformação comprovada" (um experimento que funcionou):
// é o que faz o auditor/investidor/candidato confiarem. Nunca importa de domain/.

export type CriterionStatus = "cumprido" | "parcial" | "nao_cumprido";

export type SealTier = "nao_elegivel" | "em_jornada" | "empresa_viva" | "referencia";

export interface CertificationInput {
  ivoScore: number | null;
  previousIvoScore: number | null; // ciclo anterior (para "sustentado em 2 temporadas")
  participationPct: number | null;
  experimentsConfirmed: number; // do evidence-engine (confirmado/superou)
  domainBReady: boolean; // trilha GRO/NR-1 com evidências
  consentCoveragePct: number | null; // adesão do Trust Ledger
  kAnonRespected: boolean;
}

export interface CertConfig {
  maturityMin: number; // faixa mínima para o selo (ex.: 650 "Sustentável")
  minParticipation: number;
  minExperiments: number;
  minConsentCoverage: number;
}

export const DEFAULT_CERT_CONFIG: CertConfig = {
  maturityMin: 650,
  minParticipation: 70,
  minExperiments: 1,
  minConsentCoverage: 80,
};

export interface CriterionResult {
  id: string;
  label: string;
  essential: boolean;
  status: CriterionStatus;
  value: string; // o que foi medido
  target: string; // o alvo
  note: string;
}

export interface CertificationResult {
  tier: SealTier;
  tierLabel: string;
  granted: boolean; // o selo está concedido?
  criteria: CriterionResult[];
  essentialMet: number;
  essentialTotal: number;
  gaps: string[]; // o que falta para conquistar/elevar o selo
}

const TIER_LABEL: Record<SealTier, string> = {
  nao_elegivel: "Ainda não elegível",
  em_jornada: "Em jornada",
  empresa_viva: "Empresa Viva",
  referencia: "Empresa Viva · Referência",
};

export function certify(
  input: CertificationInput,
  config: CertConfig = DEFAULT_CERT_CONFIG,
): CertificationResult {
  const criteria: CriterionResult[] = [];

  const valid = (n: number | null, max: number) =>
    n !== null && Number.isFinite(n) && n >= 0 && n <= max ? n : null;
  const ivoScore = valid(input.ivoScore, 1000);
  const previousIvoScore = valid(input.previousIvoScore, 1000);
  const participationPct = valid(input.participationPct, 100);
  const consentCoveragePct = valid(input.consentCoveragePct, 100);
  const comparable = ivoScore !== null && previousIvoScore !== null;
  // C1 — Medição viva (essencial): mede em ≥2 ciclos + participação.
  const measured = comparable && ivoScore > 0 && previousIvoScore > 0;
  const c1: CriterionStatus =
    !measured || participationPct === null
      ? "nao_cumprido"
      : participationPct >= config.minParticipation
        ? "cumprido"
        : "parcial";
  criteria.push({
    id: "medicao_viva",
    label: "Medição viva em 2 ciclos",
    essential: true,
    status: c1,
    value: `${measured ? "2 ciclos" : "2 ciclos não confirmados"} · participação ${participationPct === null ? "não aferida" : participationPct + "%"}`,
    target: `≥ 2 ciclos · participação ≥ ${config.minParticipation}%`,
    note:
      c1 === "cumprido"
        ? "A vitalidade é medida com continuidade e adesão suficiente."
        : "Medir em ciclos consecutivos com participação alta sustenta a comparação.",
  });

  // C2 — Maturidade sustentada (essencial): IVO na faixa em 2 temporadas.
  const bothInRange =
    comparable && ivoScore >= config.maturityMin && previousIvoScore >= config.maturityMin;
  const c2: CriterionStatus = bothInRange
    ? "cumprido"
    : comparable && ivoScore >= config.maturityMin - 50
      ? "parcial"
      : "nao_cumprido";
  criteria.push({
    id: "maturidade",
    label: `IVO ≥ ${config.maturityMin} sustentado`,
    essential: true,
    status: c2,
    value: !comparable ? "IVO indisponível" : `IVO ${ivoScore} (anterior ${previousIvoScore})`,
    target: `≥ ${config.maturityMin} por 2 temporadas`,
    note: !comparable
      ? "São necessárias duas leituras comparáveis do IVO."
      : bothInRange
        ? "Maturidade na faixa, sustentada entre temporadas."
        : ivoScore >= config.maturityMin
          ? "1ª temporada na faixa — falta sustentar no próximo ciclo."
          : `Faltam ${Math.max(0, config.maturityMin - ivoScore)} pts para entrar na faixa.`,
  });

  // C3 — Transformação comprovada (essencial, âncora): experimento com efeito.
  const c3: CriterionStatus =
    input.experimentsConfirmed >= config.minExperiments ? "cumprido" : "nao_cumprido";
  criteria.push({
    id: "transformacao",
    label: "Transformação comprovada",
    essential: true,
    status: c3,
    value: `${input.experimentsConfirmed} experimento(s) com efeito medido`,
    target: `≥ ${config.minExperiments} confirmado no Culture Lab`,
    note:
      c3 === "cumprido"
        ? "Pelo menos um experimento concluído teve efeito medido pelo critério do Culture Lab (diferença-em-diferenças)."
        : "O selo exige prova: um experimento concluído com efeito confirmado.",
  });

  // C4 — Risco psicossocial endereçado (NR-1/GRO) — eleva ao tier Referência.
  const c4: CriterionStatus = input.domainBReady ? "cumprido" : "nao_cumprido";
  criteria.push({
    id: "risco_nr1",
    label: "Risco psicossocial endereçado (NR-1)",
    essential: false,
    status: c4,
    value: input.domainBReady ? "Trilha GRO com evidências" : "Trilha GRO pendente",
    target: "GRO/PGR com evidências organizadas",
    note: input.domainBReady
      ? "Domínio B preparado, com rastro auditável para o profissional habilitado."
      : "Organizar a trilha GRO eleva o selo ao nível Referência.",
  });

  // C5 — Confiança e consentimento — eleva ao tier Referência.
  const c5: CriterionStatus =
    consentCoveragePct === null || !input.kAnonRespected
      ? "nao_cumprido"
      : consentCoveragePct >= config.minConsentCoverage
        ? "cumprido"
        : "parcial";
  criteria.push({
    id: "confianca",
    label: "Confiança e consentimento ativos",
    essential: false,
    status: c5,
    value: `consentimento ${consentCoveragePct === null ? "não aferido" : consentCoveragePct + "%"} · k-anonimato ${input.kAnonRespected ? "ok" : "violado"}`,
    target: `consentimento ≥ ${config.minConsentCoverage}% · k-anon sempre`,
    note:
      consentCoveragePct === null
        ? "Cobertura de consentimento indisponível."
        : c5 === "cumprido"
          ? "Trust Ledger ativo e privacidade preservada por arquitetura."
          : "Ampliar a adesão ao consentimento fortalece a confiança e o selo.",
  });

  const essentials = criteria.filter((c) => c.essential);
  const essentialMet = essentials.filter((c) => c.status === "cumprido").length;
  const allEssentialMet = essentialMet === essentials.length;
  const allMet = criteria.every((c) => c.status === "cumprido");

  let tier: SealTier;
  if (allMet) tier = "referencia";
  else if (allEssentialMet) tier = "empresa_viva";
  else if (c1 !== "nao_cumprido") tier = "em_jornada";
  else tier = "nao_elegivel";

  const granted = tier === "empresa_viva" || tier === "referencia";

  const gaps = criteria
    .filter((c) => c.status !== "cumprido")
    .map((c) => `${c.essential ? "[essencial] " : ""}${c.label}: ${c.note}`);

  return {
    tier,
    tierLabel: TIER_LABEL[tier],
    granted,
    criteria,
    essentialMet,
    essentialTotal: essentials.length,
    gaps,
  };
}

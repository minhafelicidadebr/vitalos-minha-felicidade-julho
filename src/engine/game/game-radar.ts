// Game da Felicidade · radar coletivo. Puro e setor-agnóstico (nunca importa de domain/).
// Lê uma campanha JÁ autorizada (agregado da organização) e devolve o que a faixa mostra:
// unidade explícita, avanço, quanto falta e o estado do compromisso. Não credita nada:
// abrir, voltar ou circular pelo catálogo nunca gera FT. Saldo individual não passa por aqui.

export type RadarStage = "mensurar" | "educar" | "transformar" | "evoluir";
/** A unidade da campanha é preservada: FT coletivos, participações ou percentual. */
export type RadarUnit = "ft" | "participacoes" | "percentual";
/** Meta, oferta e entrega são acontecimentos distintos. */
export type RadarCommitment =
  "meta_em_andamento" | "meta_alcancada" | "oferta_confirmada" | "entrega_comprovada";

export interface CampaignReading {
  id: string;
  stage: RadarStage;
  missionId: string;
  missionTitle: string;
  benefitTitle: string;
  unit: RadarUnit;
  current: number;
  target: number;
  /** Quem avança junto e em que período (sempre exibidos junto do número). */
  group: string;
  period: string;
  /** ISO da última leitura conhecida. */
  updatedAt: string;
  origin: "demonstracao" | "institucional";
  commitment: RadarCommitment;
}

export type RadarState =
  | { kind: "loading" }
  | { kind: "none" }
  | { kind: "protected" }
  | { kind: "unavailable" }
  | { kind: "ready"; reading: CampaignReading };

export const STAGE_LABEL: Record<RadarStage, string> = {
  mensurar: "Mensurar",
  educar: "Educar",
  transformar: "Transformar",
  evoluir: "Evoluir",
};

export function unitLabel(unit: RadarUnit, amount: number): string {
  if (unit === "ft") return "FT coletivos";
  if (unit === "participacoes") return amount === 1 ? "participação" : "participações";
  return "%";
}

export interface RadarProgress {
  /** Arredondado para baixo: nunca anuncia 100% antes de a meta ser alcançada. */
  percent: number;
  remaining: number;
  reached: boolean;
  /** Ex.: "240 de 300 FT coletivos · 80%". */
  label: string;
  /** Ex.: "Faltam 60 FT para alcançar a meta." */
  remainingLabel: string;
}

/** null quando a leitura não é válida (meta zero, negativa ou números não finitos). */
export function radarProgress(reading: CampaignReading): RadarProgress | null {
  const { current, target, unit } = reading;
  if (!Number.isFinite(current) || !Number.isFinite(target) || target <= 0 || current < 0)
    return null;
  const reached = current >= target;
  const percent = reached ? 100 : Math.floor((current / target) * 100);
  const remaining = Math.max(0, target - current);
  const label =
    unit === "percentual"
      ? `${current}% de ${target}% da meta`
      : `${current} de ${target} ${unitLabel(unit, target)} · ${percent}%`;
  const short = unit === "ft" ? "FT" : unitLabel(unit, remaining);
  const remainingLabel = reached
    ? "Meta alcançada. A entrega aparece aqui quando for confirmada."
    : unit === "percentual"
      ? `Faltam ${remaining} pontos percentuais para alcançar a meta.`
      : `Faltam ${remaining} ${short} para alcançar a meta.`;
  return { percent, remaining, reached, label, remainingLabel };
}

/** Texto que mantém a leitura numérica e o estado da oferta/entrega coerentes. */
export function radarCommitmentMessage(reading: CampaignReading, progress: RadarProgress): string {
  if (reading.commitment === "meta_em_andamento") {
    return progress.reached
      ? "O alvo numérico foi alcançado; a campanha ainda registra a meta em andamento."
      : progress.remainingLabel;
  }
  if (reading.commitment === "meta_alcancada") {
    return progress.reached
      ? "Meta alcançada. A oferta ainda não foi confirmada."
      : "A campanha registra a meta alcançada, mas a leitura numérica está abaixo do alvo. A oferta ainda não foi confirmada.";
  }
  if (reading.commitment === "oferta_confirmada") {
    return progress.reached
      ? "Oferta confirmada. A entrega ainda aguarda comprovação."
      : "Oferta confirmada; a leitura numérica está abaixo do alvo. A entrega ainda aguarda comprovação.";
  }
  return progress.reached
    ? "Entrega comprovada."
    : "Entrega comprovada; a leitura numérica está abaixo do alvo.";
}

export const COMMITMENT_LABEL: Record<RadarCommitment, string> = {
  meta_em_andamento: "Meta em andamento",
  meta_alcancada: "Meta alcançada · entrega ainda não confirmada",
  oferta_confirmada: "Oferta confirmada · entrega pendente",
  entrega_comprovada: "Entrega comprovada",
};

/** Leitura mais antiga que o limite representa só o último estado conhecido. */
export function isStale(updatedAt: string, now: Date, maxAgeDays = 7): boolean {
  const at = Date.parse(updatedAt);
  if (!Number.isFinite(at)) return true;
  return now.getTime() - at > maxAgeDays * 86_400_000;
}

// ── Filtro da Lojinha (só identificadores publicáveis na URL) ────────────────

export interface LojinhaSearch {
  etapa?: RadarStage;
  missao?: string;
  de?: "academia";
}

const STAGES = Object.keys(STAGE_LABEL) as RadarStage[];
const SAFE_ID = /^[a-z0-9-]{1,48}$/;

/** Saneia a URL: etapa conhecida, missão com id publicável e origem conhecida; o resto cai. */
export function parseLojinhaSearch(raw: Record<string, unknown>): LojinhaSearch {
  const etapa = STAGES.includes(raw.etapa as RadarStage) ? (raw.etapa as RadarStage) : undefined;
  const missao =
    typeof raw.missao === "string" && SAFE_ID.test(raw.missao) ? raw.missao : undefined;
  const de = raw.de === "academia" ? "academia" : undefined;
  return { ...(etapa && { etapa }), ...(missao && { missao }), ...(de && { de }) };
}

export interface MissionLinkedOffer {
  id: string;
  title: string;
  missions: readonly string[];
  stages: readonly RadarStage[];
  available: boolean;
}

/** Ofertas distintas, disponíveis, ligadas à missão (uma oferta conta uma vez). */
export function offersForMission<T extends MissionLinkedOffer>(
  offers: readonly T[],
  missionId: string,
): T[] {
  const seen = new Set<string>();
  return offers.filter((offer) => {
    if (!offer.available || !offer.missions.includes(missionId) || seen.has(offer.id)) return false;
    seen.add(offer.id);
    return true;
  });
}

/**
 * Simulação de recompensa do gestor. Três números que NÃO se confundem:
 * - FT concedido: reconhecimento por participação de cada pessoa (nunca por desempenho);
 * - FT da meta: soma coletiva que libera o benefício para o grupo;
 * - custo de resgate: FT que uma pessoa usaria para escolher o benefício (0 = benefício coletivo).
 * Só valida e descreve; não grava, não publica e não movimenta saldo.
 */
export interface RewardConfig {
  grantedPerParticipation: number;
  goal: number;
  redemptionCost: number;
}
export type RewardCheck =
  | { ok: true; lines: [string, string, string]; participationsToGoal: number }
  | { ok: false; error: string };

export function checkRewardConfig(c: RewardConfig): RewardCheck {
  const whole = (n: number) => Number.isInteger(n) && n >= 0;
  if (!whole(c.grantedPerParticipation) || c.grantedPerParticipation === 0)
    return {
      ok: false,
      error: "Informe quantos FT cada participação concede (número inteiro maior que zero).",
    };
  if (!whole(c.goal) || c.goal === 0)
    return { ok: false, error: "Informe a meta coletiva em FT (número inteiro maior que zero)." };
  if (!whole(c.redemptionCost))
    return { ok: false, error: "O custo de resgate deve ser um número inteiro, zero ou maior." };
  return {
    ok: true,
    participationsToGoal: Math.ceil(c.goal / c.grantedPerParticipation),
    lines: [
      `FT concedido: ${c.grantedPerParticipation} FT por participação.`,
      `FT da meta: ${c.goal} FT coletivos liberam o benefício para o grupo.`,
      c.redemptionCost === 0
        ? "Custo de resgate: nenhum — benefício coletivo, ninguém gasta FT."
        : `Custo de resgate: ${c.redemptionCost} FT por pessoa que escolher o benefício.`,
    ],
  };
}

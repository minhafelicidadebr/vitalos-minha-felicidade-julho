// E1 · Evento sentinela — PROTÓTIPO de triagem protegida (NR-1 1.5.4.2; Lei 14.457/2022).
//
// O que faz: dado um conjunto de respostas (SÓ no servidor, nunca no cliente) e uma regra por
// item de comportamento ofensivo (itens 20–23 da II-Br curta), decide, por recorte, se há sinal
// que pede TRIAGEM PROTEGIDA pelo canal adequado. Não pontua, não soma, não entra em zona,
// faixa, matriz ou média: a saída não tem número nenhum — nem contagem, nem percentual.
//
// Gatilho (decisão da fundadora, 09/12/2026, ensaio local): nos itens 20–23 (codificados 0–1 na
// II-Br curta), qualquer "sim" (código 1) aciona a triagem SINTÉTICA. Não há regra de frequência.
// Para coleta real o recurso continua DESLIGADO: o contrato real vem com calibração pendente e o
// contrato sintético recusa rodar sobre dados que não sejam sintéticos (`dataOrigin`).
//
// Privacidade (anti-inferência), três barreiras ESTRUTURAIS — nenhuma depende do valor oculto:
//  1. Recorte com n < k: estado "protected", sem valor.
//  2. Total (pai): só divulga quando o valor é dedutível do que já foi divulgado — todos os
//     recortes visíveis, ou algum recorte visível com sinal. Senão "withheld". Assim o total
//     nunca permite subtrair um recorte protegido (supressão por diferença).
//  3. Uma única partição divulgada por publicação (`disclosurePartition`): recortes
//     complementares de partições diferentes (ex.: área × turno) se cruzariam em células
//     pequenas. As demais partições ficam "not_disclosed" por construção.
//  Entre publicações da mesma onda vale `sentinelPublicationDecision` (lote mínimo k, nunca
//  republicar com delta menor; queda de n por revogação retira a publicação).
//
// Engine ≠ Domínio: só códigos; rótulos e textos em `src/domain`.

export type SentinelCalibration = "pendente" | "sintetica" | "aprovada";

export interface SentinelRule {
  itemId: string;
  /** Código de categoria (ex.: "ameaca"); o vínculo item→categoria também é pendente. */
  category: string;
  /** "sim" = resposta codificada 1 (II-Br 0–1) aciona triagem. null = regra inativa. */
  trigger: "sim" | null;
}

export interface SentinelConfig {
  id: string;
  enabled: boolean;
  calibration: SentinelCalibration;
  k: number;
  rules: SentinelRule[];
}

export interface SentinelRespondent {
  /** partição → chave do recorte (ex.: { area: "A", turno: "manha" }). */
  recortes: Record<string, string>;
  answers: Record<string, number | null | undefined>;
}

export interface SentinelPartition {
  id: string;
  /** Recortes declarados (inclusive os que podem ter 0 respostas). */
  keys: string[];
}

export type SentinelDisclosure =
  | { state: "protected" }
  | { state: "withheld" }
  | { state: "not_disclosed" }
  | { state: "triage_required" }
  | { state: "no_triage_signal" };

export type SentinelResult =
  | {
      status: "disabled";
      configId: string;
      reason: "config_disabled" | "calibration_pending" | "no_active_rule" | "synthetic_only";
    }
  | {
      status: "computed";
      configId: string;
      calibration: SentinelCalibration;
      total: SentinelDisclosure;
      partitions: Array<{ partitionId: string; recortes: Array<{ key: string; disclosure: SentinelDisclosure }> }>;
    };

export interface SentinelInput {
  config: SentinelConfig;
  respondents: SentinelRespondent[];
  partitions: SentinelPartition[];
  /** Única partição cujos recortes podem ser divulgados nesta publicação. */
  disclosurePartition?: string;
  /** Origem das respostas. Calibração sintética só roda sobre dados sintéticos. */
  dataOrigin: "synthetic" | "real";
}

const OFFENSIVE_ITEMS = ["20", "21", "22", "23"];

/** Contrato para coleta REAL: desligado, calibração pendente, nenhuma regra ativa. */
export const SENTINEL_CONFIG_REAL_V1: SentinelConfig = {
  id: "q1-sentinel.v1",
  enabled: false,
  calibration: "pendente",
  k: 5,
  rules: OFFENSIVE_ITEMS.map((itemId) => ({ itemId, category: "pendente", trigger: null })),
};

/** Contrato do ENSAIO sintético: qualquer "sim" nos itens 20–23 aciona triagem protegida. */
export const SENTINEL_CONFIG_SYNTHETIC_V1: SentinelConfig = {
  id: "q1-sentinel.v1-sintetico",
  enabled: true,
  calibration: "sintetica",
  k: 5,
  rules: OFFENSIVE_ITEMS.map((itemId) => ({ itemId, category: "comportamento_ofensivo", trigger: "sim" })),
};

function activeRules(config: SentinelConfig): SentinelRule[] {
  return config.rules.filter((r) => r.trigger === "sim");
}

function flagged(r: SentinelRespondent, rules: SentinelRule[]): boolean {
  return rules.some((rule) => {
    const v = r.answers[rule.itemId];
    // Branco / ausente nunca aciona nem vira zero: simplesmente não é sinal.
    // Só o código 1 ("sim") aciona; 0, branco e valor fora da faixa 0–1 não acionam.
    return rule.trigger === "sim" && v === 1;
  });
}

function disclose(n: number, signal: boolean, k: number): SentinelDisclosure {
  if (n < k) return { state: "protected" };
  return signal ? { state: "triage_required" } : { state: "no_triage_signal" };
}

export function computeSentinelTriage(input: SentinelInput): SentinelResult {
  const { config } = input;
  if (!config.enabled) return { status: "disabled", configId: config.id, reason: "config_disabled" };
  if (config.calibration === "pendente")
    return { status: "disabled", configId: config.id, reason: "calibration_pending" };
  if (config.calibration === "sintetica" && input.dataOrigin !== "synthetic")
    return { status: "disabled", configId: config.id, reason: "synthetic_only" };
  const rules = activeRules(config);
  if (rules.length === 0) return { status: "disabled", configId: config.id, reason: "no_active_rule" };
  const k = Math.max(5, config.k); // nunca abaixo do mínimo do produto

  const partitions = input.partitions.map((p) => {
    const recortes = p.keys.map((key) => {
      const members = input.respondents.filter((r) => r.recortes[p.id] === key);
      const signal = members.some((r) => flagged(r, rules));
      const visible = disclose(members.length, signal, k);
      const disclosure: SentinelDisclosure =
        input.disclosurePartition === p.id ? visible : { state: "not_disclosed" };
      return { key, disclosure, visible };
    });
    return { partitionId: p.id, recortes };
  });

  const n = input.respondents.length;
  const totalSignal = input.respondents.some((r) => flagged(r, rules));
  let total: SentinelDisclosure = disclose(n, totalSignal, k);
  if (total.state !== "protected") {
    // Barreira 2: o total só sai se for dedutível dos recortes divulgados.
    const disclosed = partitions.find((p) => p.partitionId === input.disclosurePartition);
    const respondentsOutsideDeclared = disclosed
      ? input.respondents.some((r) => !disclosed.recortes.some((x) => x.key === r.recortes[disclosed.partitionId]))
      : false;
    if (disclosed) {
      const allVisible = disclosed.recortes.every((x) => x.visible.state !== "protected") && !respondentsOutsideDeclared;
      const someVisibleSignal = disclosed.recortes.some((x) => x.visible.state === "triage_required");
      if (!allVisible && !someVisibleSignal) total = { state: "withheld" };
    }
    // Sem partição divulgada (controle sem recorte), o total é a única publicação.
  }

  return {
    status: "computed",
    configId: config.id,
    calibration: config.calibration,
    total,
    partitions: partitions.map((p) => ({
      partitionId: p.partitionId,
      recortes: p.recortes.map(({ key, disclosure }) => ({ key, disclosure })),
    })),
  };
}

export type SentinelPublication = "publish" | "keep" | "withdraw" | "hold";

/**
 * Decisão de republicação entre snapshots da MESMA onda (mesma disciplina das cápsulas):
 * primeira publicação só com n ≥ k; depois só quando n cresceu ≥ k. Crescimento menor mantém
 * a publicação anterior (que não contém os novos). Queda de n (revogação) retira a publicação,
 * nunca republica com delta pequeno — senão a diferença revelaria a pessoa que saiu.
 */
export function sentinelPublicationDecision(
  lastPublishedN: number | null,
  currentN: number,
  k = 5,
): SentinelPublication {
  const kk = Math.max(5, k);
  if (lastPublishedN === null) return currentN >= kk ? "publish" : "hold";
  const delta = currentN - lastPublishedN;
  if (delta < 0) return currentN >= kk && -delta >= kk ? "publish" : "withdraw";
  return delta >= kk ? "publish" : "keep";
}

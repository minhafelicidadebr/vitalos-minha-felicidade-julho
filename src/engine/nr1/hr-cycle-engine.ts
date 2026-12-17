// Q1 · Onda 2 · Visão operacional do RH: estado do ciclo, prazos e pendências.
//
// Motor puro. Só recebe o que o RH pode ver: marcos do ciclo, se há SST designado, estado da
// coleta e contagem de PERIGOS por estado (nunca pessoas, respostas ou grupos). Datas em
// AAAA-MM-DD; "hoje" vem de fora para o resultado ser reproduzível.

export type CycleStage = "preparacao" | "revisao_tecnica" | "coleta" | "inventario" | "plano_acao" | "devolutiva";
export const CYCLE_STAGES: readonly CycleStage[] = ["preparacao", "revisao_tecnica", "coleta", "inventario", "plano_acao", "devolutiva"];

export interface CycleMilestoneInput {
  stage: CycleStage;
  dueOn: string;
  done: boolean;
}

export type MilestoneStatus = "concluido" | "no_prazo" | "vence_em_breve" | "atrasado";

export interface HrCycleInput {
  cycleKey: string;
  today: string;
  milestones: CycleMilestoneInput[];
  sstDesignated: boolean;
  noticePublished: boolean;
  /** Coleta real do Q1 segue bloqueada até aceite; "aberta" só existirá depois. */
  collection: "bloqueada" | "aberta" | "encerrada";
  hazardCounts: { proposto: number; em_revisao: number; validado: number; recusado: number; arquivado: number };
  /** Dias antes do prazo em que o marco passa a "vence em breve". */
  soonDays?: number;
}

export type HrPendingId =
  | "designar_sst"
  | "publicar_comunicado"
  | "perigos_aguardando_revisao"
  | "perigos_em_revisao"
  | "etapa_atrasada"
  | "coleta_real_bloqueada";

export interface HrPending {
  id: HrPendingId;
  level: "bloqueia" | "atencao" | "informativo";
  stage: CycleStage | null;
  count: number | null;
}

export interface HrCycleView {
  cycleKey: string;
  currentStage: CycleStage | "concluido";
  milestones: Array<{ stage: CycleStage; dueOn: string; status: MilestoneStatus; daysLeft: number }>;
  pending: HrPending[];
}

const DAY = 86_400_000;
function days(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);
}

const LEVEL_ORDER = { bloqueia: 0, atencao: 1, informativo: 2 } as const;

export function buildHrCycleView(input: HrCycleInput): HrCycleView {
  const soon = input.soonDays ?? 14;
  const ordered = CYCLE_STAGES.map((s) => input.milestones.find((m) => m.stage === s)).filter(
    (m): m is CycleMilestoneInput => !!m,
  );
  const milestones = ordered.map((m) => {
    const daysLeft = days(input.today, m.dueOn);
    const status: MilestoneStatus = m.done ? "concluido" : daysLeft < 0 ? "atrasado" : daysLeft <= soon ? "vence_em_breve" : "no_prazo";
    return { stage: m.stage, dueOn: m.dueOn, status, daysLeft };
  });
  const current = ordered.find((m) => !m.done)?.stage ?? "concluido";

  const pending: HrPending[] = [];
  if (!input.sstDesignated) pending.push({ id: "designar_sst", level: "bloqueia", stage: "revisao_tecnica", count: null });
  if (!input.noticePublished) pending.push({ id: "publicar_comunicado", level: "bloqueia", stage: "preparacao", count: null });
  for (const m of milestones)
    if (m.status === "atrasado") pending.push({ id: "etapa_atrasada", level: "atencao", stage: m.stage, count: -m.daysLeft });
  if (input.hazardCounts.proposto > 0)
    pending.push({ id: "perigos_aguardando_revisao", level: "atencao", stage: "inventario", count: input.hazardCounts.proposto });
  if (input.hazardCounts.em_revisao > 0)
    pending.push({ id: "perigos_em_revisao", level: "informativo", stage: "inventario", count: input.hazardCounts.em_revisao });
  if (input.collection === "bloqueada")
    pending.push({ id: "coleta_real_bloqueada", level: "informativo", stage: "coleta", count: null });
  pending.sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]);
  return { cycleKey: input.cycleKey, currentStage: current, milestones, pending };
}

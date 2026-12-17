// Painel do Ciclo GRO · "Salvar no plano" (P4) — caminho REAL no servidor.
//
// O cliente manda SÓ a dimensão da frente. Tudo o mais é refeito aqui, a partir dos registros:
// autoriza (RH ou SST designado; CHRO/C-level só leem) → lê o painel → acha a frente no inventário
// mais novo assinado pelo RT (protegido e desfechos já fora) → monta o rascunho com o MESMO motor
// da tela (medidas do catálogo, começando pela fonte; prazo do critério da versão) → grava pela RPC
// gro_create_risk_actions, que confere tudo de novo no banco. Texto de medida nunca vem do cliente.

import { buildGroActionDraft } from "@/engine/nr1/gro-action-draft-engine";
import { frentesPrioritarias, inventarioComRt } from "@/engine/nr1/painel-gro-p3-engine";
import { Q1_CRITERIA_V1 } from "@/engine/nr1/q1-criteria";
// Catálogo de medidas por driver (texto versionado, não dado de pessoas) e matriz canônica.
import { PGR_MEASURES } from "@/mocks/pgr-nr1-mock";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";
import { cycleOfInstant, formatCycleKey } from "@/domain/ivo/cycle-key";
import { authorizePainelGroAccess, Q1_CYCLE_PATTERN } from "./q1-access.server";
import { createGroRiskActions, readGroPanel } from "./gro-records.server";
import { levelForCriteria, recordsFromRpc, type PainelGroDeps } from "./painel-gro.server";

export type SaveGroActionOutcome =
  | { ok: true; created: number; total: number }
  | { ok: false; category: "unavailable" | "unauthenticated" | "forbidden" | "module_disabled" | "not_designated" | "backend" | "invalid"; error: string };

export const SAVE_GRO_ACTION_MESSAGES = {
  leitura: "Seu papel lê o painel, mas não grava ações. Quem grava é o RH ou o SST designado no ciclo.",
  semFrente: "Esta frente não está mais no inventário assinado pelo responsável técnico. Atualize o painel.",
  semFrenteDriver: "Este driver não está entre as frentes do inventário assinado pelo responsável técnico. A prática vale como estudo; a ação no plano parte de uma frente.",
  semMedida: "Não há medida de catálogo para este driver; registre a medida com a equipe no plano.",
  recusado: "O registro foi recusado pela verificação do banco. Nada foi gravado.",
  backend: "Não foi possível gravar agora. Nada foi gravado.",
} as const;

export async function saveGroRiskAction(
  input: { accessToken?: string; cycle?: string } & ({ dimensionId: string; driverId?: undefined } | { driverId: string; dimensionId?: undefined }),
  deps: PainelGroDeps = {},
): Promise<SaveGroActionOutcome> {
  const now = (deps.now ?? (() => new Date()))();
  const cycleKey = input.cycle ?? formatCycleKey(cycleOfInstant(now.toISOString()));
  if (!Q1_CYCLE_PATTERN.test(cycleKey)) return { ok: false, category: "forbidden", error: "Ciclo inválido." };

  const a = await authorizePainelGroAccess({ accessToken: input.accessToken, cycleKey }, deps);
  if (!a.ok) return a;
  if (a.audience === "executivo") return { ok: false, category: "forbidden", error: SAVE_GRO_ACTION_MESSAGES.leitura };

  const r = await readGroPanel({ orgId: a.orgId, userId: a.userId, audience: a.audience }, deps.client);
  if (!r.ok) return { ok: false, category: "backend", error: SAVE_GRO_ACTION_MESSAGES.backend };
  const records = recordsFromRpc(r.records);

  const frentes = frentesPrioritarias(records.versions, levelForCriteria, NR1_CROSSWALK);
  // Pelo driver (Mundo do Driver), vale a frente MAIS prioritária dele no inventário assinado.
  const frente =
    frentes.estado !== "ok"
      ? undefined
      : input.dimensionId !== undefined
        ? frentes.itens.find((f) => f.dimensionId === input.dimensionId)
        : frentes.itens.find((f) => f.driverId === input.driverId);
  const inv = inventarioComRt(records.versions);
  if (!frente || !inv?.id) return { ok: false, category: "invalid", error: input.driverId !== undefined ? SAVE_GRO_ACTION_MESSAGES.semFrenteDriver : SAVE_GRO_ACTION_MESSAGES.semFrente };

  const draft = buildGroActionDraft(frente, PGR_MEASURES, Q1_CRITERIA_V1.deadlineByLevel);
  if (draft.measures.length === 0) return { ok: false, category: "invalid", error: SAVE_GRO_ACTION_MESSAGES.semMedida };

  const saved = await createGroRiskActions(
    { orgId: a.orgId, userId: a.userId, audience: a.audience },
    {
      versionId: inv.id,
      dimensionId: draft.dimensionId,
      driverId: draft.driverId,
      riskLevel: draft.riskLevel,
      criteriaId: Q1_CRITERIA_V1.id,
      matrixVersion: NR1_CROSSWALK.version,
      deadline: draft.deadline,
      measures: draft.measures,
    },
    deps.client,
  );
  if (saved.ok) return saved;
  if (saved.reason === "forbidden") return { ok: false, category: "forbidden", error: SAVE_GRO_ACTION_MESSAGES.leitura };
  if (saved.reason === "backend") return { ok: false, category: "backend", error: SAVE_GRO_ACTION_MESSAGES.backend };
  return { ok: false, category: "invalid", error: SAVE_GRO_ACTION_MESSAGES.recusado };
}

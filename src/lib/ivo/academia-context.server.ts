// Contexto empresarial autorizado para a Academia (direção 1 do contrato). Mesma fronteira da devolutiva coletiva
// (C2): qualquer membro autenticado da organização DA SESSÃO; papel e organização vêm do servidor, nunca do
// cliente; só rótulos já publicados saem daqui. Nada de título, descrição, responsável, evidência ou valor.
import {
  authorizeLedger,
  buildFibtActionPlanViews,
  ledgerOf,
  type FibtActionLoopDeps,
  type FibtLedgerSnapshot,
} from "./fibt-action-loop.server";
import {
  deriveAcademiaContext,
  type AcademiaContext,
  type ContextPlan,
} from "@/engine/learning/academia-context";
import type { FibtActionPlanView } from "./ivo-views";

export type AcademiaContextOutcome =
  { ok: true; context: AcademiaContext } | { ok: false; category: string; error: string };

/** Projeção mínima dos planos para o contrato: só o que `deriveAcademiaContext` precisa. */
export function contextPlansFrom(views: readonly FibtActionPlanView[]): ContextPlan[] {
  return views.map((p) => ({
    status: p.status,
    actions: p.actions.map((a) => ({
      id: a.id,
      rank: a.rank,
      status: a.status,
      dueOn: a.dueOn,
      source: {
        waveId: a.source.waveId,
        cohortId: a.source.cohortId,
        factorId: a.source.factorId,
        factorName: a.source.factorName,
      },
    })),
  }));
}

export async function loadAcademiaContext(
  input: { accessToken?: string },
  deps: FibtActionLoopDeps = {},
): Promise<AcademiaContextOutcome> {
  const auth = await authorizeLedger(input.accessToken, deps, { allowMember: true });
  if (!auth.ok) return { ok: false, category: auth.category, error: auth.error };
  try {
    const snapshot: FibtLedgerSnapshot = await ledgerOf(deps).loadFibtLedger(auth.orgId);
    const views = buildFibtActionPlanViews(snapshot, auth.orgId, "");
    return {
      ok: true,
      context: deriveAcademiaContext({ role: auth.role, plans: contextPlansFrom(views) }),
    };
  } catch {
    // Falha de leitura nunca vira "sem leitura": a Academia mostra indisponível, não exploração disfarçada.
    return {
      ok: false,
      category: "backend",
      error: "O contexto da organização não pôde ser carregado agora.",
    };
  }
}

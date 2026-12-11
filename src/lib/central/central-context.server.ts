// Central de Implementação · contexto montado NO SERVIDOR, só para o perfil RH.
//
// Reaproveita o contexto do Guia da Jornada (loadGuideJourney): sessão, papel, módulos,
// tarefas e capacidades vêm dos fluxos existentes. A checagem de papel acontece ANTES de
// qualquer leitura de módulo ou tarefa. Nada individual sai daqui: só o contexto da
// própria sessão e o resumo editorial das etapas.
import type { GuidePerspective } from "@/domain/guide/guide-types";
import { loadGuideJourney, type GuideContextDeps } from "@/lib/guide/guide-context.server";
import type { GuideServerContext } from "@/lib/guide/guide-entry";
import { CENTRAL_DENIED_MESSAGE, isCentralRole } from "./central-access";
import type { CentralLensSummary } from "./central-stations";

export type CentralOutcome =
  | {
      ok: true;
      context: GuideServerContext;
      lenses: CentralLensSummary[];
      perspectives: { id: GuidePerspective; label: string }[];
    }
  | { ok: false; category: string; error: string };

export async function loadCentral(input: { accessToken?: string }, deps: GuideContextDeps = {}): Promise<CentralOutcome> {
  const authorize =
    deps.authorize ??
    (async (t: string | undefined) => (await import("@/lib/ivo/ivo-q2-reading.server")).authorizeIvoSession(t, {}, { allowMember: true }));
  const auth = await authorize(input.accessToken);
  if (!auth.ok) return { ok: false, category: auth.category, error: auth.error };
  if (!isCentralRole(auth.role)) return { ok: false, category: "forbidden", error: CENTRAL_DENIED_MESSAGE };

  const journey = await loadGuideJourney(input, { ...deps, authorize: async () => auth });
  if (!journey.ok) return journey;
  return {
    ok: true,
    context: journey.context,
    lenses: journey.content.lenses.map((l) => ({ lens: l.lens, title: l.title, instrument: l.instrument, question: l.question })),
    perspectives: journey.content.perspectives,
  };
}

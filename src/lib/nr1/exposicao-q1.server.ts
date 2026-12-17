// Exposição REAL publicada do Q1 para a organização da sessão (W3). Autorização = a do Painel do
// Ciclo GRO (RH, SST designado, CHRO e C-level) mais a CIPA só para leitura (17/12/2026);
// organização resolvida no servidor, nunca do cliente. Fonte = Cofre de Ciclos (coortes COPSOQ seladas, k ≥ 5 a montante), a mesma de
// /evolucao-nr1, do dossiê PGR real e da Expedição. Não importa persona de setor nem fixture.
// Seguro apenas em .server.ts.
import { cycleOfInstant, formatCycleKey } from "@/domain/ivo/cycle-key";
import { authorizeExposicaoQ1Access, type Q1AccessDeps } from "./q1-access.server";
import { exposicaoDeCapsulas, type CapsulaPublicada, type ExposicaoQ1Outcome } from "./exposicao-q1";

export interface ExposicaoQ1Deps extends Q1AccessDeps {
  loadHistory?: (orgId: string) => Promise<readonly CapsulaPublicada[]>;
  now?: () => Date;
}

async function historicoReal(orgId: string): Promise<readonly CapsulaPublicada[]> {
  const { loadOrgCycleHistory } = await import("@/lib/evolucao/cycle-history.server");
  return loadOrgCycleHistory(orgId, "COPSOQ", { failClosed: true });
}

export async function loadExposicaoQ1(input: { accessToken?: string }, deps: ExposicaoQ1Deps = {}): Promise<ExposicaoQ1Outcome> {
  const now = (deps.now ?? (() => new Date()))();
  const cycleKey = formatCycleKey(cycleOfInstant(now.toISOString()));
  const a = await authorizeExposicaoQ1Access({ accessToken: input.accessToken, cycleKey }, deps);
  if (!a.ok) return a;
  try {
    const history = await (deps.loadHistory ?? historicoReal)(a.orgId);
    return { ok: true, exposicao: exposicaoDeCapsulas(history) };
  } catch {
    return { ok: false, category: "backend", error: "A exposição publicada não pôde ser lida agora. Nada foi mostrado." };
  }
}

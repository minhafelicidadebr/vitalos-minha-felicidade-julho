// Validação no servidor de uma proposta da Academia CONFIRMADA pela pessoa. Mesma fronteira do contexto
// (`academia-context.server.ts`): papel e organização vêm da sessão. NÃO persiste: a gravação em Agir e a
// tela de revisão dependem de decisão de produto; `persisted: false` diz isso a quem chamar.
// A mesma autorização do ledger Q2 vale aqui (módulo Q2/FIB-T habilitado): sem Agir, não há para onde propor.
import {
  authorizeLedger,
  buildFibtActionPlanViews,
  ledgerOf,
  type FibtActionLoopDeps,
} from "./fibt-action-loop.server";
import { contextPlansFrom } from "./academia-context.server";
import { deriveAcademiaContext } from "@/engine/learning/academia-context";
import { serverFactorLinks, type FactorLinks } from "@/engine/learning/factor-links";
import {
  candidateToProposal,
  proposalDestination,
  type AcademiaCandidate,
  type ProposalDestination,
} from "@/engine/learning/academia-proposal";
import type { PlanProposal } from "@/engine/learning/academia-handoff";

export type AcademiaProposalOutcome =
  | { ok: true; persisted: false; destino: ProposalDestination; proposta: PlanProposal }
  | { ok: false; category: string; error: string };

export async function validateAcademiaProposal(
  input: { accessToken?: string; confirmadaPelaPessoa: true; minuta: AcademiaCandidate },
  deps: FibtActionLoopDeps & { factorLinks?: FactorLinks } = {},
): Promise<AcademiaProposalOutcome> {
  const auth = await authorizeLedger(input.accessToken, deps, { allowMember: true });
  if (!auth.ok) return { ok: false, category: auth.category, error: auth.error };
  const destino = proposalDestination(auth.role);
  if (!destino)
    return {
      ok: false,
      category: "role",
      error: "Seu papel pode explorar a prática, mas não encaminha propostas ao plano.",
    };
  const reference = input.minuta.referenciaDaLeitura;
  if (reference) {
    // A referência só é aceita se for a leitura que ESTA sessão recebe hoje, com vínculo conhecido pelo servidor
    // entre o fator publicado e o estudo da minuta. Nunca é removida em silêncio.
    try {
      const snapshot = await ledgerOf(deps).loadFibtLedger(auth.orgId);
      const context = deriveAcademiaContext({
        role: auth.role,
        plans: contextPlansFrom(buildFibtActionPlanViews(snapshot, auth.orgId, "")),
      });
      const links = deps.factorLinks ?? serverFactorLinks(process.env);
      const link = links[context.fatorOuDimensaoPublicavel ?? ""];
      if (
        context.etapa !== "Q2" ||
        context.referenciaDaLeitura !== reference ||
        link?.estudoId !== input.minuta.estudoId ||
        input.minuta.origemDaPratica !== "curadoria"
      )
        return {
          ok: false,
          category: "reading_reference",
          error:
            "A referência da leitura não confere com o que sua organização publica hoje para esta prática.",
        };
    } catch {
      return {
        ok: false,
        category: "backend",
        error: "A referência da leitura não pôde ser conferida agora. Sua minuta continua aqui.",
      };
    }
  }
  const proposta = candidateToProposal(input.minuta);
  if (!proposta)
    return {
      ok: false,
      category: "too_long",
      error: "A proposta ficou longa demais. Encurte os campos antes de encaminhar.",
    };
  return { ok: true, persisted: false, destino, proposta };
}

// Contrato mínimo, direção 2: Academia → plano. Uma MINUTA que a pessoa escolheu encaminhar vira PROPOSTA de ação
// para revisão; nunca vira evidência. Conclusão de aula, FT, respostas de quiz e reflexão privada ficam fora do
// plano (camada L0 da cadeia de evidência da aprendizagem). Este arquivo só define tipos e regras puras: não
// grava nada e não cria tabela.
import { z } from "zod";
import { allowedActionFor } from "./academia-context";

export const HANDOFF_TEXT_MAX = 1200;

/** O que NUNCA entra como evidência do plano. */
export const PLAN_EVIDENCE_EXCLUDED = [
  "conclusao_de_aula",
  "ft",
  "resposta_de_quiz",
  "reflexao_privada",
] as const;

export const academiaHandoffSchema = z
  .object({
    estudoId: z.string().regex(/^[a-z0-9-]{3,60}$/),
    titulo: z.string().trim().min(5).max(120),
    texto: z.string().trim().min(10).max(HANDOFF_TEXT_MAX),
    origem: z.literal("escolha_da_pessoa"),
  })
  .strict();

export type AcademiaHandoff = z.infer<typeof academiaHandoffSchema>;

/** Quem pode REVISAR e vincular a minuta a um plano existente (a ação "registrar" do contrato de contexto). */
export function canReviewHandoff(role: string | null | undefined): boolean {
  return allowedActionFor(role).acao === "registrar";
}

/** Quem pode ENCAMINHAR uma minuta (a ação "propor"): quem não revisa nem só explora. */
export function canSubmitHandoff(role: string | null | undefined): boolean {
  return allowedActionFor(role).acao === "propor";
}

export interface PlanProposal {
  kind: "proposta_de_acao";
  title: string;
  description: string;
  /** Rótulo de origem para a revisão; não é evidência de execução nem de aprendizagem. */
  source: { kind: "academia"; estudoId: string; referenciaDaLeitura?: string };
  countsAsEvidence: false;
}

export function handoffToPlanProposal(draft: AcademiaHandoff): PlanProposal {
  return {
    kind: "proposta_de_acao",
    title: draft.titulo,
    description: draft.texto,
    source: { kind: "academia", estudoId: draft.estudoId },
    countsAsEvidence: false,
  };
}

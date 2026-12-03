// Ponto de composição da direção 2 (Academia → Agir): a minuta ESTRUTURADA que a Academia monta vira a mesma
// `PlanProposal` do contrato (`academia-handoff.ts`), só depois de a pessoa confirmar. Puro: não grava nada.
// Os campos seguem o guia da Academia (condição, alternativas, teste, responsável, momento de revisão,
// indicador de execução, sinal a observar e referência pública). O esquema é estrito: reflexões privadas,
// respostas de aula, FT, papel e organização enviados pelo cliente são RECUSADOS, não ignorados.
import { z } from "zod";
import {
  academiaHandoffSchema,
  canReviewHandoff,
  canSubmitHandoff,
  handoffToPlanProposal,
  type PlanProposal,
} from "./academia-handoff";

const text = (min: number, max: number) => z.string().trim().min(min).max(max);

export const academiaCandidateSchema = z
  .object({
    estudoId: z.string().regex(/^[a-z0-9-]{3,60}$/),
    titulo: text(5, 120),
    condicao: text(5, 200),
    alternativas: text(5, 240),
    teste: text(5, 240),
    /** Rótulo de papel ("Liderança da equipe"), nunca identificador de pessoa. */
    responsavel: text(2, 80),
    momentoDeRevisao: text(3, 100),
    indicadorDeExecucao: text(5, 160),
    sinalAObservar: text(5, 160),
    referenciaPublica: z.string().url().startsWith("https://").max(200),
    /** Como a pessoa chegou à prática. Não é leitura institucional e não autoriza inferir risco. */
    origemDaPratica: z.enum(["curadoria", "escolha_livre", "trilha"]),
    /** Referência opaca da leitura que motivou a prática. O SERVIDOR a confere na sessão antes de aceitar. */
    referenciaDaLeitura: z
      .string()
      .regex(/^lp-[0-9a-f]{8}$/)
      .optional(),
  })
  .strict();

export type AcademiaCandidate = z.infer<typeof academiaCandidateSchema>;

const PRACTICE_ORIGIN: Record<AcademiaCandidate["origemDaPratica"], string> = {
  curadoria: "curadoria por perfil",
  escolha_livre: "escolha livre",
  trilha: "continuação da trilha",
};

/** Texto da proposta, na ordem em que se revisa. Estoura o limite do contrato ⇒ null (nunca corta calado). */
export function candidateToProposal(candidate: AcademiaCandidate): PlanProposal | null {
  const draft = academiaHandoffSchema.safeParse({
    estudoId: candidate.estudoId,
    titulo: candidate.titulo,
    texto: [
      `Condição a mudar: ${candidate.condicao}`,
      `Alternativas consideradas: ${candidate.alternativas}`,
      `Teste proposto: ${candidate.teste}`,
      `Quem acompanha: ${candidate.responsavel}`,
      `Revisão: ${candidate.momentoDeRevisao}`,
      `Indicador de execução: ${candidate.indicadorDeExecucao}`,
      `Sinal a observar: ${candidate.sinalAObservar}`,
      `Referência: ${candidate.referenciaPublica}`,
      `Origem da prática: ${PRACTICE_ORIGIN[candidate.origemDaPratica]}`,
      ...(candidate.referenciaDaLeitura
        ? [`Leitura que motivou: ${candidate.referenciaDaLeitura} (associação editorial)`]
        : []),
    ].join("\n"),
    origem: "escolha_da_pessoa",
  });
  if (!draft.success) return null;
  const proposal = handoffToPlanProposal(draft.data);
  return candidate.referenciaDaLeitura
    ? {
        ...proposal,
        source: { ...proposal.source, referenciaDaLeitura: candidate.referenciaDaLeitura },
      }
    : proposal;
}

export type ProposalDestination = "encaminhar_para_revisao" | "revisar_e_vincular";

/** Papel (da sessão) → o que a pessoa pode fazer com a proposta. null = só explora. */
export function proposalDestination(role: string | null | undefined): ProposalDestination | null {
  if (canSubmitHandoff(role)) return "encaminhar_para_revisao";
  if (canReviewHandoff(role)) return "revisar_e_vincular";
  return null;
}

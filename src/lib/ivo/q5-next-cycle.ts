// Proposta de passagem ao próximo ciclo a partir do estado REGISTRADO de cada ação. Pura e só leitura:
// é uma sugestão de conversa para o RH e a liderança, nunca uma decisão gravada. Não afirma eficácia:
// "concluída" mostra que a ação aconteceu, não que o indicador melhorou.
import type { FibtActionView } from "./ivo-views";

export type NextCycleDecision = "manter" | "ajustar" | "encerrar";

export interface NextCycleProposal {
  actionId: string;
  factorName: string;
  cohortLabel: string | null;
  decision: NextCycleDecision;
  rationale: string;
  /** null = ainda sem responsável registrado. */
  owner: string | null;
  /** null = sem momento de revisão registrado. */
  reviewOn: string | null;
  /** null = sem medida de execução registrada. */
  observe: string | null;
}

const RATIONALE: Record<FibtActionView["status"], { decision: NextCycleDecision; text: string }> = {
  planejada: {
    decision: "manter",
    text: "Ainda não começou: mantenha no próximo ciclo e confirme o responsável e o prazo.",
  },
  em_execucao: {
    decision: "manter",
    text: "Está em andamento: mantenha e revise com a equipe o que já mudou na rotina.",
  },
  concluida: {
    decision: "encerrar",
    text: "Foi concluída: encerre a ação e decida se a conversa com a equipe segue em vigilância.",
  },
  em_vigilancia: {
    decision: "manter",
    text: "Está em vigilância: mantenha o acompanhamento e defina o que observar na próxima escuta.",
  },
  interrompida: {
    decision: "ajustar",
    text: "Foi interrompida: ajuste o desenho da ação ou encerre, registrando o motivo.",
  },
};

export function proposeNextCycle(actions: readonly FibtActionView[]): NextCycleProposal[] {
  return actions.map((a) => {
    const r = RATIONALE[a.status];
    return {
      actionId: a.id,
      factorName: a.source.factorName,
      cohortLabel: a.source.cohortLabel,
      decision: r.decision,
      rationale: r.text,
      owner: a.owner ? a.owner.roleLabel : null,
      reviewOn: a.dueOn,
      observe: a.executionMetric ? `${a.executionMetric.label} (${a.executionMetric.unit})` : null,
    };
  });
}

/** Pergunta que abre a escuta do próximo ciclo (Q1 de preparação). Só orienta; não grava nada. */
export const NEXT_CYCLE_QUESTION =
  "O que mudou na rotina desde a última escuta, e que condição de trabalho precisa ser conferida antes de ouvir a equipe de novo?";

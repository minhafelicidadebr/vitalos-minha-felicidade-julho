// Devolutiva coletiva para a equipe · seções "O que foi observado" e "O que ainda precisa ser avaliado".
// Pura. Lê SÓ duas fases do contrato de evidências do Q5 (mudança observada e efeito avaliado) e as devolve em
// linguagem de equipe. Nunca expõe a fase de execução (que traz contagens de evidência) nem a de decisão.
// O que já passou pelo contrato continua valendo: sem origem, período ou cobertura não entra; coorte abaixo do
// limiar k não entra; afirmação causal ou de impacto garantido não entra.
import type { Q5Contract, Q5Section } from "./q5-evidence-contract";

export interface MemberFollowUpBlock {
  title: string;
  /** Texto principal para a equipe: o que há, ou por que ainda não há. */
  message: string;
  /** Linhas já autorizadas pelo contrato (vazio enquanto não houver comparação ou avaliação). */
  rows: string[];
  limitation: string;
}

export interface MemberFollowUp {
  cycle: string;
  observed: MemberFollowUpBlock;
  toEvaluate: MemberFollowUpBlock & { nextStep: string };
}

const OBSERVED_NONE =
  "Ainda não há comparação entre duas leituras publicadas de ciclos diferentes. Quando houver, ela aparece aqui.";
const EVALUATE_NONE =
  "Ainda não foi avaliado se as ações fizeram diferença. Concluir uma ação mostra que ela aconteceu, não que algo melhorou.";
const EVALUATE_NEXT =
  "Para avaliar, a organização registra antes um protocolo de avaliação e compara leituras que possam ser comparadas.";

function pick(contract: Q5Contract, phase: Q5Section["phase"]): Q5Section | undefined {
  return contract.sections.find((s) => s.phase === phase);
}

function rowsOf(section: Q5Section | undefined): string[] {
  return (section?.rows ?? []).map((r) =>
    r.coverage ? `${r.statement} (${r.coverage})` : r.statement,
  );
}

export function buildMemberFollowUp(contract: Q5Contract): MemberFollowUp {
  const observed = pick(contract, "observed_change");
  const evaluated = pick(contract, "evaluated_effect");
  const observedRows = rowsOf(observed);
  const evaluatedRows = rowsOf(evaluated);
  return {
    cycle: contract.cycleKey,
    observed: {
      title: "O que foi observado",
      message: observedRows.length
        ? "Comparação entre leituras publicadas de ciclos diferentes, em linguagem de mudança observada."
        : OBSERVED_NONE,
      rows: observedRows,
      limitation: observed?.limitations[0] ?? "Descreve mudança observada e não estabelece causa.",
    },
    toEvaluate: {
      title: "O que ainda precisa ser avaliado",
      message: evaluatedRows.length
        ? "Avaliação registrada com protocolo definido antes."
        : EVALUATE_NONE,
      rows: evaluatedRows,
      limitation:
        evaluated?.limitations[0] ??
        "Só aparece com protocolo de eficácia registrado; sem ele, esta parte fica vazia e isso é dito.",
      nextStep: EVALUATE_NEXT,
    },
  };
}

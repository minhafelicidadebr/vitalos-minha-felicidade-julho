// O mapa situa a operação confirmada. Somente o servidor escolhe a ação.
import type { NextOperation } from "@/lib/guide/next-operation";
export type MeteStep = "mensurar" | "educar" | "transformar" | "evoluir";
export type MeteRole = "rh" | "lideranca" | "sst" | "colaborador";
export type MeteStepState = "agora" | "disponivel" | "feito";

export interface MeteTask {
  label: string;
  to: string;
  why: string;
}

export interface MeteStepView {
  id: MeteStep;
  label: string;
  summary: string;
  state: MeteStepState;
  /** Tarefa executável do papel neste passo; null quando o passo não é do papel (o resumo diz de quem é). */
  task: MeteTask | null;
}

export interface MeteMap {
  role: MeteRole;
  /** Passo em destaque; null quando o progresso é desconhecido (nada é destacado nem inventado). */
  current: MeteStep | null;
  steps: MeteStepView[];
}

export const METE_ORDER: readonly MeteStep[] = ["mensurar", "educar", "transformar", "evoluir"];

const LABEL: Record<MeteStep, string> = {
  mensurar: "Mensurar",
  educar: "Educar",
  transformar: "Transformar",
  evoluir: "Evoluir",
};

const EDUCAR: MeteTask = {
  label: "Abrir Meu aprendizado",
  to: "/academia/ciencia",
  why: "Estudos curtos para decidir melhor sobre o que a organização está vendo.",
};

interface RoleSteps {
  summary: Record<MeteStep, string>;
}

const BY_ROLE: Record<MeteRole, RoleSteps> = {
  rh: {
    summary: {
      mensurar: "Prepare a coleta e acompanhe a leitura do ciclo.",
      educar: "Aprenda a interpretar a leitura antes de decidir.",
      transformar: "Priorize e pactue ações com responsável, prazo e sinal a observar.",
      evoluir: "Veja o que foi feito, o que foi observado e o que ainda precisa ser avaliado.",
    },
  },
  lideranca: {
    summary: {
      mensurar: "O RH conduz a coleta e a leitura do ciclo.",
      educar: "Estudos curtos para conduzir a conversa com a equipe.",
      transformar: "Acompanhe as ações atribuídas a você e registre o que foi feito.",
      evoluir: "Veja a síntese das ações pelas quais você é responsável.",
    },
  },
  sst: {
    summary: {
      mensurar: "Revise tecnicamente a preparação do Q1 quando for designado.",
      educar: "Estudos curtos sobre condições de trabalho e escuta.",
      transformar: "O acompanhamento segue o processo institucional de SST.",
      evoluir: "A síntese do ciclo é do RH e da liderança.",
    },
  },
  colaborador: {
    summary: {
      mensurar: "Quando houver pesquisa aberta, sua resposta entra só em leitura coletiva.",
      educar: "Seu ponto de partida: estudos curtos, no seu ritmo.",
      transformar: "Veja o que a organização está fazendo a partir dos resultados.",
      evoluir: "Veja o que foi observado e o que ainda precisa ser avaliado.",
    },
  },
};

export function buildMeteMap(role: MeteRole, operation: NextOperation | null): MeteMap {
  const current: MeteStep | null = operation?.action
    ? ["available", "review", "disabled", "no_wave"].includes(operation.signal)
      ? "mensurar"
      : "transformar"
    : operation?.signal === "closed"
      ? "evoluir"
      : null;
  return {
    role,
    current,
    steps: METE_ORDER.map((id) => ({
      id,
      label: LABEL[id],
      summary: BY_ROLE[role].summary[id],
      state:
        id === current
          ? "agora"
          : id === "mensurar" && current === "transformar"
            ? "feito"
            : "disponivel",
      task: id === "educar" ? EDUCAR : null,
    })),
  };
}

/** Papel institucional explícito (sem inferir equivalências do catálogo) → papel do mapa; `null` quando o mapa não se aplica. */
export function meteRoleFor(roleId: string | null | undefined): MeteRole | null {
  switch (roleId) {
    case "RH_ADMIN":
    case "DGP_RH":
      return "rh";
    case "LIDER_EQUIPE":
      return "lideranca";
    case "SST_PROFISSIONAL":
    case "SESMT_SAUDE":
      return "sst";
    case "COLABORADOR":
    case "EMBAIXADOR":
      return "colaborador";
    default:
      return null;
  }
}

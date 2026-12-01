// Mapa Mensurar · Educar · Transformar · Evoluir para a visão geral de cada papel.
// Puro. Diz, para o papel da sessão, onde o ciclo está e qual é a PRÓXIMA TAREFA executável com seu destino.
// Não calcula índice nem avalia pessoa; só orienta. Papel e progresso vêm do servidor/sessão, nunca do cliente
// como autoridade: as rotas e os servidores continuam sendo quem autoriza.
export type MeteStep = "mensurar" | "educar" | "transformar" | "evoluir";
export type MeteRole = "rh" | "lideranca" | "sst" | "colaborador";
export type MeteStepState = "agora" | "disponivel" | "feito";

/** Onde o ciclo está, derivado dos planos de ação autorizados. `unknown`: ainda carregando ou indisponível. */
export type CycleProgress = "unknown" | "none" | "open" | "done";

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
  /** A próxima tarefa executável, para o destaque da visão geral. */
  next: (MeteTask & { step: MeteStep }) | null;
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
  task: Record<MeteStep, MeteTask | null>;
}

const BY_ROLE: Record<MeteRole, RoleSteps> = {
  rh: {
    summary: {
      mensurar: "Prepare a coleta e acompanhe a leitura do ciclo.",
      educar: "Aprenda a interpretar a leitura antes de decidir.",
      transformar: "Priorize e pactue ações com responsável, prazo e sinal a observar.",
      evoluir: "Veja o que foi feito, o que foi observado e o que ainda precisa ser avaliado.",
    },
    task: {
      mensurar: {
        label: "Ver a leitura do Q2",
        to: "/ivo-integral/q2",
        why: "A leitura só aparece com participação suficiente (mínimo de 5 pessoas).",
      },
      educar: EDUCAR,
      transformar: {
        label: "Priorizar e registrar ações",
        to: "/ivo-integral/acoes",
        why: "Cada ação precisa de responsável, prazo e um sinal de execução.",
      },
      evoluir: {
        label: "Ver a síntese do ciclo",
        to: "/ivo-integral/sintese",
        why: "Execução, decisão, aprendizagem, mudança observada e efeito avaliado ficam em campos separados.",
      },
    },
  },
  lideranca: {
    summary: {
      mensurar: "O RH conduz a coleta e a leitura do ciclo.",
      educar: "Estudos curtos para conduzir a conversa com a equipe.",
      transformar: "Acompanhe as ações atribuídas a você e registre o que foi feito.",
      evoluir: "Veja a síntese das ações pelas quais você é responsável.",
    },
    task: {
      mensurar: null,
      educar: EDUCAR,
      transformar: {
        label: "Registrar nas ações do ciclo",
        to: "/ivo-integral/acoes",
        why: "Você vê e registra só as ações atribuídas a você.",
      },
      evoluir: {
        label: "Ver a síntese do ciclo",
        to: "/ivo-integral/sintese",
        why: "Mostra o que foi executado e o que ainda precisa ser avaliado.",
      },
    },
  },
  sst: {
    summary: {
      mensurar: "Revise tecnicamente a preparação do Q1 quando for designado.",
      educar: "Estudos curtos sobre condições de trabalho e escuta.",
      transformar: "O acompanhamento segue o processo institucional de SST.",
      evoluir: "A síntese do ciclo é do RH e da liderança.",
    },
    task: {
      mensurar: {
        label: "Revisar a preparação do Q1",
        to: "/ivo-integral/preparar-q1",
        why: "A revisão técnica é uma etapa distinta da preparação.",
      },
      educar: EDUCAR,
      transformar: {
        label: "Abrir SST e NR-1",
        to: "/sst",
        why: "Processo institucional aplicável.",
      },
      evoluir: null,
    },
  },
  colaborador: {
    summary: {
      mensurar: "Quando houver pesquisa aberta, sua resposta entra só em leitura coletiva.",
      educar: "Seu ponto de partida: estudos curtos, no seu ritmo.",
      transformar: "Veja o que a organização está fazendo a partir dos resultados.",
      evoluir: "Veja o que foi observado e o que ainda precisa ser avaliado.",
    },
    task: {
      mensurar: null,
      educar: EDUCAR,
      transformar: {
        label: "Ver o que a organização está fazendo",
        to: "/diario",
        why: "Mostra as ações em andamento, sem dado de pessoa.",
      },
      evoluir: {
        label: "Ver o que foi observado e o que falta avaliar",
        to: "/diario",
        why: "Mostra o que ainda não foi comparado nem avaliado, sem prometer melhora.",
      },
    },
  },
};

type PlanLike = { status: "draft" | "active" | "closed"; actions: readonly { status: string }[] };

/** Progresso do ciclo a partir dos planos AUTORIZADOS para a sessão; `null` = ainda não carregado/indisponível. */
export function cycleProgressFromPlans(
  plans: readonly PlanLike[] | null | undefined,
): CycleProgress {
  if (!plans) return "unknown";
  const active = plans.filter((p) => p.status === "active").flatMap((p) => p.actions);
  if (!active.length) return "none";
  const open = active.some((a) => a.status !== "concluida" && a.status !== "interrompida");
  return open ? "open" : "done";
}

function currentFor(role: MeteRole, progress: CycleProgress): MeteStep | null {
  if (role === "colaborador") return "educar";
  if (role === "sst") return "mensurar";
  if (progress === "unknown") return null;
  if (progress === "open") return "transformar";
  if (progress === "done") return "evoluir";
  return role === "rh" ? "mensurar" : "educar";
}

export function buildMeteMap(role: MeteRole, progress: CycleProgress): MeteMap {
  const cfg = BY_ROLE[role];
  const current = currentFor(role, progress);
  const hasPlan = progress === "open" || progress === "done";
  const steps: MeteStepView[] = METE_ORDER.map((id) => {
    let state: MeteStepState = "disponivel";
    if (id === current) state = "agora";
    else if (role === "rh" && id === "mensurar" && hasPlan) state = "feito";
    else if (id === "transformar" && progress === "done") state = "feito";
    return { id, label: LABEL[id], summary: cfg.summary[id], state, task: cfg.task[id] };
  });
  const focus = current ? steps.find((s) => s.id === current) : undefined;
  const task = focus?.task ?? null;
  return { role, current, steps, next: task && current ? { ...task, step: current } : null };
}

/** Papel da sessão (id do pack empresarial) → papel do mapa; `null` quando o mapa não se aplica. */
export function meteRoleFor(roleId: string | null | undefined): MeteRole | null {
  switch (roleId) {
    case "RH_ADMIN":
    case "CHRO":
      return "rh";
    case "LIDER_EQUIPE":
      return "lideranca";
    case "SST_PROFISSIONAL":
    case "CIPA_MEMBRO":
      return "sst";
    case "COLABORADOR":
    case "EMBAIXADOR":
      return "colaborador";
    default:
      return null;
  }
}

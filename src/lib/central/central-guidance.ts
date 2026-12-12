import type { GuidePerspective } from "@/domain/guide/guide-types";
import type { Signal } from "@/lib/guide/next-operation";
import { resolveProfile, type FlorenciaProfile } from "@/engine/florencia/profile-router";

// Somente orientação editorial. Não recebe tarefas, respostas, tokens ou destinos.
const roles = {
  rh: "rh",
  lideranca: "lider",
  sst: "sst",
  colaborador: "colaborador",
  direcao: "clevel",
} as const;
const boundaries: Partial<Record<FlorenciaProfile, string>> = {
  PEOPLE_OPERATIONS:
    "Trabalhe com resultados coletivos publicados. Para discutir prioridades, descreva condições de trabalho sem identificar respondentes.",
  LEADERSHIP_FACILITATOR:
    "Registre o que a equipe fez na medida atribuída a você. Evite nomes e relatos pessoais. A execução registrada ainda precisa de avaliação de eficácia.",
  RISK_STEWARD:
    "Revise apenas a versão encaminhada durante sua designação. Se a versão mudar, confirme o novo encaminhamento antes de responder.",
  INDIVIDUAL_LEARNER:
    "A devolutiva mostra iniciativas coletivas. Ela não descreve sua saúde ou seu desempenho. As práticas aqui são opcionais.",
  EXECUTIVE_SPONSOR:
    "Peça evidências de execução e de eficácia separadamente. Compare períodos somente quando método e cobertura permitirem.",
};
const blocked: Partial<Record<Signal, string>> = {
  protected:
    "Aguarde uma publicação elegível. Evite cruzar recortes ou procurar quem respondeu. Uma leitura protegida não equivale a zero.",
  error:
    "A consulta falhou. Tente novamente antes de decidir. A falha não informa se há respostas.",
  denied: "Confira o vínculo com a organização e procure a administração se esperava ter acesso.",
  disabled:
    "A administração precisa conferir a habilitação do módulo. O material de estudo continua separado das operações.",
  collecting:
    "A coleta continua em andamento. Aguarde a publicação antes de interpretar resultados.",
  no_data:
    "Ainda não há leitura publicada. Acompanhe a comunicação da organização sobre a campanha.",
  idle: "Não há tarefa confirmada para você agora. Você pode consultar o material de estudo do seu perfil.",
  closed:
    "O plano foi encerrado. Separe o histórico do ciclo das decisões para o período seguinte.",
  no_wave: "Ainda não há campanha confirmada. Aguarde a organização do ciclo.",
};
const steps: Partial<Record<GuidePerspective, Partial<Record<Signal, string>>>> = {
  rh: {
    no_wave:
      "Confira o comunicado, os controles existentes e quem fará a revisão técnica. A preparação não libera a coleta.",
    disabled:
      "Confira o comunicado e os controles do Q1. Para o Q2, confirme a habilitação com a administração.",
    available:
      "Escolha uma prioridade coletiva entre os fatores publicados. Discuta com a equipe uma medida observável e combine quando revisá-la.",
    draft: "Confira quem assumiu cada medida, o prazo e o indicador antes da ativação.",
    active:
      "Compare os registros com o combinado e identifique o que precisa de apoio. Reserve uma data para verificar o efeito.",
    interrupted:
      "Converse com a liderança sobre o impedimento e registre a decisão de ajustar ou encerrar a medida.",
    closed: "Use o histórico para separar o que foi executado do que ainda precisa de avaliação.",
  },
  lideranca: {
    assigned:
      "Escolha uma medida atribuída a você. Confira o prazo e registre uma ação concreta, a data e o que ainda falta.",
    interrupted:
      "Descreva o impedimento sem identificar pessoas e combine com o RH se a medida deve ser ajustada ou encerrada.",
  },
  sst: {
    review:
      "Leia a memória encaminhada. Confira a cobertura dos controles e justifique sua devolução com base na versão recebida.",
  },
  colaborador: {
    feedback:
      "Veja o que a organização decidiu fazer e o que já está em andamento. Se algo não estiver claro, pergunte ao RH quando haverá nova atualização.",
  },
};

export function centralGuidance(perspective: GuidePerspective, signal: Signal, hasAction: boolean) {
  if (perspective === "plataforma" || !Object.hasOwn(roles, perspective)) return null;
  const profile = resolveProfile("enterprise", roles[perspective]);
  const limit = profile && boundaries[profile];
  if (!limit) return null;
  const preparation = hasAction ? steps[perspective]?.[signal] : undefined;
  return {
    limit,
    question: preparation
      ? "Como me preparar?"
      : signal === "protected"
        ? "Por que aguardar?"
        : "O que isso significa?",
    answer:
      preparation ??
      blocked[signal] ??
      "O acesso à operação ainda não foi confirmado. Consulte a administração antes de prosseguir.",
  };
}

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
    closed: "Use o histórico para separar o que foi executado do que ainda precisa de avaliação.",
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
  if (!Object.hasOwn(basis, signal)) return null;
  const preparation = hasAction ? steps[perspective]?.[signal] : undefined;
  const explanation =
    preparation || Object.hasOwn(blocked, signal)
      ? basis[signal]
      : "A Central não confirmou uma ação compatível com seu perfil. Não é possível concluir que você tem acesso à tarefa.";
  return {
    limit,
    explanation,
    exercise:
      !hasAction && ["idle", "collecting", "no_data", "no_wave"].includes(signal)
        ? exercises[perspective]
        : null,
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

// A explicação usa somente o sinal e a presença da ação já decidida pelo servidor.
const basis: Record<Signal, string> = {
  no_wave: "Ainda não há campanha confirmada. Preparar o Q1 não autoriza iniciar a coleta do Q2.",
  disabled:
    "A habilitação do módulo está pendente. Uma etapa de preparação pode continuar disponível separadamente.",
  collecting: "A campanha está em coleta. O andamento não permite concluir como o grupo respondeu.",
  no_data:
    "A Central ainda não confirmou uma publicação. Isso não informa quantas pessoas responderam.",
  protected:
    "A leitura está protegida ou aguarda publicação. Esse estado não permite atribuir uma nota ao grupo.",
  error: "A consulta ao ciclo falhou. O resultado permanece desconhecido até uma nova consulta.",
  denied: "A sessão não confirmou acesso à operação. Isso não informa se existem resultados.",
  idle: "A Central não indicou tarefa para seu perfil nesta etapa. Isso não encerra o ciclo.",
  review:
    "A versão vigente foi encaminhada para revisão técnica. A designação vale para essa versão.",
  available:
    "O Q2 tem uma leitura publicada. Ela permite discutir prioridades coletivas sem identificar pessoas.",
  draft: "Há um plano em elaboração. A proposta ainda precisa de confirmação antes da execução.",
  active: "O plano tem medidas em andamento. O registro de execução ainda não demonstra efeito.",
  assigned:
    "O plano indica uma medida sob sua responsabilidade. O registro servirá para a revisão.",
  interrupted:
    "O plano registra uma interrupção. É preciso revisar o impedimento antes de decidir pela retomada.",
  feedback:
    "Há uma devolutiva coletiva publicada para a equipe. Ela não avalia seu desempenho individual.",
  closed: "O plano foi encerrado. O encerramento, por si só, não comprova eficácia.",
};

const exercises = {
  rh: {
    transfer: {
      question:
        "Um gerente quer comparar duas listas de presença para deduzir quem respondeu à pesquisa. Como atualizar o setor?",
      choices: [
        "Informar apenas as iniciais de quem faltou",
        "Divulgar o andamento coletivo autorizado, sem cruzar listas",
        "Enviar uma lista sem nomes, ordenada por horário de entrada",
      ],
      correct: 1,
      hints: [
        "Em equipes pequenas, iniciais podem identificar pessoas.",
        "",
        "Horários também podem revelar identidades quando combinados com a escala.",
      ],
      why: "A equipe pode acompanhar o andamento sem reconstruir a participação individual. Use apenas o agregado autorizado.",
    },
    prompt:
      "Um setor pede a lista de quem respondeu. Como acompanhar a campanha sem identificar pessoas?",
    response:
      "Combine uma data para atualizar toda a equipe e use apenas informações coletivas autorizadas. Evite cruzar recortes para descobrir quem participou.",
  },
  lideranca: {
    transfer: {
      question:
        "A equipe adotou uma escala de pausas. O registro mostra que todos a seguiram. O que levar à próxima reunião?",
      choices: [
        "A adesão registrada e uma data para avaliar o efeito",
        "A conclusão de que a fadiga diminuiu",
        "A decisão de encerrar a avaliação porque a adesão foi total",
      ],
      correct: 0,
      hints: [
        "",
        "A escala registra pausas. Que informação mostraria uma mudança na fadiga?",
        "Mesmo com adesão total, qual pergunta sobre o efeito continua aberta?",
      ],
      why: "A adesão indica execução. Combine uma revisão com um indicador pertinente antes de concluir que houve melhora.",
    },
    prompt: "Uma equipe realizou a reunião combinada. O que falta para saber se a medida ajudou?",
    response:
      "Separe o registro da reunião da avaliação do efeito. Combine qual indicador observar e quando voltar a ele.",
  },
  sst: {
    transfer: {
      question:
        "O RH alterou um controle no anexo e enviou uma cópia por mensagem. Sua designação atual aponta para a versão anterior. Como proceder?",
      choices: [
        "Estender o parecer porque o título é o mesmo",
        "Assinar a cópia mais recente recebida por mensagem",
        "Pedir a confirmação do encaminhamento da versão alterada",
      ],
      correct: 2,
      hints: [
        "Um título igual garante que os controles revisados sejam os mesmos?",
        "Receber uma cópia confirma a designação para aquela versão?",
        "",
      ],
      why: "A revisão precisa corresponder à versão atribuída. Confira o encaminhamento antes de emitir o parecer.",
    },
    prompt: "Uma nova versão chegou depois da revisão. O parecer anterior vale automaticamente?",
    response:
      "Confira a versão e o encaminhamento vigente. Uma alteração exige confirmar o escopo da revisão antes de emitir outro parecer.",
  },
  colaborador: {
    transfer: {
      question:
        "Depois de uma reunião difícil, um colega diz que prefere conversar amanhã. Como responder?",
      choices: [
        "Pedir que explique agora, enquanto se lembra",
        "Dizer que está disponível amanhã, se ele quiser",
        "Pedir ao grupo que conte o que aconteceu",
      ],
      correct: 1,
      hints: [
        "Quem escolhe o momento de falar?",
        "",
        "O colega autorizou envolver outras pessoas?",
      ],
      why: "Respeitar o tempo de quem fala também faz parte da escuta. Ofereça presença e deixe a pessoa decidir se quer retomar.",
    },
    prompt:
      "Uma colega diz que está difícil organizar as prioridades. Como ouvir antes de sugerir uma solução?",
    response:
      "Experimente perguntar “Você prefere que eu escute ou que a gente pense em opções?”. Respeite a escolha e evite pedir detalhes pessoais.",
  },
  direcao: {
    transfer: {
      question:
        "Uma filial passou a integrar o levantamento neste trimestre. A média geral subiu. O que apresentar ao conselho?",
      choices: [
        "Uma melhora em todas as filiais",
        "O efeito comprovado do programa de liderança",
        "Os resultados de cada período e a mudança de cobertura",
      ],
      correct: 2,
      hints: [
        "A média geral mostra o que aconteceu em cada filial?",
        "Que evidência permitiria atribuir a mudança ao programa?",
        "",
      ],
      why: "A composição do grupo mudou. Verifique a comparabilidade antes de comunicar tendência e avalie separadamente qualquer hipótese de causa.",
    },
    prompt:
      "Dois períodos mostram notas diferentes, mas o método mudou. É possível anunciar melhora?",
    response:
      "Peça uma verificação de método e cobertura. Sem comparabilidade, descreva os períodos separadamente e suspenda a conclusão sobre evolução.",
  },
} as const;

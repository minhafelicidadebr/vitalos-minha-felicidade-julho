import type { GuidePerspective } from "@/domain/guide/guide-types";
import type { GuideServerContext } from "@/lib/guide/guide-entry";
import { nextOperation, type Signal } from "@/lib/guide/next-operation";

// Perguntas editoriais. Sem interpolação de nomes, recortes ou textos de tarefas.
const questions: Partial<Record<GuidePerspective, Partial<Record<Signal, string>>>> = {
  rh: {
    no_wave:
      "Quais controles já documentamos e quem vai revisar a preparação antes de qualquer convite?",
    disabled: "O que podemos preparar no Q1 enquanto a administração confere a habilitação do Q2?",
    available:
      "Qual condição de trabalho aparece na leitura coletiva e que mudança pequena podemos testar para melhorá-la?",
    draft: "Quem assume cada medida, qual é o prazo e como vamos verificar o efeito?",
    active: "O que conseguimos executar, qual apoio ainda falta e quando vamos avaliar o efeito?",
    interrupted:
      "Que dependência interrompeu a medida e quando vamos decidir com a liderança se cabe ajustar ou encerrar?",
  },
  sst: {
    review:
      "Que controle descrito nesta versão ainda precisa de evidência antes de eu concluir a revisão?",
  },
  lideranca: {
    assigned:
      "Qual ação combinada já conseguimos executar e que registro podemos apresentar ao RH sem identificar pessoas?",
    interrupted:
      "Que impedimento precisamos levar ao RH e quem vai revisar o prazo antes de decidirmos sobre a retomada?",
  },
  direcao: {
    feedback: "Que decisão precisa do nosso apoio e qual evidência permitirá rever essa decisão?",
  },
  colaborador: {
    feedback:
      "Qual iniciativa coletiva já começou e quando a equipe receberá a próxima atualização?",
  },
};

export function confirmedGuidanceSignal(ctx: GuideServerContext): Signal | null {
  const { operation, perspective, activeStage } = ctx;
  if (!operation?.action || ctx.unavailable || !Object.hasOwn(questions, perspective)) return null;
  const { signal } = operation;
  const options = questions[perspective];
  if (!options || !Object.hasOwn(options, signal)) return null;
  const stage = signal === "review" || signal === "no_wave" || signal === "disabled" ? "Q1" : "Q2";
  if (activeStage !== stage || !ctx.availableLenses.includes(stage)) return null;
  const expected = nextOperation(ctx, signal).action;
  if (!expected || expected.href !== operation.action.href) return null;
  return signal;
}

export function conversationPrompt(ctx: GuideServerContext): string | null {
  const signal = confirmedGuidanceSignal(ctx);
  return signal ? (questions[ctx.perspective]?.[signal] ?? null) : null;
}

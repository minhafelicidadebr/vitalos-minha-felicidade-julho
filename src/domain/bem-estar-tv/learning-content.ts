/**
 * Bem-Estar TV — conteúdo de domínio da camada de aprendizagem.
 * Base: ted-knowledge.json, extraído do PDF "Mapeamento do Ecossistema TED"
 * (transcrição SINTETIZADA, não integral) por scripts/extract-ted-knowledge.py.
 */
import knowledge from "./ted-knowledge.json";
import type { LearningCopy, TalkKnowledge } from "@/engine/learning/talk-learning-engine";

export const TED_SOURCE_NOTE: string = knowledge.source;
export const TED_TALKS: TalkKnowledge[] = knowledge.talks;

export const LEARNING_COPY: LearningCopy = {
  thesisFront: (t) => `Qual é a ideia central que ${t.speaker} defende em “${t.title}”?`,
  insightFront: (t, cue) => `Segundo ${t.speaker}, complete ou explique: “${cue}”`,
  quoteFront: (t, stem) => `Complete o trecho de ${t.speaker}: “${stem}”`,
  quizThesisPrompt: (t) => `Qual frase resume a tese de “${t.title}”?`,
  quizIdeaPrompt: (t) => `Qual destas ideias aparece na palestra de ${t.speaker}?`,
  quizQuotePrompt: (t) => `Qual destes trechos é da palestra “${t.title}”?`,
  feedbackCorrect: (t) => `Isso mesmo — é uma ideia central de ${t.speaker} nesta palestra.`,
  feedbackFromOther: (o) =>
    `Essa ideia é de outra palestra da biblioteca: ${o.speaker}, em “${o.title}”. Compare as duas — distinguir ideias parecidas consolida as duas.`,
  predictionPrompt: (t) => `Antes de assistir: qual destas ideias você aposta que ${t.speaker} vai defender?`,
};

/** Rótulos de interface (zero label hardcoded nos componentes). */
export const UI = {
  steps: { prever: "Prever", assistir: "Assistir", lembrar: "Lembrar", verificar: "Verificar", explicar: "Explicar", levar: "Levar" },
  toolName: "Ciclo Prever · Explicar · Conferir",
  toolIntro:
    "Uma aposta antes do vídeo prepara o cérebro para notar o que importa; explicar com suas palavras depois mostra o que de fato ficou.",
  confidenceQuestion: "Quão confiante você está?",
  confidence: { baixa: "Chutando", media: "Acho que sim", alta: "Tenho certeza" },
  confirmPrediction: "Registrar aposta",
  watchCta: "Assistir à palestra",
  watchedCta: "Já assisti — revelar aposta",
  calibration: {
    "acerto-confiante": "Aposta certa e com segurança. Agora veja se consegue explicar o porquê.",
    "acerto-inseguro": "Acertou mesmo sem certeza — sinal de que a ideia já estava se formando. Vale fixar nos cartões.",
    "erro-confiante":
      "Você tinha certeza e a palestra mostrou outra coisa. Esse é o tipo de surpresa que mais ajuda a lembrar depois.",
    "erro-consciente": "Você já desconfiava. Agora a ideia certa tem onde se encaixar.",
  },
  explainPrompt: "Em uma ou duas frases, explique a ideia principal da palestra como se contasse a um colega.",
  explainPlaceholder: "Com suas palavras…",
  explainCheck: "Agora confira: quais destas ideias a sua explicação incluiu?",
  explainSubmit: "Conferir minha explicação",
  coverage: (c: number, t: number) =>
    c === t
      ? `Você cobriu as ${t} ideias-chave. Ótima explicação.`
      : `Você cobriu ${c} de ${t} ideias-chave. As que faltaram voltam primeiro na revisão dos cartões.`,
  privacy: "Seu texto fica só neste aparelho. Ninguém da empresa vê nem avalia.",
  flashTitle: "Cartões de lembrança",
  flashHint: "Tente lembrar antes de virar.",
  flip: "Virar cartão",
  flipBack: "Ver pergunta",
  revealed: "Resposta revelada",
  recall: { lembrei: "Lembrei", quase: "Quase", "nao-lembrei": "Não lembrei" },
  cardOf: (i: number, n: number) => `Cartão ${i} de ${n}`,
  prev: "Anterior",
  next: "Próximo",
  quizTitle: "Verifique sua compreensão",
  questionOf: (i: number, n: number) => `Pergunta ${i} de ${n}`,
  quizDone: (c: number, n: number) => `Você acertou ${c} de ${n}. Errar aqui faz parte: é treino, não avaliação.`,
  restart: "Recomeçar",
  bridgeTitle: "Levar para o trabalho",
  bridgeNote: "Reflexão livre, sem resposta certa. Não é registrada nem compartilhada.",
  source: "Fonte do conteúdo",
  synthNote: "Perguntas baseadas na síntese da palestra mapeada pela curadoria (não na transcrição integral).",
  empty: "As atividades desta palestra estão em preparação.",
  error: "Não foi possível montar as atividades desta palestra.",
  loading: "Preparando atividades…",
  pickTalk: "Escolha uma palestra",
};

/**
 * Ponte com o framework VitalOS (PERMA+V). Uma pergunta aberta por dimensão
 * predominante — só aparece DEPOIS das etapas de compreensão.
 */
export const BRIDGE_BY_DIMENSION: Record<string, (t: TalkKnowledge) => string> = {
  emoções: (t) =>
    `Pilar Emoções Positivas: pensando no que ${t.speaker} mostrou, que pequeno momento da sua semana de trabalho poderia ganhar mais leveza?`,
  engajamento: (t) =>
    `Pilar Engajamento: em que tarefa sua a ideia de ${t.speaker} poderia ajudar você a se envolver mais e se distrair menos?`,
  relacionamentos: (t) =>
    `Pilar Relacionamentos: com quem da sua equipe valeria testar a ideia de ${t.speaker} nesta semana — e como?`,
  significado: (t) =>
    `Pilar Significado: como a ideia de ${t.speaker} ajuda a enxergar para quem — ou para quê — o seu trabalho importa?`,
  realização: (t) =>
    `Pilar Realização: qual seria um primeiro passo pequeno, inspirado em ${t.speaker}, para avançar em algo que você vem adiando?`,
  vitalidade: (t) =>
    `Pilar Vitalidade: que ajuste simples na sua rotina de trabalho a palestra de ${t.speaker} sugere experimentar?`,
};

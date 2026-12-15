/**
 * Motor de aprendizagem por palestra (Bem-Estar TV).
 *
 * Princípio: FIDELIDADE POR CONSTRUÇÃO. Todo flashcard, questão e previsão é
 * derivado deterministicamente da base de conhecimento da palestra (tese,
 * insights, trecho). Nada é inventado: distratores são ideias REAIS de outras
 * palestras — o que transforma o quiz em prática de discriminação intercalada
 * (interleaving) e torna cada devolutiva informativa ("essa ideia é de X").
 *
 * Engine ≠ Domínio: recebe dados e textos por parâmetro, não importa src/domain.
 */

export interface TalkKnowledge {
  id: string;
  title: string;
  speaker: string;
  thesis: string;
  insights: string[];
  quote: string;
  permaPredominant: string;
}

/** Textos fornecidos pelo domínio (zero label hardcoded no motor). */
export interface LearningCopy {
  thesisFront: (t: TalkKnowledge) => string;
  insightFront: (t: TalkKnowledge, cue: string) => string;
  quoteFront: (t: TalkKnowledge, stem: string) => string;
  quizThesisPrompt: (t: TalkKnowledge) => string;
  quizIdeaPrompt: (t: TalkKnowledge) => string;
  quizQuotePrompt: (t: TalkKnowledge) => string;
  feedbackCorrect: (t: TalkKnowledge) => string;
  feedbackFromOther: (other: TalkKnowledge) => string;
  predictionPrompt: (t: TalkKnowledge) => string;
}

export type Grounding = { field: "thesis" | "insight" | "quote"; index?: number; text: string };

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  grounding: Grounding;
}

export interface QuizOption {
  id: string;
  text: string;
  correct: boolean;
  feedback: string;
  sourceTalkId: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: QuizOption[];
  grounding: Grounding;
}

export interface TalkLearningKit {
  talkId: string;
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
  /** Pré-teste antes do vídeo (efeito de pré-teste + calibração de confiança). */
  prediction: QuizQuestion;
  /** Ideias-chave para a autoexplicação conferida depois do vídeo. */
  keyIdeas: string[];
}

// ── utilitários determinísticos ─────────────────────────────────────────────

/** FNV-1a: hash estável, sem Math.random — o kit é reprodutível e testável. */
export function stableHash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function seededShuffle<T>(items: T[], seed: string): T[] {
  const out = [...items];
  let h = stableHash(seed);
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Primeira dimensão PERMA+V citada ("Significado (Meaning) e ..." → "significado"). */
export function primaryDimension(perma: string): string {
  return (perma.split(/\s|\(/)[0] ?? "").toLowerCase();
}

/** Até `max` frases da tese — resposta de verso curta e fiel. */
export function firstSentences(text: string, max = 2): string {
  const parts = text.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [text];
  return parts.slice(0, max).join("").trim();
}

/**
 * Pista de recuperação a partir de um insight. Se o insight tem rótulo
 * ("O 'Efeito IKEA': amamos..."), a pista é o rótulo; senão, o início da frase.
 */
export function insightCue(insight: string): { cue: string; isLabel: boolean } {
  const colon = insight.indexOf(":");
  if (colon > 8 && colon < insight.length * 0.6) {
    return { cue: insight.slice(0, colon).trim(), isLabel: true };
  }
  const words = insight.split(/\s+/);
  const n = Math.max(3, Math.ceil(words.length * 0.4));
  return { cue: words.slice(0, n).join(" ") + " …", isLabel: false };
}

/** Escolhe distratores reais: prefere outra dimensão PERMA (contraste nítido). */
function pickOthers(
  talk: TalkKnowledge,
  library: TalkKnowledge[],
  seed: string,
  n: number,
): TalkKnowledge[] {
  const dim = primaryDimension(talk.permaPredominant);
  const others = library.filter((t) => t.id !== talk.id && t.speaker !== talk.speaker);
  const contrast = seededShuffle(
    others.filter((t) => primaryDimension(t.permaPredominant) !== dim),
    seed,
  );
  const rest = seededShuffle(
    others.filter((t) => primaryDimension(t.permaPredominant) === dim),
    seed,
  );
  return [...contrast, ...rest].slice(0, n);
}

function buildQuestion(
  id: string,
  prompt: string,
  talk: TalkKnowledge,
  correctText: string,
  distractors: { text: string; talk: TalkKnowledge }[],
  copy: LearningCopy,
  grounding: Grounding,
): QuizQuestion {
  const options: QuizOption[] = [
    { id: `${id}-c`, text: correctText, correct: true, feedback: copy.feedbackCorrect(talk), sourceTalkId: talk.id },
    ...distractors.map((d, i) => ({
      id: `${id}-d${i}`,
      text: d.text,
      correct: false,
      feedback: copy.feedbackFromOther(d.talk),
      sourceTalkId: d.talk.id,
    })),
  ];
  return { id, prompt, options: seededShuffle(options, id), grounding };
}

// ── construção do kit ───────────────────────────────────────────────────────

export function buildLearningKit(
  talk: TalkKnowledge,
  library: TalkKnowledge[],
  copy: LearningCopy,
): TalkLearningKit {
  const flashcards: Flashcard[] = [
    {
      id: `${talk.id}-fc-tese`,
      front: copy.thesisFront(talk),
      back: firstSentences(talk.thesis),
      grounding: { field: "thesis", text: talk.thesis },
    },
    ...talk.insights.map((ins, i) => ({
      id: `${talk.id}-fc-i${i}`,
      front: copy.insightFront(talk, insightCue(ins).cue),
      back: ins,
      grounding: { field: "insight" as const, index: i, text: ins },
    })),
  ];
  if (flashcards.length < 4 && talk.quote) {
    const words = talk.quote.split(/\s+/);
    flashcards.push({
      id: `${talk.id}-fc-trecho`,
      front: copy.quoteFront(talk, words.slice(0, Math.ceil(words.length / 2)).join(" ") + " …"),
      back: talk.quote,
      grounding: { field: "quote", text: talk.quote },
    });
  }

  // Quiz (4): tese + insights (menos o último, reservado à previsão) + trecho.
  const quiz: QuizQuestion[] = [];
  const qt = `${talk.id}-q-tese`;
  quiz.push(
    buildQuestion(
      qt,
      copy.quizThesisPrompt(talk),
      talk,
      firstSentences(talk.thesis, 1),
      pickOthers(talk, library, qt, 2).map((o) => ({ text: firstSentences(o.thesis, 1), talk: o })),
      copy,
      { field: "thesis", text: talk.thesis },
    ),
  );
  const quizInsights = talk.insights.slice(0, Math.max(1, talk.insights.length - 1)).slice(0, 2);
  quizInsights.forEach((ins, i) => {
    const qid = `${talk.id}-q${i}`;
    const others = pickOthers(talk, library, qid, 3);
    quiz.push(
      buildQuestion(
        qid,
        copy.quizIdeaPrompt(talk),
        talk,
        ins,
        others.map((o) => ({ text: o.insights[i % o.insights.length], talk: o })),
        copy,
        { field: "insight", index: i, text: ins },
      ),
    );
  });
  const qq = `${talk.id}-q-trecho`;
  quiz.push(
    buildQuestion(
      qq,
      copy.quizQuotePrompt(talk),
      talk,
      talk.quote,
      pickOthers(talk, library, qq, 2).map((o) => ({ text: o.quote, talk: o })),
      copy,
      { field: "quote", text: talk.quote },
    ),
  );

  // Previsão (antes do vídeo): usa o ÚLTIMO insight, que o quiz não cobre —
  // assim o pré-teste não "entrega" respostas do quiz.
  const lastIdx = talk.insights.length - 1;
  const pid = `${talk.id}-prev`;
  const prediction = buildQuestion(
    pid,
    copy.predictionPrompt(talk),
    talk,
    talk.insights[lastIdx],
    pickOthers(talk, library, pid, 2).map((o) => ({ text: o.insights[o.insights.length - 1], talk: o })),
    copy,
    { field: "insight", index: lastIdx, text: talk.insights[lastIdx] },
  );

  return { talkId: talk.id, flashcards, quiz, prediction, keyIdeas: talk.insights };
}

// ── calibração metacognitiva ────────────────────────────────────────────────

export type Confidence = "baixa" | "media" | "alta";
export type CalibrationOutcome =
  | "acerto-confiante"
  | "acerto-inseguro"
  | "erro-confiante" // hipercorreção: erro com alta confiança tende a ser o mais bem corrigido
  | "erro-consciente";

export function calibrate(correct: boolean, confidence: Confidence): CalibrationOutcome {
  const sure = confidence === "alta";
  if (correct) return sure ? "acerto-confiante" : "acerto-inseguro";
  return sure ? "erro-confiante" : "erro-consciente";
}

/** Cobertura da autoexplicação: quantas ideias-chave a pessoa marcou ter incluído. */
export function explanationCoverage(checked: boolean[]): { covered: number; total: number; ratio: number } {
  const covered = checked.filter(Boolean).length;
  const total = checked.length;
  return { covered, total, ratio: total ? covered / total : 0 };
}

// ── validador de fidelidade (gate de qualidade) ─────────────────────────────

export interface KitIssue {
  talkId: string;
  problem: string;
}

export function validateKit(kit: TalkLearningKit, talk: TalkKnowledge): KitIssue[] {
  const issues: KitIssue[] = [];
  const push = (problem: string) => issues.push({ talkId: talk.id, problem });
  const sources = new Set([talk.thesis, firstSentences(talk.thesis, 1), talk.quote, ...talk.insights]);

  if (kit.flashcards.length < 4) push(`apenas ${kit.flashcards.length} flashcards`);
  for (const f of kit.flashcards) {
    if (!sources.has(f.grounding.text)) push(`flashcard ${f.id} sem ancoragem na base`);
    if (!f.front.trim() || !f.back.trim()) push(`flashcard ${f.id} vazio`);
  }
  if (kit.quiz.length < 3) push(`apenas ${kit.quiz.length} questões`);
  const grounded = new Set<string>();
  for (const q of [...kit.quiz, kit.prediction]) {
    const correct = q.options.filter((o) => o.correct);
    if (correct.length !== 1) push(`${q.id}: ${correct.length} alternativas corretas`);
    if (correct[0] && !sources.has(correct[0].text)) push(`${q.id}: correta fora da base`);
    if (new Set(q.options.map((o) => o.text)).size !== q.options.length) push(`${q.id}: alternativas repetidas`);
    if (q.options.some((o) => !o.correct && o.sourceTalkId === talk.id)) push(`${q.id}: distrator da própria palestra`);
    if (q.options.some((o) => !o.feedback)) push(`${q.id}: alternativa sem devolutiva`);
    const key = `${q.grounding.field}:${q.grounding.index ?? ""}`;
    if (grounded.has(key)) push(`${q.id}: repete a ideia ${key}`);
    grounded.add(key);
  }
  return issues;
}

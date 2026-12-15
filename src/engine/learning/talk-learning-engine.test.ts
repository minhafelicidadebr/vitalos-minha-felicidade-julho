import { describe, expect, test } from "bun:test";
import {
  buildLearningKit,
  calibrate,
  explanationCoverage,
  insightCue,
  primaryDimension,
  validateKit,
} from "./talk-learning-engine";
import { BRIDGE_BY_DIMENSION, LEARNING_COPY, TED_TALKS } from "@/domain/bem-estar-tv/learning-content";

const kitFor = (id: string) => {
  const talk = TED_TALKS.find((t) => t.id === id)!;
  return { talk, kit: buildLearningKit(talk, TED_TALKS, LEARNING_COPY) };
};

describe("base de conhecimento TED", () => {
  test("45 palestras com tese, ≥2 insights e trecho", () => {
    expect(TED_TALKS.length).toBe(45);
    for (const t of TED_TALKS) {
      expect(t.thesis.length).toBeGreaterThan(40);
      expect(t.insights.length).toBeGreaterThanOrEqual(2);
      expect(t.quote.length).toBeGreaterThan(20);
    }
  });
  test("toda dimensão PERMA+V tem ponte VitalOS", () => {
    for (const t of TED_TALKS) expect(BRIDGE_BY_DIMENSION[primaryDimension(t.permaPredominant)]).toBeDefined();
  });
});

describe("kit de aprendizagem — auditoria nas 45 palestras", () => {
  test("validador de fidelidade não encontra nenhum problema", () => {
    const issues = TED_TALKS.flatMap((t) => validateKit(buildLearningKit(t, TED_TALKS, LEARNING_COPY), t));
    expect(issues).toEqual([]);
  });
  test("cada palestra: ≥4 flashcards, 3–4 questões, previsão com 3 alternativas", () => {
    for (const t of TED_TALKS) {
      const kit = buildLearningKit(t, TED_TALKS, LEARNING_COPY);
      expect(kit.flashcards.length).toBeGreaterThanOrEqual(4);
      expect(kit.quiz.length).toBe(t.insights.length >= 3 ? 4 : 3);
      expect(kit.prediction.options.length).toBe(3);
    }
  });
  test("determinístico: o mesmo kit sempre", () => {
    expect(kitFor("ted-045").kit).toEqual(kitFor("ted-045").kit);
  });
  test("previsão não antecipa nenhuma resposta do quiz", () => {
    for (const t of TED_TALKS) {
      const kit = buildLearningKit(t, TED_TALKS, LEARNING_COPY);
      const right = kit.prediction.options.find((o) => o.correct)!.text;
      const quizRight = kit.quiz.map((q) => q.options.find((o) => o.correct)!.text);
      expect(quizRight).not.toContain(right);
    }
  });
});

describe("Ariely (ted-045) — piloto", () => {
  test("cartão do Efeito IKEA usa o rótulo como pista", () => {
    const { kit } = kitFor("ted-045");
    const ikea = kit.flashcards.find((f) => f.back.includes("IKEA"))!;
    expect(ikea.front).toContain("Efeito IKEA");
    expect(ikea.front).not.toContain("amamos");
  });
  test("devolutiva de distrator nomeia a palestra de origem", () => {
    const { kit } = kitFor("ted-045");
    const wrong = kit.quiz[1].options.find((o) => !o.correct)!;
    const origin = TED_TALKS.find((t) => t.id === wrong.sourceTalkId)!;
    expect(wrong.feedback).toContain(origin.speaker);
  });
});

describe("neuroaprendizagem: calibração e autoexplicação", () => {
  test("hipercorreção identifica erro com alta confiança", () => {
    expect(calibrate(false, "alta")).toBe("erro-confiante");
    expect(calibrate(true, "baixa")).toBe("acerto-inseguro");
  });
  test("cobertura da explicação", () => {
    expect(explanationCoverage([true, false, true])).toEqual({ covered: 2, total: 3, ratio: 2 / 3 });
  });
  test("pista sem rótulo usa início da frase", () => {
    expect(insightCue("A gratidão é a fonte da alegria e não o contrário.").cue.endsWith("…")).toBe(true);
  });
});

import { studioExamples } from "./studio-examples";
import { useSyncExternalStore } from "react";
import { lessonBySlug, type Activity } from "./cine-activities";

const handoff = {
  feedback: undefined,
  group: "Rotina",
  pillar: "Clareza & Direção",
  leadership: "Delegar com clareza",
  topic: "Passagem de turno",
  lens: "Rotina operacional",
  scenario: "Um pedido ficou pendente. Quem assume o próximo passo quando muda a equipe?",
  title: "Passagem de turno sem perder o fio",
  text: "Antes de sair, registre a pendência e o prazo no quadro do turno.\nCombine com a equipe quem vai assumir a tarefa.\nPeça a quem recebe o turno que confirme o próximo passo.",
};
export const examples = [...studioExamples, handoff];
export const sample = studioExamples[0]!;
export const prompts = ["Como começar?", "O que vem em seguida?", "Como fechar o processo?"];
export function sourceLines(text: string) {
  const lines = text
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
  return lines.length === 3 &&
    lines.every((s) => s.length >= 8 && s.length <= 220) &&
    new Set(lines).size === 3
    ? lines
    : null;
}
export function prepare(title: string, text: string): Activity | null {
  const lines = sourceLines(text);
  if (!lines || !title.trim() || title.length > 72) return null;
  const index = studioExamples.findIndex((item) => item.text === text);
  const selected = studioExamples[index];
  if (selected) {
    const order = [2, 0, 1].map((_, i) => (i + index + 2) % 3);
    return {
      title: title.trim(),
      objective: selected.objective,
      cards: selected.questions.map((q, i) => [q, lines[i]!]),
      scenario: selected.scenario,
      choiceSources: order,
      choices: order.map((i) => [lines[i]!, selected.feedback[(i + 1) % 3]!]),
      transfer: selected.transfer,
    };
  }
  const example = text === handoff.text;
  const [first, second, last] = lines as [string, string, string];
  return {
    title: title.trim(),
    cards: (example
      ? [
          "O que precisa ficar registrado antes da saída?",
          "Como evitar que a pendência fique sem responsável?",
          "Como conferir se a passagem foi compreendida?",
        ]
      : prompts
    ).map((q, i) => [q, lines[i]!]),
    scenario: example
      ? "A entrega mudou para amanhã. A pendência e o novo prazo já estão no quadro, mas o turno acaba em cinco minutos. Qual é o próximo passo?"
      : "Imagine que um colega já cumpriu a primeira etapa. Qual é a próxima ação prevista no roteiro?",
    choices: [
      [last, "Esse é o fechamento. Antes, confira a etapa 2."],
      [first, "Essa ação já foi realizada. Retome o roteiro a partir da segunda linha."],
      [second, "Essa é a segunda etapa do roteiro. Depois dela, confira como encerrar o processo."],
    ],
    transfer: example
      ? [
          "Uma solicitação chega no fim de uma reunião remota. Como evitar que se perca até a próxima reunião?",
          "Registre a solicitação e o prazo na ata, combine uma pessoa responsável e peça que ela confirme o que fará a seguir.",
        ]
      : [
          "Se você precisasse orientar outra equipe, como explicaria a sequência?",
          "Comece pelo contexto e confira cada ação na ordem indicada. Ao final, peça à equipe que explique o próximo passo com as próprias palavras.",
        ],
  };
}
export function ready(a: Activity) {
  const valid = (s: string) => s.trim().length > 0 && s.length <= 320;
  return (
    valid(a.title) &&
    valid(a.scenario) &&
    a.transfer.length === 2 &&
    a.transfer.every(valid) &&
    new Set(a.cards.map(([, answer]) => answer.trim().toLowerCase())).size === 3 &&
    [a.cards, a.choices].every(
      (rows) =>
        rows.length === 3 &&
        rows.every((pair) => pair.length === 2 && pair.every(valid)) &&
        new Set(rows.map(([label]) => label.trim().toLowerCase())).size === 3,
    )
  );
}

// Simulação em memória. O texto de trabalho e o aceite ficam no editor.
let current: { version: number; lesson: Activity; filmSlug?: string } | null = null;
let version = 0;
const observers = new Set<() => void>();
function subscribe(fn: () => void) {
  observers.add(fn);
  return () => {
    observers.delete(fn);
  };
}
export function useStudioDemo() {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
}
export function showReviewed(lesson: Activity, reviewed: Activity | null, filmSlug?: string) {
  if (lesson !== reviewed || !ready(lesson)) return false;
  if (filmSlug !== undefined && lessonBySlug.get(filmSlug) !== lesson) return false;
  current = { version: ++version, lesson: structuredClone(lesson), filmSlug };
  observers.forEach((fn) => fn());
  return true;
}
export function withdrawStudio() {
  current = null;
  observers.forEach((fn) => fn());
}

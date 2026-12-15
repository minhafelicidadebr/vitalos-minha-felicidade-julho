import { useSyncExternalStore } from "react";
import {
  actors,
  canContribute,
  challenges,
  progressFor,
  type Actor,
  type Challenge,
} from "@/engine/game/cooperative-challenges";
const event = "vitalos:challenge-demo";
const prefix = "vitalos:challenge-demo:v1:";
const memory = new Map<string, string>();

function read(id: string) {
  try {
    return sessionStorage.getItem(prefix + id) ?? memory.get(id) ?? "";
  } catch {
    return memory.get(id) ?? "";
  }
}
function subscribe(listener: () => void) {
  window.addEventListener(event, listener);
  return () => window.removeEventListener(event, listener);
}
function participants(raw: string) {
  return raw.split(",").filter((a): a is Actor => Object.hasOwn(actors, a));
}

export function useDemoParticipants(id: string) {
  return participants(
    useSyncExternalStore(
      subscribe,
      () => read(id),
      () => "",
    ),
  );
}
export function useDemoTotal(id: string) {
  const list = useDemoParticipants(id);
  const c = challenges.find((item) => item.id === id);
  return c ? progressFor(c, "atendimento", list).current : undefined;
}
export function recordDemoContribution(c: Challenge, actor: Actor) {
  const list = participants(read(c.id));
  const now = progressFor(c, actor, list);
  if (!canContribute(c, actor) || now.recorded || !now.remaining) return false;
  const next = [...list, actor].join(",");
  try {
    sessionStorage.setItem(prefix + c.id, next);
  } catch {
    /* Memory covers this visit. */
  }
  memory.set(c.id, next);
  window.dispatchEvent(new Event(event));
  return true;
}

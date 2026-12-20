import { useSyncExternalStore } from "react";
import { catalogue } from "./cine-search";

export type Campaign = { readonly title: string; readonly ids: readonly string[] };
const byId = new Map(catalogue.map((f) => [f.id, f]));
export const campaignFilms = (c: Campaign) => c.ids.flatMap((id) => byId.get(id) ?? []);

export function snapshot(draft: Campaign): Campaign | null {
  const title = draft.title.trim();
  if (
    !title ||
    title.length > 72 ||
    !draft.ids.length ||
    new Set(draft.ids).size !== draft.ids.length ||
    draft.ids.some((id) => !byId.has(id))
  )
    return null;
  return Object.freeze({ title, ids: Object.freeze([...draft.ids]) });
}

// Uma única empresa fictícia. Nenhum cadastro, persistência ou operação institucional.
let active: Campaign | null = null;
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function simulateCampaign(draft: Campaign | null) {
  const next = draft ? snapshot(draft) : null;
  if (draft && !next) return false;
  active = next;
  listeners.forEach((fn) => fn());
  return true;
}
export function useDemoCampaign() {
  return useSyncExternalStore(
    subscribe,
    () => active,
    () => null,
  );
}

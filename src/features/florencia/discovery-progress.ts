import { themes } from "./discoveries";
export type DiscoveryAccount = { userId: string; orgId: string };
export function discoveryKey(account?: DiscoveryAccount) {
  if (!account?.orgId.trim() || !account.userId.trim()) return null;
  return "vitalos:discoveries:v1:" + JSON.stringify([account.orgId, account.userId]);
}
const catalog = themes.flatMap((t) => t.items.map((item) => item.id));
export function readMarks(key: string | null) {
  if (!key) return { ids: [], stored: false, error: "" };
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return { ids: [], stored: false, error: "" };
    const ids: unknown = JSON.parse(raw);
    if (
      Array.isArray(ids) &&
      ids.length <= catalog.length &&
      ids.every((id) => catalog.includes(id)) &&
      new Set(ids).size === ids.length
    )
      return { ids: ids as string[], stored: true, error: "" };
    return {
      ids: [],
      stored: true,
      error: "Marcas inválidas. Apague os dados locais para recomeçar.",
    };
  } catch {
    return { ids: [], stored: false, error: "Não foi possível ler as marcas deste navegador." };
  }
}
export function writeMarks(key: string, ids: string[] | null) {
  try {
    if (ids === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(ids));
    return true;
  } catch {
    return false;
  }
}

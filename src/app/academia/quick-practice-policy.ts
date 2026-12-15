import { z } from "zod";
import { todayInSaoPaulo } from "@/lib/ivo/local-date";
// Preserve as edições anteriores. Mudanças no caso ou na fonte exigem nova versão.
export const editions: Readonly<Record<string, string>> = Object.freeze({
  "operational-design@1": "2a9c1e5817eac897b9ab932b1a0741d2ac94e4172808c40c2362489cb34252a6",
  "employee-voice@1": "b2ba519a5b16b82c833d5945e212d05ac9d66377d0455c2224cea7babf2fb54f",
  "appreciation@1": "abc6f9045d025c893dcf0986527f5d292de8912efe04db0b37fe49dd64374076",
  "workload-pressures@1": "2f12d1c3989e5188aa7e1dc34416007645ce30d2ea57dd28ad99342f9201f87b",
});

const date = z.string().date();
const event = z.discriminatedUnion("decision", [
  z
    .object({
      decision: z.literal("approve"),
      digest: z.string().regex(/^[a-f0-9]{64}$/),
      on: date,
      through: date,
      sourceThrough: date,
      record: z.string().trim().min(1),
    })
    .strict(),
  z.object({ decision: z.literal("suspend"), on: date, record: z.string().trim().min(1) }).strict(),
]);
const history = z.array(event);
type History = z.infer<typeof history>;
// Apenas referências públicas de parecer. Sem nomes, justificativas ou dados pessoais.
const records: Readonly<Record<string, History>> = {
  "operational-design@1": [],
  "employee-voice@1": [],
  "appreciation@1": [],
  "workload-pressures@1": [],
};

export function editionState(
  key: string,
  today = todayInSaoPaulo(),
  events: unknown = records[key],
) {
  if (!Object.hasOwn(editions, key) || !date.safeParse(today).success) return "invalid";
  const parsed = history.safeParse(events);
  if (!parsed.success) return "invalid";
  const seen = new Set<string>();
  let previous = "";
  for (const item of parsed.data) {
    if (item.on < previous || item.on > today || seen.has(item.record)) return "invalid";
    if (
      item.decision === "approve" &&
      (item.digest !== editions[key] || item.through < item.on || item.sourceThrough < item.on)
    )
      return "invalid";
    previous = item.on;
    seen.add(item.record);
  }
  const last = parsed.data.at(-1);
  if (!last) return "review";
  if (last.decision === "suspend") return "suspended";
  if (last.sourceThrough < today || last.through < today) return "expired";
  return "approved";
}
export const editionLabels = {
  invalid: "Ficha editorial indisponível.",
  suspended: "Prática suspensa para revisão.",
  expired: "Prazo de revisão vencido.",
  review: "Aguardando revisão institucional",
  approved: "Revisada para uso pedagógico",
};

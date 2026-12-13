import { z } from "zod";
import { laboratory } from "./florencia-lab";
import ledger from "../docs/ai/florencia/curadoria.json";

const field = z.string().trim().min(1);
const date = z.string().date();
const roles = z.enum(["author", "expert", "privacy", "authority"]);
const evidence = z
  .object({ study: field, population: field, design: field, limitations: field, reference: field })
  .strict();
const admission = z
  .object({
    owner: field,
    license: field,
    purpose: field,
    locator: field,
    classification: z.literal("institutional"),
    personalData: z.literal(false),
    studies: z.array(evidence),
  })
  .strict();
const event = z
  .object({
    id: field,
    fingerprint: z.string().regex(/^[a-f0-9]{64}$/),
    actor: field,
    date,
    reason: field,
    action: z.enum([
      "submit",
      "verify",
      "clear",
      "approve",
      "publish",
      "return",
      "suspend",
      "revoke",
      "replace",
    ]),
    admission: admission.optional(),
    until: date.optional(),
  })
  .strict();
export const schema = z
  .object({
    people: z.array(z.object({ id: z.string().regex(/^[a-z0-9_-]+$/), role: roles }).strict()),
    events: z.array(event),
    withdrawnStudies: z.array(
      z.object({ study: field, actor: field, date, reason: field }).strict(),
    ),
  })
  .strict();
type Action = z.infer<typeof event>["action"];
type Stage = "draft" | Action;
const rules: Record<Action, [z.infer<typeof roles>, Stage[]]> = {
  submit: ["author", ["draft", "return", "suspend"]],
  verify: ["expert", ["submit"]],
  clear: ["privacy", ["verify"]],
  approve: ["authority", ["clear"]],
  publish: ["authority", ["approve"]],
  return: ["expert", ["submit", "verify", "clear"]],
  suspend: ["authority", ["publish"]],
  revoke: ["authority", ["approve", "publish", "suspend"]],
  replace: ["authority", ["publish", "suspend"]],
};
type Row = ReturnType<typeof laboratory>[number];
export function review(raw: unknown, today: string, rows: Row[]) {
  date.parse(today);
  const data = schema.parse(raw);
  const people = new Map(data.people.map((p) => [p.id, p.role]));
  if (people.size !== data.people.length) throw Error("Identidade duplicada");
  const withdrawn = new Set(
    data.withdrawnStudies.map((s) => {
      if (people.get(s.actor) !== "authority" || s.date > today) throw Error("Retirada inválida");
      if (!rows.some((r) => r.sources.includes(s.study)))
        throw Error("Fonte sem vínculo conhecido");
      return s.study;
    }),
  );
  const states = new Map<string, { stage: Stage; date: string; until?: string }>();
  for (const e of data.events) {
    const row = rows.find((r) => r.id === e.id);
    if (!row) throw Error("Competência desconhecida");
    const key = e.id + "/" + e.fingerprint;
    const prev = states.get(key) ?? { stage: "draft", date: "" };
    const [role, allowed] = rules[e.action];
    if (
      people.get(e.actor) !== role ||
      !allowed.includes(prev.stage) ||
      e.date < prev.date ||
      e.date > today
    )
      throw Error("Transição inválida " + key);
    if ((e.action === "submit") !== !!e.admission || (e.action === "approve") !== !!e.until)
      throw Error("Campos incompatíveis");
    if (e.admission && row.fingerprint === e.fingerprint) {
      const studies = e.admission.studies.map((s) => s.study).sort();
      if (JSON.stringify(studies) !== JSON.stringify([...new Set(row.sources)].sort()))
        throw Error("Bibliografia divergente");
    }
    const until = e.action === "submit" ? undefined : (e.until ?? prev.until);
    if ((e.action === "approve" || e.action === "publish") && (!until || until <= e.date))
      throw Error("Validade insuficiente");
    states.set(key, { stage: e.action, date: e.date, until });
  }
  return rows.map((row) => {
    const state = states.get(row.id + "/" + row.fingerprint);
    const blocked = row.sources.filter((s) => withdrawn.has(s));
    const failed = row.results.filter((x) => !x.pass);
    const reason = blocked.length
      ? "source_withdrawn"
      : failed.length
        ? "regression"
        : state?.stage === "revoke" || state?.stage === "replace" || state?.stage === "suspend"
          ? state.stage
          : state?.until && today >= state.until
            ? "expired"
            : (state?.stage ?? "draft");
    return {
      ...row,
      stage: state?.stage ?? "draft",
      until: state?.until ?? null,
      reason,
      blocked,
      editorialCurrent: reason === "publish",
      evaluation: failed.length ? "failed" : row.results.length ? "passed" : "uncovered",
    };
  });
}
if (import.meta.main) {
  const today = process.argv[2] ?? new Date().toISOString().slice(0, 10);
  const rows = review(ledger, today, laboratory());
  if (process.argv[3] === "--md") {
    console.log("# FlorêncIA · fila de curadoria · " + today + "\n");
    console.log(
      "Relatório local para revisão humana. A vigência editorial é independente da autorização de uso no produto.\n",
    );
    const checks = rows.flatMap((r) => r.results);
    console.log(
      `**${rows.filter((r) => r.editorialCurrent).length} de ${rows.length} fichas vigentes** · ${checks.filter((c) => c.pass).length}/${checks.length} verificações técnicas aprovadas · ${rows.filter((r) => !r.results.length).length} fichas sem resposta avaliada.\n`,
    );
    console.log(
      "| Competência | Maturidade | Fonte vinculada | Testes | Estado | Próxima revisão |\n|---|---|---|---|---|---|",
    );
    for (const r of rows.sort((a, b) => b.results.length - a.results.length)) {
      const score = r.results.length
        ? r.results.filter((x) => x.pass).length + "/" + r.results.length
        : "sem cobertura";
      console.log(
        `| ${r.name} | ${r.status} | ${r.sources.join(", ") || "—"} | ${score} | ${r.reason === "draft" ? "rascunho" : r.reason} | ${r.until ?? "—"} |`,
      );
    }
    console.log("\n[Protocolo de revisão](CURADORIA.md) · [Biblioteca](BIBLIOTECA.md)");
  } else
    console.log(
      JSON.stringify(
        { today, total: rows.length, current: rows.filter((x) => x.editorialCurrent).length, rows },
        null,
        2,
      ),
    );
  if (rows.some((r) => r.evaluation === "failed")) process.exitCode = 1;
}

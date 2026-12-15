import { retrieveForReview } from "./florencia-retrieve";
import { compileLibrary } from "./florencia-library";
import { test, expect } from "bun:test";
import { review } from "./florencia-curation";
import { laboratory } from "./florencia-lab";
import ledger from "../docs/ai/florencia/curadoria.json";
const day = "2026-12-12";
const rows = laboratory();
const covered = rows.filter((r) => r.results.length);
const people = ["author", "expert", "privacy", "authority"].map((role) => ({ role, id: role }));
function scenario(row = covered[0]) {
  const base = { id: row.id, fingerprint: row.fingerprint, date: day, reason: "ensaio sintético" };
  const events = [
    {
      ...base,
      actor: "author",
      action: "submit",
      admission: {
        owner: "IFT exemplo",
        license: "teste",
        purpose: "teste",
        locator: "seção",
        personalData: false,
        classification: "institutional",
        studies: row.sources.map((study) => ({
          study,
          population: "grupo",
          design: "exemplo",
          limitations: "exemplo",
          reference: "referência",
        })),
      },
    },
    { ...base, actor: "expert", action: "verify" },
    { ...base, actor: "privacy", action: "clear" },
    { ...base, actor: "authority", action: "approve", until: "2027-01-01" },
    { ...base, actor: "authority", action: "publish" },
  ];
  return { people: [...people], events, withdrawnStudies: [] };
}
test("cobertura explícita e preservação de saídas válidas", () => {
  const result = review(ledger, day, rows);
  expect(result.filter((r) => r.evaluation === "uncovered")).toHaveLength(11);
  expect(covered.flatMap((r) => r.results)).toHaveLength(28);
  for (const r of covered) for (const c of r.results) expect(c.pass).toBe(true);
});
test("publicação é exclusiva da edição e expira no início da data limite", () => {
  const r = covered[0],
    data = scenario();
  expect(review(data, day, [r])[0].editorialCurrent).toBe(true);
  expect(review(data, "2027-01-01", [r])[0].reason).toBe("expired");
  expect(review(data, day, [{ ...r, fingerprint: "0".repeat(64) }])[0].reason).toBe("draft");
  expect(
    review(data, day, [{ ...r, results: r.results.map((x) => ({ ...x, pass: false })) }])[0].reason,
  ).toBe("regression");
});
test("separação de funções, bibliografia, privacidade e ordem", () => {
  const check = (mutate: (s: ReturnType<typeof scenario>) => void) => {
    const data = scenario();
    mutate(data);
    expect(() => review(data, day, rows)).toThrow();
  };
  check((d) => (d.events[3].actor = "author"));
  check((d) => d.people.push({ role: "expert", id: "author" }));
  check((d) => d.events.splice(2, 1));
  check((d) =>
    Object.assign(d.events[0], {
      admission: {
        ...("admission" in d.events[0] ? d.events[0].admission : {}),
        personalData: true,
      },
    }),
  );
  check((d) =>
    Object.assign(d.events[0], {
      admission: { ...("admission" in d.events[0] ? d.events[0].admission : {}), studies: [] },
    }),
  );
  check((d) => Object.assign(d.events[3], { until: day }));
  check((d) => (d.events[1].date = "2026-12-11"));
});
test("retirada de TRU-006 suspende só suas duas dependentes", () => {
  const data = {
    people,
    events: covered.flatMap((r) => scenario(r).events),
    withdrawnStudies: [{ study: "TRU-006", actor: "authority", date: day, reason: "exemplo" }],
  };
  const report = review(data, day, rows);
  expect(report.filter((r) => r.reason === "source_withdrawn")).toHaveLength(2);
  expect(report.filter((r) => r.editorialCurrent).flatMap((r) => r.sources)).toEqual([
    "LDR-007",
    "LDR-007",
  ]);
});
test("retirada impede republicação direta e exige novo fluxo após suspensão", () => {
  for (const action of ["suspend", "replace", "revoke"]) {
    const data = scenario();
    data.events.push({ ...data.events[4], action });
    expect(review(data, day, [covered[0]])[0].reason).toBe(action);
    data.events.push(data.events[4]);
    expect(() => review(data, day, rows)).toThrow();
  }
});

test("retirada com chave desconhecida não produz relatório enganoso", () => {
  expect(() =>
    review(
      {
        people,
        events: [],
        withdrawnStudies: [{ study: "TRU-Errado", actor: "authority", date: day, reason: "teste" }],
      },
      day,
      rows,
    ),
  ).toThrow("Fonte");
});

test("consulta editorial revalida cada leitura, sem gabarito ou reutilização após retirada", () => {
  const library = compileLibrary();
  for (const row of covered) {
    const r = library.cards.find((c) => c.skill_id === row.id)!.responses[0];
    const query = {
      action: r.action,
      profile: "lider",
      segment: "enterprise",
      route: "/voz-segura",
      privacy: "aggregate_only",
      mode: "DEMO",
    };
    const synthetic = scenario(row);
    expect(
      retrieveForReview(query, { people: [], events: [], withdrawnStudies: [] }, day),
    ).toBeNull();
    const result = retrieveForReview(query, synthetic, day);
    expect(result?.statement).toBe(r.claim.safe_claim);
    if (r.claim.caveat) expect(result?.caveat).toContain(r.claim.caveat);
    expect(result?.source.id).toBe(r.studyId);
    expect(result?.fingerprint).toBe(row.fingerprint);
    expect(Object.keys(result!).sort()).toEqual([
      "caveat",
      "claim",
      "edition",
      "fingerprint",
      "source",
      "statement",
      "until",
    ]);
    for (const change of [
      { profile: "rh" },
      { segment: "school" },
      { route: "/" },
      { privacy: "self_private" },
      { mode: "REAL" },
      { action: "?" },
      { tenant: "outro" },
    ]) {
      expect(retrieveForReview({ ...query, ...change }, synthetic, day)).toBeNull();
    }
    expect(retrieveForReview(query, synthetic, "2027-01-01")).toBeNull();
    expect(
      retrieveForReview(
        query,
        {
          ...synthetic,
          withdrawnStudies: [{ actor: "authority", date: day, study: r.studyId, reason: "ensaio" }],
        },
        day,
      ),
    ).toBeNull();
    synthetic.events.push({ ...synthetic.events[4], action: "revoke" });
    expect(retrieveForReview(query, synthetic, day)).toBeNull();
  }
});

import { center } from "./florencia-center";
import { editorialCaveat } from "./florencia-library";

test("centro local separa cobertura, vigência e gabaritos de revisão", async () => {
  const { html, failed } = await center(day);
  expect(failed).toBe(false);
  expect(html).toContain("28 de 28 testes técnicos aprovados");
  expect(html).toContain("Sem respostas avaliadas · 11");
  expect(html.match(/em revisão local/g)).toHaveLength(5);
  expect(html).toContain("Correspondência adequada (C2)");
  expect(html).not.toContain("<script");
  expect(editorialCaveat({ claim: { caveat: "A" }, caveat: "B" })).toBe("A B");
  expect(editorialCaveat({ claim: { caveat: "A" }, caveat: "A" })).toBe("A");
});
test("centro prioriza fontes retiradas e mantém justificativas como texto", async () => {
  const record = scenario();
  record.events[0].reason = "<script>teste</script>";
  const { html } = await center(day, {
    ...record,
    withdrawnStudies: [
      { actor: "authority", date: day, study: covered[0].sources[0], reason: "retração sintética" },
    ],
  });
  expect(html).toContain("Impedimentos · 2");
  expect(html).toContain("retração sintética");
  expect(html).toContain("&lt;script&gt;");
  expect(html).not.toContain("<script>");
  expect(html).toContain("0 de 15 competências com vigência");
  await expect(center(day, { ...record, people: [] })).rejects.toThrow();
});

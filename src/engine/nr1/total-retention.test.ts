// Regra T · total organizacional retido por padrão quando há risco de reconstrução.
// Modela o que cada papel SABE e tenta reconstruir os recortes ocultos (soma ou adesão) a partir
// do que RECEBE, dentro de um ciclo e entre ciclos. O ataque é real: o teste de controle mostra que
// ele funciona sobre a publicação anterior (total visível) e deixa de funcionar com a regra T.
import { describe, expect, test } from "bun:test";
import { computeCoverage, type CoverageRecorteInput } from "./coverage-engine";
import { publishCoverage, totalAtRisk, type PublishedCoverage } from "./publication-projection";
import { splitCadastroPublicacao } from "./sst-group-separation";
import { groupSmallCuts } from "./small-cut-grouping";

type Interval = [number, number];
/** Contagens compatíveis com uma taxa arredondada (o papel não recebe contagens). */
const countsFromRate = (ratePct: number, h: number): Interval => [Math.ceil(((ratePct - 0.5) / 100) * h - 1e-9), Math.floor(((ratePct + 0.5) / 100) * h + 1e-9)];

/** O que um papel sabe por fora do app. */
interface Knowledge {
  /** Quadro que o papel conhece (RH: todos os grupos que declarou; liderança: só o próprio). */
  headcount: Record<string, number>;
  /** Grupos que o papel sabe que existem (RH e SST: cadastro; liderança: o próprio e os publicados). */
  groups: string[];
}

/**
 * Ataque por diferença: com total + quadro + recortes publicados, estima as respostas somadas dos
 * grupos ocultos. Devolve null quando o papel não tem o necessário (sem total publicado, ou quadro
 * de algum grupo desconhecido).
 */
function reconstructHidden(k: Knowledge, v: PublishedCoverage): { hidden: string[]; sum: Interval } | null {
  const shown = new Set(v.recortes.map((r) => r.key));
  const hidden = k.groups.filter((g) => !shown.has(g));
  if (hidden.length === 0 || v.total.state !== "visible") return null;
  if (!k.groups.every((g) => g in k.headcount)) return null;
  const totalH = k.groups.reduce((s, g) => s + k.headcount[g]!, 0);
  const [tLo, tHi] = countsFromRate(v.total.ratePct, totalH);
  let lo = tLo;
  let hi = tHi;
  for (const r of v.recortes) {
    if (r.cell.state !== "visible") return null;
    const [a, b] = countsFromRate(r.cell.ratePct, k.headcount[r.key]!);
    lo -= b;
    hi -= a;
  }
  return { hidden, sum: [Math.max(0, lo), hi] };
}

/** Publicação ANTERIOR à regra T (a37b243/4f291fb): total visível mesmo com recorte suprimido. */
const publishWithoutRuleT = (c: ReturnType<typeof computeCoverage>): PublishedCoverage => ({
  ...publishCoverage(c),
  total: c.total.state === "protected" ? { state: "indisponivel" as const } : c.total,
});

const FIXTURE: CoverageRecorteInput[] = [
  { key: "turno_a", responses: 14, headcount: 20 },
  { key: "turno_b", responses: 9, headcount: 18 },
  { key: "equipe_c", responses: 3, headcount: 6 },
];
const HC = Object.fromEntries(FIXTURE.map((r) => [r.key, r.headcount!]));
const GROUPS = FIXTURE.map((r) => r.key);
const RH: Knowledge = { headcount: HC, groups: GROUPS };

describe("regra T · controle: o ataque funciona sem a regra", () => {
  test("RH, sem a regra T: total 59% + A 70% + quadros → B e C somam exatamente 12 respostas", () => {
    const leak = reconstructHidden(RH, publishWithoutRuleT(computeCoverage(FIXTURE)));
    expect(leak).toEqual({ hidden: ["turno_b", "equipe_c"], sum: [12, 12] });
  });
});

describe("regra T · por papel, no mesmo ciclo", () => {
  const c = computeCoverage(FIXTURE);

  test("RH (grupos e quadro que declarou): total retido, nada a reconstruir", () => {
    const v = publishCoverage(c);
    expect(v.total).toEqual({ state: "indisponivel" });
    expect(reconstructHidden(RH, v)).toBeNull();
  });

  test("liderança (o próprio recorte e o que é publicado): total retido, nada a reconstruir", () => {
    const v = publishCoverage(c);
    const lider: Knowledge = { headcount: { turno_a: 20, turno_b: 18, equipe_c: 6 }, groups: GROUPS };
    expect(reconstructHidden(lider, v)).toBeNull();
    // Mesmo supondo que a liderança conheça todos os quadros (pior caso), o total não sai.
    expect(v.total.state).toBe("indisponivel");
  });

  test("SST designado (cadastro e estado do ciclo): nenhum recorte e nenhum total, nada a reconstruir", () => {
    const s = splitCadastroPublicacao(GROUPS, c);
    expect(s.publication).toBe("retido");
    expect(s.coverage.recortes).toEqual([]);
    expect(s.coverage.total).toEqual({ state: "indisponivel" });
    expect(reconstructHidden(RH, s.coverage)).toBeNull();
  });

  test("sem supressão, o total sai e não há oculto a reconstruir", () => {
    const v = publishCoverage(computeCoverage([{ key: "a", responses: 10, headcount: 12 }, { key: "b", responses: 8, headcount: 10 }]));
    expect(v.total.state).toBe("visible");
    expect(reconstructHidden({ headcount: { a: 12, b: 10 }, groups: ["a", "b"] }, v)).toBeNull();
  });

  test("forma do total retido é a mesma com 1 ou vários recortes suprimidos", () => {
    const one = publishCoverage(computeCoverage([{ key: "a", responses: 14, headcount: 20 }, { key: "b", responses: 9, headcount: 18 }, { key: "c", responses: 6, headcount: 6 }, { key: "d", responses: 3, headcount: 6 }]));
    const two = publishCoverage(computeCoverage(FIXTURE));
    expect(one.total).toEqual(two.total);
  });
});

describe("regra T · entre ciclos", () => {
  test("T1 publicado (total e todos os recortes) e T2 com C suprimido: T1 não completa T2", () => {
    const t1 = publishCoverage(computeCoverage([{ key: "turno_a", responses: 15, headcount: 20 }, { key: "turno_b", responses: 12, headcount: 18 }, { key: "equipe_c", responses: 5, headcount: 6 }]));
    const t2 = publishCoverage(computeCoverage(FIXTURE));
    expect(t1.total.state).toBe("visible");
    expect(t2.total.state).toBe("indisponivel");
    // Com os dois ciclos em mãos, o RH ainda não tem o total de T2 para subtrair.
    expect(reconstructHidden(RH, t2)).toBeNull();
    // E nada de T2 é derivável de T1: a variação de C não pode ser calculada.
    expect(t2.recortes.map((r) => r.key)).not.toContain("equipe_c");
  });

  test("mudança de quadro entre ciclos não reabre o total", () => {
    const t2 = publishCoverage(computeCoverage([{ key: "turno_a", responses: 14, headcount: 22 }, { key: "turno_b", responses: 9, headcount: 15 }, { key: "equipe_c", responses: 3, headcount: 7 }]));
    expect(t2.total).toEqual({ state: "indisponivel" });
    expect(reconstructHidden({ headcount: { turno_a: 22, turno_b: 15, equipe_c: 7 }, groups: GROUPS }, t2)).toBeNull();
  });

  test("T1 retido e T2 publicado: o total de T2 cobre todos e não aponta grupo de T1", () => {
    const t1 = publishCoverage(computeCoverage(FIXTURE));
    const t2 = publishCoverage(computeCoverage([{ key: "turno_a", responses: 14, headcount: 20 }, { key: "turno_b", responses: 10, headcount: 18 }, { key: "equipe_c", responses: 5, headcount: 6 }]));
    expect(t1.total.state).toBe("indisponivel");
    expect(t2.recortes.map((r) => r.key)).toEqual(GROUPS);
    expect(reconstructHidden(RH, t2)).toBeNull();
  });
});

describe("regra T · 1000 cenários aleatórios, três papéis", () => {
  test("sempre que algum recorte é oculto, nenhum papel recebe total para subtrair", () => {
    let s = 11;
    const rand = () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
    let withHidden = 0;
    for (let i = 0; i < 1000; i++) {
      const n = 2 + Math.floor(rand() * 4);
      const input = Array.from({ length: n }, (_, j) => {
        const headcount = 3 + Math.floor(rand() * 25);
        return { key: `g${j}`, headcount, responses: Math.floor(rand() * (headcount + 1)) };
      });
      const c = computeCoverage(input);
      const k: Knowledge = { headcount: Object.fromEntries(input.map((r) => [r.key, r.headcount])), groups: input.map((r) => r.key) };
      const mgmt = publishCoverage(c);
      const sst = splitCadastroPublicacao(k.groups, c).coverage;
      if (totalAtRisk(c)) {
        withHidden++;
        expect(mgmt.total.state).toBe("indisponivel");
        expect(sst.total.state).toBe("indisponivel");
      }
      expect(reconstructHidden(k, mgmt)).toBeNull();
      expect(reconstructHidden(k, sst)).toBeNull();
    }
    expect(withHidden).toBeGreaterThan(100);
  });
});

describe("agrupamento de recortes pequenos · só no ensaio sintético", () => {
  const declared = [{ key: "a", headcount: 20 }, { key: "b", headcount: 18 }, { key: "c", headcount: 6 }, { key: "d", headcount: 3 }];

  test("uso real recusado por construção até haver critério metodológico aprovado", () => {
    expect(groupSmallCuts(declared, "real")).toEqual({ status: "refused", reason: "criterio_metodologico_pendente" });
  });

  test("ensaio: agrupa pelo QUADRO declarado (antes da coleta), nunca pelas respostas", () => {
    const g = groupSmallCuts(declared, "synthetic");
    if (g.status !== "grouped") throw new Error();
    expect(g.cuts).toEqual([
      { key: "a", members: ["a"], headcount: 20 },
      { key: "agrupado", members: ["b", "c", "d"], headcount: 27 },
    ]);
  });

  test("ensaio: sem recorte pequeno, nada muda", () => {
    const g = groupSmallCuts([{ key: "a", headcount: 20 }, { key: "b", headcount: 12 }], "synthetic");
    if (g.status !== "grouped") throw new Error();
    expect(g.cuts.map((c) => c.members)).toEqual([["a"], ["b"]]);
  });
});

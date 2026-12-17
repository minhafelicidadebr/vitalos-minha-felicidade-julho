// Painel do Ciclo GRO · caminho real, modo demonstração e invariantes I1, I4, I5, I7 (P2).
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FICHA_EXEMPLO } from "@/components/nr1/gro/GroWorkspace";
import {
  adesaoKpi,
  buildPainelOverview,
  faixaDeAdesao,
  fatoresKpi,
  folhaBloqueante,
  type PainelRecordVersion,
} from "@/engine/nr1/painel-gro-engine";
import { ARVORE_GRO_Q1_V1 } from "@/domain/nr1/gro-tree/arvore-gro";
import { PAINEL_JOURNEY } from "@/domain/nr1/painel-copy";
import { ORG_A, TOKEN, depsFor, newWorld } from "./q1-access.test-support";
import { memoryGroDb } from "./gro-memory.test-support";
import { emitGroDocument, saveGroForm, signGroDocument, createGroLink, loadGroWorkspace, type GroWorkspaceDeps } from "./gro-workspace.server";
import { levelForCriteria, loadPainelGro, type PainelGroDeps } from "./painel-gro.server";
import { saveGroRiskAction } from "./painel-gro-acao.server";
import { authorizeQ1Access } from "./q1-access.server";
import { demoRecords, loadPainelGroDemo } from "./painel-gro.demo";
import { PainelGroViewSchema } from "./painel-gro.contract";

const NOW = new Date("2026-12-16T15:00:00Z");

function world() {
  const w = newWorld();
  const db = memoryGroDb({
    "u-rh": { orgId: ORG_A, role: "RH_ADMIN" },
    "u-sst": { orgId: ORG_A, role: "SST_PROFISSIONAL" },
    "u-sst2": { orgId: ORG_A, role: "SST_PROFISSIONAL" },
    "u-chro": { orgId: ORG_A, role: "CHRO" },
    "u-clevel": { orgId: ORG_A, role: "C_LEVEL" },
    "u-colab": { orgId: ORG_A, role: "COLABORADOR" },
  });
  const deps = (who: string): GroWorkspaceDeps & PainelGroDeps => ({ ...depsFor(w, who), client: db.client, now: () => NOW, newToken: () => "t".repeat(43) });
  const base = { accessToken: TOKEN, cycle: "2027-T1" };
  const painel = async (who = "rh") => {
    const r = await loadPainelGro(base, deps(who));
    if (!r.ok) throw new Error(r.error);
    return r.view;
  };
  return { base, deps, painel, db };
}

/** Ficha, inventário assinado pela organização e pelo RT, e plano — o mínimo para haver frentes. */
async function cicloComInventarioAssinado(t: ReturnType<typeof world>) {
  await saveGroForm({ ...t.base, ficha: FICHA_EXEMPLO }, t.deps("rh"));
  await emitGroDocument({ ...t.base, kind: "inventario" }, t.deps("rh"));
  const ws = await loadGroWorkspace(t.base, t.deps("rh"));
  if (!ws.ok) throw new Error(ws.error);
  const invId = ws.view.versions.find((x) => x.kind === "inventario")!.id;
  await signGroDocument({ ...t.base, versionId: invId, signerName: "Diretora Exemplo" }, t.deps("rh"));
  await signGroDocument({ ...t.base, versionId: invId, signerName: "Eng. Exemplo" }, t.deps("sst"));
  await emitGroDocument({ ...t.base, kind: "plano" }, t.deps("rh"));
}

describe("loadPainelGro · autorização (D0.1)", () => {
  test("RH e SST designado recebem; colaborador, liderança, CIPA e SST não designado não", async () => {
    const t = world();
    expect((await t.painel("rh")).audience).toBe("rh");
    expect((await t.painel("sst")).audience).toBe("sst_designado");
    for (const who of ["colab", "lider", "cipa"]) expect((await loadPainelGro(t.base, t.deps(who))).ok).toBe(false);
    const naoDesignado = await loadPainelGro(t.base, t.deps("sst2"));
    expect(naoDesignado.ok === false && naoDesignado.category).toBe("not_designated");
  });

  test("sem sessão: recusa honesta, nada montado", async () => {
    const t = world();
    const r = await loadPainelGro({ cycle: "2027-T1" }, t.deps("rh"));
    expect(r.ok === false && r.category).toBe("unauthenticated");
  });
});

describe("leitura executiva: CHRO e C-level (aprovada em 17/12/2026)", () => {
  test("CHRO e C-level leem o painel em modo leitura; colaborador segue sem acesso", async () => {
    const t = world();
    await cicloComInventarioAssinado(t);
    for (const who of ["chro", "clevel"]) {
      const v = await t.painel(who);
      expect(v.audience).toBe("executivo");
      expect(v.podeGravar).toBe(false);
      expect(v.frentes.estado).toBe("ok");
      expect(JSON.stringify(v)).not.toMatch(/Diretora Exemplo|Eng\. Exemplo/);
    }
    expect((await t.painel("rh")).podeGravar).toBe(true);
    expect((await loadPainelGro(t.base, t.deps("colab"))).ok).toBe(false);
  });

  test("a leitura executiva é só do painel: as demais telas do Q1 seguem recusando CHRO e C-level", async () => {
    const t = world();
    for (const who of ["chro", "clevel"]) {
      const a = await authorizeQ1Access({ accessToken: TOKEN, cycleKey: "2027-T1" }, t.deps(who));
      expect(a.ok === false && a.category).toBe("forbidden");
    }
  });

  test("tentativa de escrita do executivo é recusada e nada é gravado", async () => {
    const t = world();
    await cicloComInventarioAssinado(t);
    const v = await t.painel("chro");
    const dim = v.frentes.estado === "ok" ? v.frentes.itens[0]!.dimensionId : "x";
    for (const who of ["chro", "clevel"]) {
      const r = await saveGroRiskAction({ ...t.base, dimensionId: dim }, t.deps(who));
      expect(r.ok === false && r.category).toBe("forbidden");
      expect((await emitGroDocument({ ...t.base, kind: "plano" }, t.deps(who))).ok).toBe(false);
      expect((await createGroLink({ ...t.base, audience: "inspecao", validDays: 30 }, t.deps(who))).ok).toBe(false);
    }
    expect(t.db.actions).toHaveLength(0);
  });

  test("CIPA (leitura agregada desde 17/12/2026) não grava, não emite e não abre o painel", async () => {
    const t = world();
    await cicloComInventarioAssinado(t);
    const v = await t.painel("rh");
    const dim = v.frentes.estado === "ok" ? v.frentes.itens[0]!.dimensionId : "x";
    expect((await loadPainelGro(t.base, t.deps("cipa"))).ok).toBe(false);
    const r = await saveGroRiskAction({ ...t.base, dimensionId: dim }, t.deps("cipa"));
    expect(r.ok === false && r.category).toBe("forbidden");
    expect((await emitGroDocument({ ...t.base, kind: "plano" }, t.deps("cipa"))).ok).toBe(false);
    expect((await createGroLink({ ...t.base, audience: "inspecao", validDays: 30 }, t.deps("cipa"))).ok).toBe(false);
    expect(t.db.actions).toHaveLength(0);
  });
});

describe("P4 · Salvar no plano (ação ligada à versão do inventário)", () => {
  test("RH grava as medidas da frente; o painel mostra a contagem; repetir não duplica", async () => {
    const t = world();
    await cicloComInventarioAssinado(t);
    let v = await t.painel();
    if (v.frentes.estado !== "ok") throw new Error("sem frentes");
    const f = v.frentes.itens[0]!;
    expect(f.acoes).toBe(0);
    const r1 = await saveGroRiskAction({ ...t.base, dimensionId: f.dimensionId }, t.deps("rh"));
    expect(r1.ok).toBe(true);
    if (!r1.ok) return;
    expect(r1.created).toBeGreaterThan(0);
    // Gravado na versão do inventário assinada pelo RT, com driver e nível da classificação.
    const inv = t.db.versions.find((x) => x.kind === "inventario")!;
    for (const a of t.db.actions) expect(a).toMatchObject({ versionId: inv.id, dimensionId: f.dimensionId, driverId: f.driverId, riskLevel: f.riskLevel });
    // Começa pela fonte (I8).
    expect(["eliminacao", "organizacao"]).toContain(String(t.db.actions[0]!.tier));
    v = await t.painel("clevel");
    expect(v.frentes.estado === "ok" && v.frentes.itens.find((x) => x.dimensionId === f.dimensionId)?.acoes).toBe(r1.created);
    const r2 = await saveGroRiskAction({ ...t.base, dimensionId: f.dimensionId }, t.deps("sst"));
    expect(r2.ok && r2.created).toBe(0);
  });

  test("SST não designado, colaborador e dimensão fora das frentes são recusados", async () => {
    const t = world();
    await cicloComInventarioAssinado(t);
    const v = await t.painel();
    const dim = v.frentes.estado === "ok" ? v.frentes.itens[0]!.dimensionId : "x";
    const naoDesignado = await saveGroRiskAction({ ...t.base, dimensionId: dim }, t.deps("sst2"));
    expect(naoDesignado.ok === false && naoDesignado.category).toBe("not_designated");
    const colab = await saveGroRiskAction({ ...t.base, dimensionId: dim }, t.deps("colab"));
    expect(colab.ok).toBe(false);
    const fora = await saveGroRiskAction({ ...t.base, dimensionId: "burnout" }, t.deps("rh"));
    expect(fora.ok === false && fora.category).toBe("invalid");
    expect(t.db.actions).toHaveLength(0);
  });

  test("sem inventário assinado pelo RT não há o que gravar", async () => {
    const t = world();
    await saveGroForm({ ...t.base, ficha: FICHA_EXEMPLO }, t.deps("rh"));
    await emitGroDocument({ ...t.base, kind: "inventario" }, t.deps("rh"));
    const r = await saveGroRiskAction({ ...t.base, dimensionId: "demands_quant" }, t.deps("rh"));
    expect(r.ok === false && r.category).toBe("invalid");
  });
});

describe("loadPainelGro · caminho real (I5: todo número vem dos registros)", () => {
  test("organização sem registros: zeros e estados, prioridade = ficha de abertura, sem aviso de exemplo", async () => {
    const v = await (world()).painel();
    expect(v.modo).toBe("real");
    expect(v.kpis.ciclo).toEqual({ kind: "ciclo", cycleKey: "2027-T1", coleta: "bloqueada" });
    expect(v.kpis.adesao).toEqual({ kind: "estado", estado: "sem_coleta" });
    expect(v.kpis.fatores).toEqual({ kind: "estado", estado: "nao_emitido" });
    expect(v.kpis.medidas).toEqual({ kind: "estado", estado: "nao_emitido" });
    expect(v.kpis.documentos).toEqual({ kind: "contagem", value: 0, of: 0 });
    expect(v.priority).toEqual({ kind: "registro", stepId: "preparar" });
    expect(v.notice).toBeNull();
    expect(v.orgName).toBeNull();
    expect(PainelGroViewSchema.safeParse(v).success).toBe(true);
  });

  test("os números acompanham os registros: emitir e assinar muda KPI, jornada e prioridade", async () => {
    const t = world();
    await saveGroForm({ ...t.base, ficha: FICHA_EXEMPLO }, t.deps("rh"));
    await emitGroDocument({ ...t.base, kind: "inventario" }, t.deps("rh"));
    let v = await t.painel();
    expect(v.orgName).toBe(FICHA_EXEMPLO.organizacao);
    expect(v.kpis.documentos).toEqual({ kind: "contagem", value: 0, of: 1 });
    // I7: inventário emitido sem assinatura do RT não conta fator.
    expect(v.kpis.fatores).toEqual({ kind: "estado", estado: "aguardando_rt" });
    expect(v.priority).toEqual({ kind: "registro", stepId: "planejar" });
    expect(v.notice).toMatch(/base sintética/);

    const ws = await loadGroWorkspace(t.base, t.deps("rh"));
    if (!ws.ok) throw new Error(ws.error);
    const invId = ws.view.versions.find((x) => x.kind === "inventario")!.id;
    await signGroDocument({ ...t.base, versionId: invId, signerName: "Diretora Exemplo" }, t.deps("rh"));
    await signGroDocument({ ...t.base, versionId: invId, signerName: "Eng. Exemplo" }, t.deps("sst"));
    await emitGroDocument({ ...t.base, kind: "plano" }, t.deps("rh"));
    v = await t.painel();
    expect(v.kpis.documentos).toEqual({ kind: "contagem", value: 1, of: 2 });
    expect(v.kpis.fatores.kind).toBe("contagem");
    expect(v.kpis.medidas.kind).toBe("contagem");
    if (v.kpis.medidas.kind === "contagem") expect(v.kpis.medidas.of).toBeGreaterThan(0);
    expect(v.journey.find((s) => s.id === "documentar")?.registro).toBe("feito");
    expect(v.priority).toEqual({ kind: "registro", stepId: "acompanhar" });

    await createGroLink({ ...t.base, audience: "trabalhadores", validDays: 30 }, t.deps("rh"));
    v = await t.painel();
    expect(v.journey.find((s) => s.id === "acompanhar")?.registro).toBe("feito");
    // Sem registro pendente, a prioridade vira a folha bloqueante do mapa G9.
    expect(v.priority.kind).toBe("folha");
  });

  test("origem estática: o caminho real não importa base sintética, mock, fixture nem a demo", () => {
    const src = readFileSync(join(import.meta.dir, "painel-gro.server.ts"), "utf8");
    for (const banned of ["fixtures", "painel-gro.demo", "gro-workspace.server", "synthetic", "pgr-nr1-mock"]) expect(src.includes(banned)).toBe(false);
    // Único import de @/mocks permitido: a matriz canônica versionada de drivers (registro, não dado).
    expect([...src.matchAll(/from "@\/mocks\/([^"]+)"/g)].map((m) => m[1])).toEqual(["nr1-crosswalk-mock"]);
    const engine = readFileSync(join(import.meta.dir, "..", "..", "engine", "nr1", "painel-gro-engine.ts"), "utf8");
    expect(engine).not.toMatch(/from "@\/domain|from "@\/mocks/);
  });
});

describe("invariantes de privacidade (I1, I4)", () => {
  test("I1: total indisponível vira protegido, sem nenhum campo de valor", () => {
    const k = adesaoKpi("aberta", { state: "indisponivel" });
    expect(k).toEqual({ kind: "protegido" });
    expect(Object.keys(k)).toEqual(["kind"]);
    // O contrato recusa 'protegido' com valor pendurado.
    const v = loadPainelGroDemo();
    if (!v.ok) throw new Error(v.error);
    const forged = { ...v.view, kpis: { ...v.view.kpis, adesao: { kind: "protegido", value: 3 } } };
    expect(PainelGroViewSchema.safeParse(forged).success).toBe(false);
  });

  test("I4: adesão em faixa de 20 pontos com a coleta aberta; percentual só após encerrar; bloqueada = sem número", () => {
    expect(faixaDeAdesao(0)).toEqual({ min: 0, max: 20 });
    expect(faixaDeAdesao(72.4)).toEqual({ min: 60, max: 80 });
    expect(faixaDeAdesao(100)).toEqual({ min: 80, max: 100 });
    expect(adesaoKpi("aberta", { state: "visible", ratePct: 72.4 })).toEqual({ kind: "faixa", min: 60, max: 80 });
    expect(adesaoKpi("encerrada", { state: "visible", ratePct: 72.4 })).toEqual({ kind: "percentual", value: 72 });
    expect(adesaoKpi("bloqueada", { state: "visible", ratePct: 72.4 })).toEqual({ kind: "estado", estado: "sem_coleta" });
  });

  test("I4: fatores contam DIMENSÕES distintas — a mesma dimensão em dois grupos conta uma vez; recorte protegido não entra", () => {
    const linha = (groupId: string, dimensionId: string, score: number, protegido = false) => ({
      groupId,
      dimensionId,
      celulas: { nivel: protegido ? { estado: "protegido" } : { estado: "preenchido", valor: "x" } },
      origemClassificacao: protegido ? null : { driverId: "d", riskScore: score },
    });
    const inv: PainelRecordVersion = {
      kind: "inventario",
      version: 1,
      status: "assinado",
      signatures: [{ role: "organizacao" }, { role: "rt" }],
      content: {
        inventario: {
          criteriaId: "q1-criteria.v1",
          linhas: [linha("turno_a", "ritmo", 16), linha("turno_b", "ritmo", 16), linha("turno_a", "papeis", 12), linha("equipe_c", "influencia", 16, true), linha("turno_a", "apoio", 1)],
        },
      },
    };
    const k = fatoresKpi([inv], levelForCriteria);
    expect(k.kind).toBe("contagem");
    if (k.kind === "contagem") expect(k.value).toBeLessThanOrEqual(2);
    // Critério desconhecido: não arrisca classificar.
    const outro = { ...inv, content: { inventario: { ...(inv.content as { inventario: object }).inventario, criteriaId: "q1-criteria.v9" } } };
    expect(fatoresKpi([outro], levelForCriteria)).toEqual({ kind: "estado", estado: "criterio_desconhecido" });
  });
});

describe("jornada, prioridade e modo demonstração", () => {
  test("regra da folha bloqueante: lacuna antes de parcial, ramo menor, id menor", () => {
    expect(folhaBloqueante(ARVORE_GRO_Q1_V1.folhas)?.id).toBe("1.3");
    expect(folhaBloqueante([{ id: "4.2", ramo: 4, situacao: "parcial", fatias: [] }, { id: "6.10", ramo: 6, situacao: "lacuna", fatias: [] }, { id: "6.9", ramo: 6, situacao: "lacuna", fatias: [] }])?.id).toBe("6.9");
    expect(folhaBloqueante([{ id: "1.1", ramo: 1, situacao: "ja_fazemos", fatias: [] }])).toBeNull();
  });

  test("etapas que dependem de módulo inexistente (AEP) ou da coleta bloqueada nunca viram prioridade", () => {
    const o = buildPainelOverview({
      cycleKey: "2027-T1",
      referenceDate: "2026-12-16",
      coleta: "bloqueada",
      adesaoTotal: null,
      records: { forms: [{ organizacao: "X" }], versions: [], links: [] },
      levelOf: levelForCriteria,
      leaves: ARVORE_GRO_Q1_V1.folhas,
      journey: PAINEL_JOURNEY,
    });
    expect(o.journey.find((s) => s.id === "trabalho_real")?.registro).toBe("a_fazer");
    expect(o.journey.find((s) => s.id === "comunicar")?.registro).toBe("a_fazer");
    expect(o.priority).toEqual({ kind: "registro", stepId: "avaliar" });
    // Cobertura vem do mapa G9 (pior situação da etapa).
    expect(o.journey.find((s) => s.id === "trabalho_real")?.cobertura).toBe("parcial");
  });

  test("demo: mesmo contrato, modo demonstracao, montada pelos motores; dados fictícios rotulados", () => {
    const r = loadPainelGroDemo();
    if (!r.ok) throw new Error(r.error);
    expect(r.view.modo).toBe("demonstracao");
    expect(r.view.orgName).toMatch(/fictícia/);
    expect(r.view.kpis.adesao.kind === "faixa" || r.view.kpis.adesao.kind === "protegido").toBe(true);
    expect(r.view.kpis.fatores.kind).toBe("contagem");
    expect(r.view.priority).toEqual({ kind: "registro", stepId: "acompanhar" });
    // Registros de demo saem dos mesmos motores que gravam documentos reais.
    const inv = demoRecords(r.view.referenceDate).versions[0]!;
    expect((inv.content as { inventario: { formato: string } }).inventario.formato).toBe("guia-mte-fig39");
  });
});

describe("W6 · ciclo fechado: Aplicar no plano pelo driver e marca de eficácia", () => {
  const cap = (cohortId: string, closedOn: string, loads: Record<string, number>) => ({
    cohortId,
    closedOn,
    dimensions: Object.entries(loads).map(([dimensionId, loadScore]) => ({ dimensionId, loadScore, visible: true })),
  });

  test("Aplicar pelo driver grava as medidas da frente dele, com o driver; driver fora das frentes é recusado sem gravar", async () => {
    const t = world();
    await cicloComInventarioAssinado(t);
    const v = await t.painel();
    if (v.frentes.estado !== "ok") throw new Error("sem frentes");
    const f = v.frentes.itens[0]!;
    const fora = await saveGroRiskAction({ ...t.base, driverId: "driver_que_nao_existe" }, t.deps("rh"));
    expect(fora.ok === false && fora.category).toBe("invalid");
    expect(t.db.actions).toHaveLength(0);
    const r = await saveGroRiskAction({ ...t.base, driverId: f.driverId }, t.deps("rh"));
    expect(r.ok).toBe(true);
    expect(t.db.actions.length).toBeGreaterThan(0);
    expect(t.db.actions.every((a) => a.driverId === f.driverId && a.dimensionId === f.dimensionId)).toBe(true);
    // Executivo e CIPA continuam sem gravar pelo driver.
    for (const who of ["chro", "cipa"]) expect((await saveGroRiskAction({ ...t.base, driverId: f.driverId }, t.deps(who))).ok).toBe(false);
  });

  test("a reavaliação do ciclo seguinte marca a frente e o driver prioritário; sem ciclo posterior, inconclusiva", async () => {
    const t = world();
    await cicloComInventarioAssinado(t);
    const v0 = await t.painel();
    if (v0.frentes.estado !== "ok") throw new Error("sem frentes");
    const f = v0.frentes.itens[0]!;
    await saveGroRiskAction({ ...t.base, dimensionId: f.dimensionId }, t.deps("rh"));
    const hoje = NOW.toISOString().slice(0, 10);
    const ler = async (history: ReturnType<typeof cap>[]) => {
      const r = await loadPainelGro(t.base, { ...t.deps("rh"), loadHistory: async () => history });
      if (!r.ok) throw new Error(r.error);
      return r.view;
    };
    const marcaDa = (v: Awaited<ReturnType<typeof ler>>) => (v.frentes.estado === "ok" ? v.frentes.itens.find((x) => x.dimensionId === f.dimensionId)?.eficacia : undefined);

    const antes = cap("c1", "2026-09-30", { [f.dimensionId]: 74 });
    expect(marcaDa(await ler([antes]))).toEqual({ marca: "inconclusiva", delta: null, motivo: "sem_ciclo_posterior" });

    const eficaz = await ler([antes, cap("c2", "2027-03-31", { [f.dimensionId]: 61 })]);
    expect(marcaDa(eficaz)).toEqual({ marca: "eficaz", delta: -13, motivo: null });
    if (eficaz.driver.estado === "ok" && eficaz.driver.driverId === f.driverId) {
      expect(eficaz.driver.eficacia).toEqual([{ dimensionId: f.dimensionId, marca: "eficaz", delta: -13, motivo: null }]);
    }
    expect(marcaDa(await ler([antes, cap("c2", "2027-03-31", { [f.dimensionId]: 73 })]))?.marca).toBe("sem_efeito");
    expect(hoje > "2026-09-30" && hoje < "2027-03-31").toBe(true);
  });

  test("falha ao ler a série publicada: o painel sai sem marca, nunca com marca inventada", async () => {
    const t = world();
    await cicloComInventarioAssinado(t);
    const v0 = await t.painel();
    if (v0.frentes.estado !== "ok") throw new Error("sem frentes");
    await saveGroRiskAction({ ...t.base, dimensionId: v0.frentes.itens[0]!.dimensionId }, t.deps("rh"));
    const r = await loadPainelGro(t.base, { ...t.deps("rh"), loadHistory: async () => { throw new Error("db"); } });
    if (!r.ok) throw new Error(r.error);
    expect(r.view.frentes.estado === "ok" && r.view.frentes.itens.every((x) => x.eficacia === undefined)).toBe(true);
  });

  test("demonstração mostra as três marcas, sempre em modo demonstração", () => {
    const d = loadPainelGroDemo();
    if (!d.ok || d.view.frentes.estado !== "ok") throw new Error("demo sem frentes");
    expect(d.view.modo).toBe("demonstracao");
    expect(d.view.frentes.itens.map((x) => x.eficacia?.marca)).toEqual(["eficaz", "sem_efeito", "inconclusiva"]);
  });
});

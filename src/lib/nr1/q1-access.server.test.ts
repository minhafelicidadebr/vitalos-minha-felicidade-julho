// Contrato de acesso do Q1 (Onda 2): organização, ciclo e designação, com uma prova por recusa.
import { describe, expect, test } from "bun:test";
import {
  ONDA1_SECTIONS,
  Q1_FORBIDDEN_KEYS,
  Q1_PAYLOAD_KEYS,
  collectKeys,
  payloadViolations,
  type Q1Audience,
} from "@/domain/nr1/q1-onda1-audience";
import { onda1RoleViewSchema } from "@/lib/api/onda1-role-view.functions";
import { hazardOperateSchema } from "@/lib/api/hazard-register.functions";
import { authorizeQ1Access } from "./q1-access.server";
import { loadOnda1RoleView } from "./onda1-role-view.server";
import { ORG_A, ORG_B, TOKEN, depsFor, newWorld } from "./q1-access.test-support";

const C = "2027-T1";
const access = (w = newWorld(), who: string, cycleKey = C) => authorizeQ1Access({ accessToken: TOKEN, cycleKey }, depsFor(w, who));
const view = async (who: string, w = newWorld(), cycle = C) => loadOnda1RoleView({ accessToken: TOKEN, cycle }, depsFor(w, who));

describe("Q1 · acesso por organização, ciclo e designação", () => {
  test("papéis resolvidos pelo servidor", async () => {
    expect(await access(undefined, "colab")).toMatchObject({ ok: true, audience: "trabalhador", orgId: ORG_A });
    expect(await access(undefined, "lider")).toMatchObject({ ok: true, audience: "lideranca" });
    expect(await access(undefined, "rh")).toMatchObject({ ok: true, audience: "rh" });
    expect(await access(undefined, "sst")).toMatchObject({ ok: true, audience: "sst_designado", cycleKey: C });
  });

  test("recusa · SST sem designação na organização (outro SST da mesma empresa)", async () => {
    expect(await access(undefined, "sst2")).toMatchObject({ ok: false, category: "not_designated" });
  });

  test("recusa · SST designado, mas em OUTRO ciclo", async () => {
    expect(await access(undefined, "sst", "2027-T2")).toMatchObject({ ok: false, category: "not_designated" });
    expect(await view("sst", undefined, "2027-T2")).toMatchObject({ ok: false, category: "not_designated" });
  });

  test("recusa · designação revogada", async () => {
    const w = newWorld();
    w.designations.set(`${ORG_A}|${C}`, null);
    expect(await access(w, "sst")).toMatchObject({ ok: false, category: "not_designated" });
  });

  test("recusa · OUTRA empresa: SST designado na Beta não é designado na Alfa e só lê a Beta", async () => {
    const w = newWorld();
    // Designação da Alfa aponta para o SST da Beta: ainda assim ele entra só como membro da Beta.
    w.designations.set(`${ORG_A}|${C}`, "u-sst-b");
    w.designations.set(`${ORG_B}|${C}`, null);
    expect(await access(w, "sstBeta")).toMatchObject({ ok: false, category: "not_designated" });
    const rhBeta = await access(w, "rhBeta");
    expect(rhBeta).toMatchObject({ ok: true, orgId: ORG_B });
  });

  test("recusa · módulo Q1 desabilitado para a organização", async () => {
    const w = newWorld();
    w.q1Enabled.delete(ORG_A);
    for (const who of ["colab", "lider", "rh", "sst"]) expect(await access(w, who)).toMatchObject({ ok: false, category: "module_disabled" });
  });

  test("recusa · CIPA e perfis sem visão: nenhuma permissão nova", async () => {
    expect(await access(undefined, "cipa")).toMatchObject({ ok: false, category: "forbidden" });
  });

  test("recusa · ciclo malformado e falhas de backend nunca viram acesso", async () => {
    expect(await access(undefined, "sst", "2027-T5")).toMatchObject({ ok: false, category: "forbidden" });
    const d = depsFor(newWorld(), "sst");
    expect(await authorizeQ1Access({ accessToken: TOKEN, cycleKey: C }, { ...d, designatedReviewer: async () => Promise.reject(new Error("x")) })).toMatchObject({ ok: false, category: "backend" });
    expect(await authorizeQ1Access({ accessToken: TOKEN, cycleKey: C }, { ...d, q1Enabled: async () => Promise.reject(new Error("x")) })).toMatchObject({ ok: false, category: "backend" });
  });

  test("recusa · papel, organização, designação ou seção enviados pelo navegador", () => {
    for (const extra of [{ role: "SST_PROFISSIONAL" }, { audience: "sst_designado" }, { orgId: ORG_B }, { designated: true }, { reviewerId: "u-sst" }, { sections: ["triagem"] }, { disclosurePartition: "turno" }, { partition: "turno" }, { filtro: "turno" }])
      expect(onda1RoleViewSchema.safeParse({ accessToken: TOKEN, cycle: C, ...extra }).success).toBe(false);
    const cmd = { kind: "start_review", hazardId: "6f0f0b1e-1111-4a3a-9b9b-222222222222" };
    for (const extra of [{ role: "sst_designado" }, { orgId: ORG_B }, { actorId: "u-sst" }])
      expect(hazardOperateSchema.safeParse({ accessToken: TOKEN, cycle: C, command: cmd, ...extra }).success).toBe(false);
    expect(hazardOperateSchema.safeParse({ accessToken: TOKEN, cycle: C, command: { ...cmd, actor: "sst_designado" } }).success).toBe(false);
  });

  test("recusa explícita · respostas brutas: nenhum pedido as aceita e nenhuma resposta as carrega", async () => {
    for (const extra of [{ rawResponses: true }, { answers: true }, { include: "responses" }])
      expect(onda1RoleViewSchema.safeParse({ accessToken: TOKEN, ...extra }).success).toBe(false);
    for (const who of ["colab", "lider", "rh", "sst"]) {
      const out = await view(who);
      if (!out.ok) throw new Error(out.error);
      const keys = collectKeys(out.view);
      for (const k of Q1_FORBIDDEN_KEYS) expect(keys.has(k)).toBe(false);
    }
    // A barreira de saída recusa a resposta inteira se uma chave proibida aparecer.
    expect(payloadViolations("sst_designado", { audience: "sst_designado", answers: [] })).toEqual(["answers"]);
    expect(payloadViolations("rh", { audience: "rh", hazardsSst: [] })).toEqual(["hazardsSst"]);
  });
});

describe("Q1 · lista exata do que cada papel recebe", () => {
  const roles: Array<[string, Q1Audience]> = [["colab", "trabalhador"], ["lider", "lideranca"], ["rh", "rh"], ["sst", "sst_designado"]];
  for (const [who, audience] of roles)
    test(`${audience}: seções e chaves dentro do contrato`, async () => {
      const out = await view(who);
      if (!out.ok) throw new Error(out.error);
      expect(out.view.sections).toEqual([...ONDA1_SECTIONS[audience]]);
      expect(payloadViolations(audience, out.view)).toEqual([]);
      const allowed = new Set(Q1_PAYLOAD_KEYS[audience]);
      expect([...collectKeys(out.view)].every((k) => allowed.has(k))).toBe(true);
    });

  test("RH: nunca triagem, inventário, devolutiva de grupo, perigos com autor ou evidência", async () => {
    const out = await view("rh");
    if (!out.ok) throw new Error(out.error);
    const v = out.view;
    expect(Object.keys(v).sort()).toEqual(["audience", "coverage", "cycleKey", "groupLabel", "hazardsManagement", "hrCycle", "sections"]);
    for (const k of ["sentinel", "inventory", "feedback", "hazardsSst", "declaredGroups"]) expect(k in v).toBe(false);
  });

  test("RH: adesão aparece só onde o recorte é publicável; protegido sai sem número (direto e por diferença)", async () => {
    const out = await view("rh");
    if (!out.ok) throw new Error(out.error);
    const cells = Object.fromEntries(out.view.coverage!.recortes.map((r) => [r.key, r.cell]));
    expect(cells.turno_a).toMatchObject({ state: "visible", ratePct: 70 });
    expect(Object.keys(cells)).toEqual(["turno_a"]);
    expect(JSON.stringify(out.view)).not.toMatch(/turno_b|equipe_c|below_k|secondary/);
  });

  test("SST designado: recorte protegido direto e por diferença continua protegido também para ele", async () => {
    const out = await view("sst");
    if (!out.ok) throw new Error(out.error);
    const cells = Object.fromEntries(out.view.coverage!.recortes.map((r) => [r.key, r.cell]));
    // Tudo-ou-nada (S2): com supressão na partição, nenhum grupo tem leitura própria para o SST.
    expect(Object.keys(cells)).toEqual([]);
    expect(out.view.groupPublication).toBe("retido");
    const r = out.view.sentinel!.result!;
    if (r.status !== "computed") throw new Error();
    expect(r.partitions[0]!.recortes).toEqual([]);
    expect(JSON.stringify(out.view.coverage)).not.toMatch(/below_k|secondary|equipe_c/);
    expect(out.view.sentinel!.publication).toBeDefined();
  });
});

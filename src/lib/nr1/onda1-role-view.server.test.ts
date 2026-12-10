import { describe, expect, test } from "bun:test";
import { onda1RoleViewSchema } from "@/lib/api/onda1-role-view.functions";
import { loadOnda1RoleView, type Onda1RoleViewDeps } from "./onda1-role-view.server";
import { TOKEN, depsFor, newWorld } from "./q1-access.test-support";

const WHO: Record<string, string> = { COLABORADOR: "colab", LIDER_EQUIPE: "lider", RH_ADMIN: "rh", SST_PROFISSIONAL: "sst" };
const member = (role: string): Onda1RoleViewDeps => depsFor(newWorld(), WHO[role] ?? "cipa");

async function viewOf(role: string, scenario?: "base" | "diferenca") {
  const out = await loadOnda1RoleView({ accessToken: TOKEN, scenario }, member(role));
  if (!out.ok) throw new Error(out.error);
  return out.view;
}

/** Nenhuma contagem de respostas, quadro ou resposta individual atravessa a fronteira. */
function expectNoCounts(payload: unknown) {
  const json = JSON.stringify(payload);
  for (const key of ['"responses"', '"headcount"', '"answers"', '"respondents"', '"load"'])
    if (key !== '"load"') expect(json).not.toContain(key);
}

describe("Onda 1 · visão por papel montada no servidor", () => {
  test("sem backend autenticado: nada é montado e a sessão nem é consultada", async () => {
    let asked = false;
    const out = await loadOnda1RoleView(
      { accessToken: TOKEN },
      { identityState: () => "local", resolveMember: async () => ((asked = true), { ok: false, reason: "invalid_session" }) },
    );
    expect(out).toMatchObject({ ok: false, category: "unavailable" });
    expect(asked).toBe(false);
  });

  test("sem token e com sessão inválida: pede entrada", async () => {
    expect(await loadOnda1RoleView({}, member("SST_PROFISSIONAL"))).toMatchObject({ ok: false, category: "unauthenticated" });
    const invalid = await loadOnda1RoleView(
      { accessToken: TOKEN },
      { identityState: () => "cloud", resolveMember: async () => ({ ok: false, reason: "invalid_session" }) },
    );
    expect(invalid).toMatchObject({ ok: false, category: "unauthenticated" });
  });

  test("perfil sem visão definida (CIPA) não abre o rascunho: nenhuma permissão nova", async () => {
    const out = await loadOnda1RoleView({ accessToken: TOKEN }, member("CIPA_MEMBRO"));
    expect(out).toMatchObject({ ok: false, category: "forbidden" });
  });

  test("falha ao validar a sessão vira erro, nunca visão vazia", async () => {
    const out = await loadOnda1RoleView(
      { accessToken: TOKEN },
      { identityState: () => "cloud", resolveMember: async () => Promise.reject(new Error("x")) },
    );
    expect(out).toMatchObject({ ok: false, category: "backend" });
  });

  test("trabalhador: só a devolutiva; nada de adesão, inventário, triagem ou rótulos de grupo", async () => {
    const v = await viewOf("COLABORADOR", "diferenca");
    expect(v.audience).toBe("trabalhador");
    expect(v.sections).toEqual(["devolutiva"]);
    expect(Object.keys(v).sort()).toEqual(["audience", "cycleKey", "feedback", "sections"]);
    expectNoCounts(v);
  });

  test("liderança: com supressão, nenhuma leitura por grupo (tudo-ou-nada, regra N), cadastro completo, sem contagens", async () => {
    const v = await viewOf("LIDER_EQUIPE", "diferenca");
    expect(v.audience).toBe("lideranca");
    expect(v.inventory).toBeUndefined();
    expect(v.sentinel).toBeUndefined();
    expect(v.coverage!.recortes).toEqual([]);
    expect(Object.keys(v.groupLabel!)).toEqual(["turno_a", "turno_b", "equipe_c"]);
    // Regra T: com recorte suprimido, o total é retido (evita estimar a soma dos ocultos).
    expect(v.coverage!.total).toEqual({ state: "indisponivel" });
    expectNoCounts(v);
    expect(JSON.stringify(v)).not.toMatch(/"(9|3|14|18|6|20)"?,?\s*"?(responses|headcount)/);
  });

  test("SST · base: leitura por grupo retida (tudo-ou-nada) e total da triagem retido (regra TT)", async () => {
    const v = await viewOf("SST_PROFISSIONAL");
    expect(v.sections).toEqual(["devolutiva", "adesao", "inventario", "fatores", "perigos_sst", "triagem", "criterios"]);
    expect(v.inventory!.draft.factors.length).toBe(13 * 3);
    const r = v.sentinel!.result!;
    if (r.state !== "computed") throw new Error("esperava computado");
    expect(r.configId).toBe("q1-sentinel.v1-sintetico");
    expect(v.groupPublication).toBe("retido");
    expect(r.partitions[0]!.recortes).toEqual([]);
    expect(r.total).toEqual({ state: "indisponivel" });
    expect(v.inventory!.groups).toEqual([{ groupId: "turno_a" }, { groupId: "turno_b" }, { groupId: "equipe_c" }]);
    expect(new Set(v.inventory!.draft.lines.map((l) => l.signal.state))).toEqual(new Set(["indisponivel"]));
    expectNoCounts(v.sentinel);
  });

  test("SST · diferença: só C tem 'sim'; nenhum grupo listado e o total é retido", async () => {
    const r = (await viewOf("SST_PROFISSIONAL", "diferenca")).sentinel!.result!;
    if (r.state !== "computed") throw new Error("esperava computado");
    expect(r.partitions[0]!.recortes).toEqual([]);
    expect(r.total).toEqual({ state: "indisponivel" });
  });

  test("C protegido sai idêntico com e sem relato: a visão não distingue os dois mundos", async () => {
    const base = (await viewOf("SST_PROFISSIONAL", "base")).sentinel!.result!;
    const diff = (await viewOf("SST_PROFISSIONAL", "diferenca")).sentinel!.result!;
    if (base.state !== "computed" || diff.state !== "computed") throw new Error("esperava computado");
    // Regra N: as duas publicações são idênticas byte a byte (C com e sem relato, total retido).
    expect(JSON.stringify(base)).toBe(JSON.stringify(diff));
  });

  test("o cliente não escolhe papel, organização nem seção", () => {
    for (const extra of [{ role: "SST_PROFISSIONAL" }, { orgId: "o2" }, { sections: ["triagem"] }, { audience: "sst_designado" }, { designated: true }, { cycle: "2027-T5" }])
      expect(onda1RoleViewSchema.safeParse({ accessToken: TOKEN, ...extra }).success).toBe(false);
    expect(onda1RoleViewSchema.safeParse({ accessToken: TOKEN, scenario: "diferenca" }).success).toBe(true);
  });
});

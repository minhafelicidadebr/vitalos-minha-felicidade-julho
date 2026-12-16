// Ensaio em Postgres descartável: a camada servidor real (gro-records.server.ts) chamando as RPCs
// reais de 20261216120000 pelo psql do container, como service_role. Nunca contra banco
// compartilhado. Só roda com GRO_ENSAIO_CONTAINER definido (sh scripts/q1-gro/ensaio-pg/run.sh);
// no `bun run gate` fica pulado.
import { describe, expect, test } from "bun:test";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";
import { PGR_MEASURES } from "@/mocks/pgr-nr1-mock";
import { MTE_FACTORS_DRAFT } from "@/domain/nr1/mte-factors.draft";
import { ONDA1_DIMENSIONS, ONDA1_EVIDENCE, ONDA1_GROUPS, ONDA1_REVIEWS } from "@/domain/nr1/q1-nr1-onda1.fixtures";
import { buildInventoryDraft } from "@/engine/nr1/inventory-draft-engine";
import { buildInventarioFig39 } from "@/engine/nr1/inventory-fig39-engine";
import { buildPgrPlan } from "@/engine/nr1/pgr-engine";
import {
  createReadLink,
  emitDocumentVersion,
  readGroDocumentsByToken,
  readGroRecords,
  revokeReadLink,
  saveOpeningForm,
  signDocumentVersion,
  type GroAccess,
  type GroRpcClient,
} from "@/lib/nr1/gro-records.server";

const CONTAINER = process.env.GRO_ENSAIO_CONTAINER;
const DB = process.env.GRO_ENSAIO_DB ?? "postgres";

async function psql(sql: string): Promise<{ out: string; err: string; code: number }> {
  const p = Bun.spawn(["docker", "exec", "-i", CONTAINER!, "psql", "-U", "postgres", "-d", DB, "-v", "ON_ERROR_STOP=1", "-q", "-X", "-tA"], {
    stdin: "pipe",
    stdout: "pipe",
    stderr: "pipe",
  });
  p.stdin.write(sql);
  p.stdin.end();
  const [out, err, code] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text(), p.exited]);
  return { out: out.trim(), err, code };
}
const lit = (v: unknown) => (v === null || v === undefined ? "NULL" : "'" + (typeof v === "string" ? v : JSON.stringify(v)).replace(/'/g, "''") + "'");
const pg: GroRpcClient = {
  async rpc(fn, args) {
    const call = Object.entries(args).map(([k, v]) => `${k} => ${lit(v)}`).join(", ");
    const r = await psql(`SET ROLE service_role; SELECT public.${fn}(${call});`);
    if (r.code !== 0) return { data: null, error: { message: r.err } };
    return { data: r.out === "" ? null : JSON.parse(r.out), error: null };
  },
};

const A = "a1000000-0000-4000-8000-00000000000a";
const B = "b1000000-0000-4000-8000-00000000000b";
const rh: GroAccess = { orgId: A, userId: "20000000-0000-4000-8000-000000000001", audience: "rh" };
const sst: GroAccess = { orgId: A, userId: "20000000-0000-4000-8000-000000000002", audience: "sst_designado" };
const rhB: GroAccess = { orgId: B, userId: "20000000-0000-4000-8000-000000000004", audience: "rh" };
// Papel forjado no servidor: o banco recusa de novo (colaborador fingindo RH).
const forjado: GroAccess = { orgId: A, userId: "20000000-0000-4000-8000-000000000003", audience: "rh" };

const FICHA = {
  organizacao: "Alfa",
  estabelecimento: "Centro",
  decisaoDirecao: { texto: "Avaliar os riscos psicossociais", aprovadoPor: "Diretoria", data: "2026-12-01" },
  escopo: "Unidade inteira",
  estrategiaConducao: "questionario",
  justificativaPorPorte: { porte: "médio", numeroTrabalhadores: 120, texto: "Grupos grandes" },
  responsaveis: [{ nome: "Pessoa A", papel: "Psicóloga", qualificacao: "CRP ativo", funcao: "aplicacao" }],
  instrumento: { nome: "NCOPSII", versao: "curta", status: "validado_com_respaldo", fonteValidacao: "validação BR" },
  data: "2026-12-02",
};

const draft = buildInventoryDraft({
  groups: ONDA1_GROUPS,
  dimensionIds: ONDA1_DIMENSIONS,
  registry: NR1_CROSSWALK,
  evidence: ONDA1_EVIDENCE,
  reviews: ONDA1_REVIEWS,
  factors: MTE_FACTORS_DRAFT,
});
const planos = ["turno_a", "turno_b"].map((g) => ({
  groupId: g,
  plan: buildPgrPlan({ registry: NR1_CROSSWALK, exposures: ONDA1_GROUPS.find((x) => x.groupId === g)!.dimensions, measures: PGR_MEASURES, generatedAt: "2026-12-16", topRisks: 50 }),
}));
const fig39 = {
  identificacao: { organizacao: "Alfa", estabelecimento: "Centro" },
  versao: "inventario.v1",
  dataEmissao: "2026-12-16",
  draft,
  planos,
  grupos: [
    { groupId: "turno_a", expostos: 32 },
    { groupId: "turno_b", expostos: 18 },
    { groupId: "equipe_c", expostos: 3 },
  ],
  rotulos: { grupos: { turno_a: "Turno A", turno_b: "Turno B", equipe_c: "Equipe C" } },
};

describe.skipIf(!CONTAINER)("Onda 1B · camada servidor contra as RPCs reais (Postgres descartável)", () => {
  let inventarioId = "";
  let token = "";
  let linkId = "";

  test("RH grava a ficha (v1) e a lê de volta; SST lê; outra org não lê", async () => {
    const r = await saveOpeningForm(rh, FICHA, pg);
    expect(r).toMatchObject({ ok: true, version: 1 });
    const lido = await readGroRecords(rh, pg);
    expect(lido.ok && (lido.records.forms as unknown[]).length).toBe(1);
    expect((await readGroRecords(sst, pg)).ok).toBe(true);
    const outra = await readGroRecords(rhB, pg);
    expect(outra.ok && (outra.records.forms as unknown[]).length).toBe(0);
  });

  test("papel forjado no servidor é recusado pelo banco", async () => {
    expect(await saveOpeningForm(forjado, FICHA, pg)).toEqual({ ok: false, reason: "forbidden" });
    expect(await emitDocumentVersion(forjado, { kind: "criterios" }, pg)).toEqual({ ok: false, reason: "forbidden" });
  });

  test("emite inventário, plano, transparência e critérios pelos motores; hash é o do banco", async () => {
    const inv = await emitDocumentVersion(rh, { kind: "inventario", input: fig39 }, pg);
    expect(inv).toMatchObject({ ok: true, version: 1 });
    inventarioId = inv.ok ? inv.id : "";
    const sha = await psql(`SELECT content_sha256 = encode(sha256(convert_to(content::text,'UTF8')),'hex') FROM institutional.gro_document_versions WHERE id = '${inventarioId}'`);
    expect(sha.out).toBe("t");
    expect(await emitDocumentVersion(rh, { kind: "plano", planos, draft }, pg)).toMatchObject({ ok: true });
    const inventario = buildInventarioFig39(fig39);
    expect(
      await emitDocumentVersion(
        rh,
        { kind: "transparencia", input: { inventario, planos, versao: "t.v1", dataEmissao: "2026-12-16", assinaturas: [], publico: "trabalhadores", canalResposta: "CIPA" } },
        pg,
      ),
    ).toMatchObject({ ok: true });
    expect(await emitDocumentVersion(rh, { kind: "criterios" }, pg)).toMatchObject({ ok: true });
    // Recorte abaixo de k: fora do plano e da transparência; no inventário aparece só como protegido.
    const q = async (kind: string) =>
      (await psql(`SELECT content::text FROM institutional.gro_document_versions WHERE org_id = '${A}' AND kind = '${kind}'`)).out;
    expect(await q("plano")).not.toContain("equipe_c");
    expect(await q("transparencia")).not.toContain("Equipe C");
    const linhasC = (JSON.parse(await q("inventario")) as { inventario: { linhas: Array<{ groupId: string; celulas: Record<string, { estado: string }> }> } })
      .inventario.linhas.filter((l) => l.groupId === "equipe_c");
    expect(linhasC.length).toBeGreaterThan(0);
    for (const l of linhasC)
      for (const k of ["numeroExpostos", "severidade", "probabilidade", "nivel", "classificacaoPrioridade"]) expect(l.celulas[k]!.estado).toBe("protegido");
  });

  test("assinaturas: RT pelo SST, organização pelo RH, duplicada recusada", async () => {
    expect(await signDocumentVersion(sst, inventarioId, "Responsável Técnico", pg)).toEqual({ ok: true, role: "rt" });
    expect(await signDocumentVersion(rh, inventarioId, "Diretoria Alfa", pg)).toEqual({ ok: true, role: "organizacao" });
    expect(await signDocumentVersion(rh, inventarioId, "Diretoria Alfa", pg)).toEqual({ ok: false, reason: "already_signed" });
    expect(await signDocumentVersion(rhB, inventarioId, "Outra", pg)).toEqual({ ok: false, reason: "forbidden" });
  });

  test("link de sindicato: só os tipos permitidos, inventário assinado; revogado → nulo", async () => {
    const l = await createReadLink(rh, "sindicato", 30, pg);
    expect(l.ok).toBe(true);
    if (!l.ok) return;
    token = l.token;
    linkId = l.id;
    const hashes = await psql(`SELECT count(*) FROM institutional.gro_read_links WHERE token_hash = '${token}'`);
    expect(hashes.out).toBe("0"); // o token em claro não está no banco
    const r = await readGroDocumentsByToken(token, pg);
    expect(r!.audience).toBe("sindicato");
    expect(r!.versions.map((v) => v.kind).sort()).toEqual(["inventario", "plano", "transparencia"]);
    expect(r!.versions.find((v) => v.kind === "inventario")!.status).toBe("assinado");
    expect(JSON.stringify(r)).not.toMatch(/20000000-0000-4000-8000-00000000000[1-5]/);
    expect(await revokeReadLink(rhB, linkId, pg)).toEqual({ ok: false, reason: "not_found" });
    expect(await revokeReadLink(rh, linkId, pg)).toEqual({ ok: true });
    expect(await readGroDocumentsByToken(token, pg)).toBeNull();
    expect(await readGroDocumentsByToken("y".repeat(43), pg)).toBeNull();
  });
});

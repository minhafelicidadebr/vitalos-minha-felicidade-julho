import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";
import { PGR_MEASURES } from "@/mocks/pgr-nr1-mock";
import { MTE_FACTORS_DRAFT } from "@/domain/nr1/mte-factors.draft";
import { ONDA1_DIMENSIONS, ONDA1_EVIDENCE, ONDA1_GROUPS, ONDA1_REVIEWS } from "@/domain/nr1/q1-nr1-onda1.fixtures";
import { lerFichaAbertura } from "@/engine/nr1/gro-ficha-abertura";
import { buildInventoryDraft } from "@/engine/nr1/inventory-draft-engine";
import { buildPgrPlan } from "@/engine/nr1/pgr-engine";
import {
  buildEmissionContent,
  createReadLink,
  emitDocumentVersion,
  GRO_KINDS_FOR_AUDIENCE,
  hashGroToken,
  readGroDocumentsByToken,
  readGroRecords,
  revokeReadLink,
  saveOpeningForm,
  signDocumentVersion,
  signRoleFor,
  type GroAccess,
  type GroRpcClient,
} from "./gro-records.server";

const ORG = "a1000000-0000-4000-8000-00000000000a";
const rh: GroAccess = { orgId: ORG, userId: "u-rh", audience: "rh" };
const sst: GroAccess = { orgId: ORG, userId: "u-sst", audience: "sst_designado" };
const lider: GroAccess = { orgId: ORG, userId: "u-lid", audience: "lideranca" };
const trab: GroAccess = { orgId: ORG, userId: "u-col", audience: "trabalhador" };

function fakeClient(reply: (name: string, args: Record<string, unknown>) => unknown = () => ({ status: "ready", id: "x", version: 1, contentSha256: "a".repeat(64) })) {
  const calls: Array<{ name: string; args: Record<string, unknown> }> = [];
  const client: GroRpcClient = {
    rpc: async (name, args) => {
      calls.push({ name, args });
      return { data: reply(name, args), error: null };
    },
  };
  return { client, calls };
}

const FICHA = {
  organizacao: "Alfa",
  estabelecimento: "Centro",
  decisaoDirecao: { texto: "Avaliar", aprovadoPor: "Diretoria", data: "2026-12-01" },
  escopo: "Unidade inteira",
  estrategiaConducao: "questionario",
  justificativaPorPorte: { porte: "médio", numeroTrabalhadores: 3, texto: "pequeno" },
  responsaveis: [{ nome: "A", papel: "Psicóloga", qualificacao: "CRP", funcao: "aplicacao" }],
  instrumento: { nome: "NCOPSII", versao: "curta", status: "validado_com_respaldo", fonteValidacao: "x" },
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
const plan = (g: string) =>
  buildPgrPlan({ registry: NR1_CROSSWALK, exposures: ONDA1_GROUPS.find((x) => x.groupId === g)!.dimensions, measures: PGR_MEASURES, generatedAt: "2026-12-16" });

describe("G1 · lerFichaAbertura (fronteira do servidor)", () => {
  test("aceita a forma da ficha e descarta chaves extras", () => {
    const f = lerFichaAbertura({ ...FICHA, extra: "x" });
    expect(f).not.toBeNull();
    expect(Object.keys(f!)).not.toContain("extra");
  });
  test("recusa enum desconhecido, tipo errado e responsável malformado", () => {
    expect(lerFichaAbertura({ ...FICHA, estrategiaConducao: "entrevista" })).toBeNull();
    expect(lerFichaAbertura({ ...FICHA, instrumento: { ...FICHA.instrumento, status: "validado" } })).toBeNull();
    expect(lerFichaAbertura({ ...FICHA, justificativaPorPorte: { ...FICHA.justificativaPorPorte, numeroTrabalhadores: "3" } })).toBeNull();
    expect(lerFichaAbertura({ ...FICHA, responsaveis: [{ nome: "A" }] })).toBeNull();
    expect(lerFichaAbertura(null)).toBeNull();
    expect(lerFichaAbertura([])).toBeNull();
  });
});

describe("Onda 1B · camada servidor dos registros do GRO", () => {
  test("ficha: só RH grava; grava mesmo com pendência, junto da avaliação do momento", async () => {
    const { client, calls } = fakeClient();
    for (const a of [sst, lider, trab]) expect(await saveOpeningForm(a, FICHA, client)).toEqual({ ok: false, reason: "forbidden" });
    const r = await saveOpeningForm(rh, FICHA, client);
    expect(r.ok && r.avaliacao.podeAbrirOnda).toBe(false); // questionário com 3 trabalhadores
    expect(calls).toHaveLength(1);
    expect(calls[0]!.name).toBe("gro_save_opening_form");
    expect(calls[0]!.args).toMatchObject({ p_org: ORG, p_actor: "u-rh", p_establishment: "Centro" });
    expect((calls[0]!.args.p_evaluation as { pendencias: Array<{ codigo: string }> }).pendencias.map((p) => p.codigo)).toContain("questionario_grupo_pequeno");
  });

  test("ficha malformada não chega ao banco", async () => {
    const { client, calls } = fakeClient();
    expect(await saveOpeningForm(rh, { ...FICHA, estrategiaConducao: "x" }, client)).toEqual({ ok: false, reason: "invalid" });
    expect(calls).toHaveLength(0);
  });

  test("emissão: só RH; conteúdo gerado pelos motores; critérios do contrato", async () => {
    const { client, calls } = fakeClient();
    expect(await emitDocumentVersion(sst, { kind: "criterios" }, client)).toEqual({ ok: false, reason: "forbidden" });
    const r = await emitDocumentVersion(rh, { kind: "criterios" }, client);
    expect(r).toMatchObject({ ok: true, version: 1 });
    expect(calls[0]!.args).toMatchObject({ p_kind: "criterios", p_criteria_id: "q1-criteria.v1" });
    expect(JSON.stringify(calls[0]!.args.p_content)).toContain("Matriz 4×4");
  });

  test("plano: grupo de recorte protegido nunca é emitido, mesmo se enviado", () => {
    const { content } = buildEmissionContent({
      kind: "plano",
      draft,
      planos: [
        { groupId: "turno_a", plan: plan("turno_a") },
        { groupId: "equipe_c", plan: plan("turno_a") },
        { groupId: "desconhecido", plan: plan("turno_a") },
      ],
    });
    expect((content.planos as Array<{ groupId: string }>).map((p) => p.groupId)).toEqual(["turno_a"]);
    expect(() => buildEmissionContent({ kind: "plano", draft, planos: [{ groupId: "equipe_c", plan: plan("turno_a") }] })).toThrow();
  });

  test("plano com versão de critério divergente vira invalid sem chamar o banco", async () => {
    const { client, calls } = fakeClient();
    const r = await emitDocumentVersion(rh, { kind: "plano", draft, planos: [{ groupId: "turno_a", plan: { ...plan("turno_a"), criteriaId: "q1-criteria.v2" } }] }, client);
    expect(r).toEqual({ ok: false, reason: "invalid" });
    expect(calls).toHaveLength(0);
  });

  test("assinatura: RH → organização, SST designado → RT, demais papéis recusados", async () => {
    expect([signRoleFor("rh"), signRoleFor("sst_designado"), signRoleFor("lideranca"), signRoleFor("trabalhador")]).toEqual(["organizacao", "rt", null, null]);
    const { client, calls } = fakeClient();
    expect(await signDocumentVersion(sst, "v1", "Responsável Técnico", client)).toEqual({ ok: true, role: "rt" });
    expect(calls[0]!.args.p_role).toBe("rt");
    expect(await signDocumentVersion(lider, "v1", "Nome", client)).toEqual({ ok: false, reason: "forbidden" });
    expect(await signDocumentVersion(rh, "v1", " a ", client)).toEqual({ ok: false, reason: "invalid" });
    const dup = fakeClient(() => ({ status: "already_signed" }));
    expect(await signDocumentVersion(rh, "v1", "Diretoria", dup.client)).toEqual({ ok: false, reason: "already_signed" });
  });

  test("link: token sai uma vez, o banco recebe só o hash; validade limitada", async () => {
    const { client, calls } = fakeClient(() => ({ status: "ready", id: "l1" }));
    const now = () => new Date("2026-12-16T12:00:00Z");
    const r = await createReadLink(rh, "sindicato", 30, client, now, () => "t".repeat(43));
    expect(r).toEqual({ ok: true, id: "l1", token: "t".repeat(43), expiresAt: "2027-01-15T12:00:00.000Z" });
    expect(calls[0]!.args.p_token_hash).toBe(hashGroToken("t".repeat(43)));
    expect(JSON.stringify(calls[0]!.args)).not.toContain("t".repeat(43));
    for (const d of [0, 366, 1.5]) expect(await createReadLink(rh, "inspecao", d, client)).toEqual({ ok: false, reason: "invalid" });
    expect(await createReadLink(sst, "inspecao", 30, client)).toEqual({ ok: false, reason: "forbidden" });
    expect(await revokeReadLink(sst, "l1", client)).toEqual({ ok: false, reason: "forbidden" });
  });

  test("token gerado por padrão tem 43 caracteres base64url e é imprevisível", async () => {
    const tokens = new Set<string>();
    for (let i = 0; i < 5; i++) {
      const r = await createReadLink(rh, "trabalhadores", 7, fakeClient(() => ({ status: "ready", id: "l" })).client);
      if (r.ok) tokens.add(r.token);
    }
    expect(tokens.size).toBe(5);
    for (const t of tokens) expect(t).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  test("hash do token igual ao do banco (sha256 hex de UTF-8)", () => {
    expect(hashGroToken("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });

  test("leitura por token: mesma resposta vazia para inválido, erro e backend; filtra tipos da audiência", async () => {
    const vazio = fakeClient(() => ({}));
    expect(await readGroDocumentsByToken("x".repeat(43), vazio.client)).toBeNull();
    expect(await readGroDocumentsByToken("curto", vazio.client)).toBeNull();
    expect(vazio.calls).toHaveLength(1);
    const erro: GroRpcClient = { rpc: async () => ({ data: null, error: { message: "x" } }) };
    expect(await readGroDocumentsByToken("x".repeat(43), erro)).toBeNull();
    const vaza = fakeClient(() => ({
      audience: "trabalhadores",
      versions: [
        { kind: "transparencia", id: "1" },
        { kind: "inventario", id: "2" },
      ],
    }));
    const r = await readGroDocumentsByToken("x".repeat(43), vaza.client);
    expect(r!.versions.map((v) => v.kind)).toEqual(["transparencia"]);
  });

  test("leitura da organização: RH e SST designado; liderança e trabalhador recusados", async () => {
    const { client } = fakeClient(() => ({ status: "ready", forms: [], versions: [], links: [] }));
    expect((await readGroRecords(rh, client)).ok).toBe(true);
    expect((await readGroRecords(sst, client)).ok).toBe(true);
    expect(await readGroRecords(lider, client)).toEqual({ ok: false, reason: "forbidden" });
    expect(await readGroRecords(trab, client)).toEqual({ ok: false, reason: "forbidden" });
  });

  test("mapa audiência → tipos é o mesmo da migration", () => {
    const sql = readFileSync("supabase/migrations/20261216120000_q1_gro_records.sql", "utf8");
    for (const [aud, kinds] of Object.entries(GRO_KINDS_FOR_AUDIENCE))
      expect(sql).toContain(`WHEN '${aud}' THEN ARRAY[${kinds.map((k) => `'${k}'`).join(",")}]`);
  });
});

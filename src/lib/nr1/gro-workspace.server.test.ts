import { describe, expect, test } from "bun:test";
import { COLUNAS_FIG39 } from "@/engine/nr1/inventory-fig39-engine";
import { ORG_A, ORG_B, TOKEN, depsFor, newWorld } from "./q1-access.test-support";
import { memoryGroDb } from "./gro-memory.test-support";
import {
  createGroLink,
  emitGroDocument,
  loadGroPublic,
  loadGroWorkspace,
  revokeGroLink,
  saveGroForm,
  signGroDocument,
  type GroWorkspaceDeps,
} from "./gro-workspace.server";

const FICHA = {
  organizacao: "Empresa Exemplo (fictícia)",
  estabelecimento: "Unidade Centro",
  decisaoDirecao: { texto: "Avaliar os fatores psicossociais", aprovadoPor: "Diretoria", data: "2026-12-01" },
  escopo: "Unidade inteira",
  estrategiaConducao: "questionario",
  justificativaPorPorte: { porte: "médio", numeroTrabalhadores: 120, texto: "Grupos grandes" },
  responsaveis: [
    { nome: "Ana", papel: "RH", qualificacao: "Pós", funcao: "elaboracao" },
    { nome: "Bruno", papel: "Psicólogo", qualificacao: "CRP", funcao: "aplicacao" },
    { nome: "Carla", papel: "Diretora", qualificacao: "Diretoria", funcao: "aprovacao" },
  ],
  instrumento: { nome: "Questionário de demonstração", versao: "v1", status: "demonstrativo" },
  data: "2026-12-02",
};

function setup() {
  const w = newWorld();
  const db = memoryGroDb({
    "u-rh": { orgId: ORG_A, role: "RH_ADMIN" },
    "u-sst": { orgId: ORG_A, role: "SST_PROFISSIONAL" },
    "u-rh-b": { orgId: ORG_B, role: "RH_ADMIN" },
  });
  let n = 0;
  const as = (who: string): GroWorkspaceDeps => ({
    ...depsFor(w, who),
    client: db.client,
    now: () => new Date("2026-12-16T15:00:00Z"),
    newToken: () => `tok-${++n}-`.padEnd(43, "x"),
  });
  const base = { accessToken: TOKEN, cycle: "2027-T1" };
  return { db, as, base };
}

describe("tela GRO · servidor", () => {
  test("RH abre a tela vazia: escreve, assina pela organização e vê a prévia do inventário com 16 colunas", async () => {
    const { as, base } = setup();
    const r = await loadGroWorkspace(base, as("rh"));
    if (!r.ok) throw new Error(r.error);
    expect(r.view).toMatchObject({ audience: "rh", canWrite: true, signRole: "organizacao", forms: [], versions: [], links: [] });
    expect(r.view.inventario).toEqual({ origem: "previa" });
    const linha = r.view.inventarioFig39.linhas[0]!;
    expect(Object.keys(linha.celulas).sort()).toEqual(COLUNAS_FIG39.map(([id]) => id).sort());
    // Equipe C tem 3 pessoas: expostos protegido.
    const c = r.view.inventarioFig39.linhas.filter((l) => l.groupId === "equipe_c");
    expect(c.length).toBeGreaterThan(0);
    expect(c.every((l) => l.celulas.numeroExpostos.estado === "protegido")).toBe(true);
    expect(r.view.exampleNotice).toMatch(/sintéticos de exemplo/);
  });

  test("liderança, trabalhador e SST não designado não abrem a tela", async () => {
    const { as, base } = setup();
    expect(await loadGroWorkspace(base, as("lider"))).toMatchObject({ ok: false, category: "forbidden" });
    expect(await loadGroWorkspace(base, as("colab"))).toMatchObject({ ok: false, category: "forbidden" });
    expect(await loadGroWorkspace(base, as("sst2"))).toMatchObject({ ok: false, category: "not_designated" });
  });

  test("emitir exige ficha salva; a transparência exige canal de resposta; o conteúdo é montado no servidor", async () => {
    const { db, as, base } = setup();
    expect(await emitGroDocument({ ...base, kind: "inventario" }, as("rh"))).toMatchObject({ ok: false, error: expect.stringMatching(/Salve a ficha/) });
    expect(await saveGroForm({ ...base, ficha: FICHA }, as("rh"))).toMatchObject({ ok: true, version: 1, avaliacao: { modo: "ensaio_educativo" } });
    const inv = await emitGroDocument({ ...base, kind: "inventario" }, as("rh"));
    expect(inv).toMatchObject({ ok: true, version: 1 });
    const gravado = db.versions[0]!.content as { inventario: { identificacao: { organizacao: string }; linhas: unknown[] } };
    expect(gravado.inventario.identificacao.organizacao).toBe("Empresa Exemplo (fictícia)");
    expect(await emitGroDocument({ ...base, kind: "transparencia" }, as("rh"))).toMatchObject({ ok: false, error: expect.stringMatching(/canal de resposta/) });
    expect(await emitGroDocument({ ...base, kind: "transparencia", canalResposta: "CIPA" }, as("rh"))).toMatchObject({ ok: true });
    expect(await emitGroDocument({ ...base, kind: "plano" }, as("rh"))).toMatchObject({ ok: true });
    expect(await emitGroDocument({ ...base, kind: "criterios" }, as("rh"))).toMatchObject({ ok: true });
    // Plano: só grupos com recorte visível.
    const plano = db.versions.find((v) => v.kind === "plano")!.content as { planos: Array<{ groupId: string }> };
    expect(plano.planos.map((p) => p.groupId)).not.toContain("equipe_c");
    const lido = await loadGroWorkspace(base, as("rh"));
    expect(lido.ok && lido.view.inventario).toEqual({ origem: "emitido", version: 1 });
  });

  test("SST designado lê, não emite, e assina como RT; a versão sai do rascunho quando a organização assina", async () => {
    const { as, base } = setup();
    await saveGroForm({ ...base, ficha: FICHA }, as("rh"));
    await emitGroDocument({ ...base, kind: "inventario" }, as("rh"));
    const sst = await loadGroWorkspace(base, as("sst"));
    if (!sst.ok) throw new Error(sst.error);
    expect(sst.view).toMatchObject({ canWrite: false, signRole: "rt", links: [] });
    expect(await emitGroDocument({ ...base, kind: "inventario" }, as("sst"))).toMatchObject({ ok: false, category: "forbidden" });
    const id = sst.view.versions[0]!.id;
    expect(await signGroDocument({ ...base, versionId: id, signerName: "Dra. Exemplo" }, as("sst"))).toMatchObject({ ok: true, role: "rt" });
    let v = await loadGroWorkspace(base, as("rh"));
    expect(v.ok && v.view.versions[0]!.status).toBe("rascunho");
    expect(await signGroDocument({ ...base, versionId: id, signerName: "Diretora Exemplo" }, as("rh"))).toMatchObject({ ok: true, role: "organizacao" });
    expect(await signGroDocument({ ...base, versionId: id, signerName: "Diretora Exemplo" }, as("rh"))).toMatchObject({ ok: false, category: "already_signed" });
    v = await loadGroWorkspace(base, as("rh"));
    expect(v.ok && v.view.versions[0]!.status).toBe("assinado");
  });

  test("link de leitura: token aparece uma vez, banco guarda só o hash, leitura filtra por público, revogado some", async () => {
    const { db, as, base } = setup();
    await saveGroForm({ ...base, ficha: FICHA }, as("rh"));
    await emitGroDocument({ ...base, kind: "inventario" }, as("rh"));
    await emitGroDocument({ ...base, kind: "transparencia", canalResposta: "CIPA" }, as("rh"));
    const l = await createGroLink({ ...base, audience: "trabalhadores", validDays: 30 }, as("rh"));
    if (!l.ok) throw new Error(l.error);
    expect(JSON.stringify(db.links)).not.toContain(l.token);
    const pub = await loadGroPublic(l.token, db.client);
    expect(pub?.versions.map((v) => v.kind)).toEqual(["transparencia"]);
    const lido = await loadGroWorkspace(base, as("rh"));
    expect(lido.ok && JSON.stringify(lido.view.links)).not.toContain(l.token);
    expect(await revokeGroLink({ ...base, linkId: l.id }, as("rh"))).toEqual({ ok: true });
    expect(await loadGroPublic(l.token, db.client)).toBeNull();
    expect(await loadGroPublic("curto", db.client)).toBeNull();
    expect(await createGroLink({ ...base, audience: "inspecao", validDays: 30 }, as("sst"))).toMatchObject({ ok: false, category: "forbidden" });
  });

  test("outra organização não vê nada da primeira", async () => {
    const { as, base } = setup();
    await saveGroForm({ ...base, ficha: FICHA }, as("rh"));
    const b = await loadGroWorkspace(base, as("rhBeta"));
    expect(b.ok && b.view.forms).toEqual([]);
  });
});

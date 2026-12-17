/** @jsxImportSource react */
import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { COLUNAS_FIG39 } from "@/engine/nr1/inventory-fig39-engine";
import { GRO_COPY } from "@/domain/nr1/gro-copy";
import { ORG_A, TOKEN, depsFor, newWorld } from "@/lib/nr1/q1-access.test-support";
import { memoryGroDb } from "@/lib/nr1/gro-memory.test-support";
import {
  createGroLink,
  emitGroDocument,
  loadGroPublic,
  loadGroWorkspace,
  revokeGroLink,
  saveGroForm,
  signGroDocument,
  type GroWorkspaceDeps,
  type GroWorkspaceView,
} from "@/lib/nr1/gro-workspace.server";
import { FICHA_EXEMPLO, GroWorkspace, type GroActions } from "./GroWorkspace";
import { GroPublicReader } from "./GroPublicReader";

afterEach(cleanup);

const NOW = Date.parse("2026-12-16T15:00:00Z");

function world() {
  const w = newWorld();
  const db = memoryGroDb({ "u-rh": { orgId: ORG_A, role: "RH_ADMIN" }, "u-sst": { orgId: ORG_A, role: "SST_PROFISSIONAL" } });
  const deps = (who: string): GroWorkspaceDeps => ({ ...depsFor(w, who), client: db.client, now: () => new Date(NOW), newToken: () => "t".repeat(43) });
  const base = { accessToken: TOKEN, cycle: "2027-T1" };
  const view = async (who: string): Promise<GroWorkspaceView> => {
    const r = await loadGroWorkspace(base, deps(who));
    if (!r.ok) throw new Error(r.error);
    return r.view;
  };
  const err = (r: { ok: boolean; error?: string }) => (r.ok ? { ok: true as const } : { ok: false as const, error: r.error ?? "" });
  const actions = (who: string): GroActions => ({
    saveForm: async (ficha) => err(await saveGroForm({ ...base, ficha }, deps(who))),
    emit: async (kind, canalResposta) => err(await emitGroDocument({ ...base, kind, canalResposta }, deps(who))),
    sign: async (versionId, signerName) => err(await signGroDocument({ ...base, versionId, signerName }, deps(who))),
    createLink: async (audience, validDays) => {
      const r = await createGroLink({ ...base, audience, validDays }, deps(who));
      return r.ok ? { ok: true, token: r.token, expiresAt: r.expiresAt } : { ok: false, error: r.error };
    },
    revoke: async (linkId) => err(await revokeGroLink({ ...base, linkId }, deps(who))),
  });
  return { db, base, deps, view, actions };
}

const noop = () => {};

describe("tela GRO · RH", () => {
  test("mostra os quatro cartões, o inventário Fig. 39 com 16 colunas e o mapa da árvore", async () => {
    const t = world();
    render(<GroWorkspace status="ready" view={await t.view("rh")} actions={t.actions("rh")} onChanged={noop} onRetry={noop} linkBase="http://x" now={NOW} />);
    for (const h of ["Ficha de abertura", "Documentos", "Assinaturas", "Links de leitura", "Inventário · formato Fig. 39", "Mapa da árvore GRO"])
      expect(screen.getByRole("heading", { name: h })).toBeTruthy();
    const tabela = screen.getByRole("table");
    const cols = within(tabela).getAllByRole("columnheader").map((c) => c.textContent);
    for (const [, titulo] of COLUNAS_FIG39) expect(cols).toContain(titulo);
    expect(tabela.querySelectorAll("[data-cell=pendente]").length).toBeGreaterThan(0);
    expect(tabela.querySelectorAll("[data-cell=protegido]").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /Baixar CSV/ })).toBeTruthy();
    expect(document.querySelector("[data-example-notice]")?.textContent).toMatch(/sintéticos de exemplo/);
    expect(document.body.textContent).not.toMatch(/conforme NR-1/i);
  });

  test("ficha de exemplo: pendências por folha e modo ensaio educativo antes de salvar", async () => {
    const t = world();
    render(<GroWorkspace status="ready" view={await t.view("rh")} actions={t.actions("rh")} onChanged={noop} onRetry={noop} linkBase="http://x" now={NOW} />);
    expect(document.querySelector("[data-mode]")?.getAttribute("data-mode")).toBe("bloqueada");
    fireEvent.click(screen.getByRole("button", { name: "Preencher com exemplo fictício" }));
    expect(document.querySelector("[data-mode]")?.getAttribute("data-mode")).toBe("ensaio_educativo");
    const folha14 = document.querySelector("[data-folha='1.4']")!;
    expect(folha14.textContent).toMatch(/Aviso/);
    expect((screen.getByLabelText("Organização") as HTMLInputElement).value).toBe(FICHA_EXEMPLO.organizacao);
  });

  test("versões listam sha curto, data e selo; assinar pela organização troca RASCUNHO por Assinado", async () => {
    const t = world();
    await saveGroForm({ ...t.base, ficha: FICHA_EXEMPLO }, t.deps("rh"));
    await emitGroDocument({ ...t.base, kind: "inventario" }, t.deps("rh"));
    let v = await t.view("rh");
    const { rerender } = render(<GroWorkspace status="ready" view={v} actions={t.actions("rh")} onChanged={noop} onRetry={noop} linkBase="http://x" now={NOW} />);
    const docs = screen.getByRole("list", { name: "Versões emitidas" });
    expect(docs.textContent).toContain(v.versions[0]!.contentSha256.slice(0, 12));
    expect(docs.querySelector("[data-seal=rascunho]")?.textContent).toBe(GRO_COPY.sealDraft);
    fireEvent.change(screen.getByLabelText(/Seu nome/), { target: { value: "Diretora Exemplo" } });
    fireEvent.click(screen.getByRole("button", { name: "Assinar pela organização" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toMatch(/Assinatura registrada/));
    v = await t.view("rh");
    rerender(<GroWorkspace status="ready" view={v} actions={t.actions("rh")} onChanged={noop} onRetry={noop} linkBase="http://x" now={NOW} />);
    expect(screen.getByRole("list", { name: "Versões emitidas" }).querySelector("[data-seal=assinado]")?.textContent).toBe(GRO_COPY.sealSigned);
  });

  test("link de leitura aparece uma vez com botão de copiar; lista permite revogar", async () => {
    const t = world();
    render(<GroWorkspace status="ready" view={await t.view("rh")} actions={t.actions("rh")} onChanged={noop} onRetry={noop} linkBase="http://x" now={NOW} />);
    fireEvent.click(screen.getByRole("button", { name: "Criar link" }));
    const unico = await screen.findByTestId("link-unico");
    expect(unico.textContent).toContain(`http://x/leitura/gro/${"t".repeat(43)}`);
    expect(within(unico).getByRole("button", { name: /Copiar/ })).toBeTruthy();
    cleanup();
    render(<GroWorkspace status="ready" view={await t.view("rh")} actions={t.actions("rh")} onChanged={noop} onRetry={noop} linkBase="http://x" now={NOW} />);
    expect(screen.queryByTestId("link-unico")).toBeNull();
    expect(document.body.textContent).not.toContain("t".repeat(43));
    expect(screen.getByRole("list", { name: "Links criados" }).textContent).toMatch(/Trabalhadores.*ativo até/);
    expect(screen.getByRole("button", { name: "Revogar" })).toBeTruthy();
  });
});

describe("tela GRO · SST designado e estados", () => {
  test("SST vê botão de assinar como RT e não cria links nem emite", async () => {
    const t = world();
    await saveGroForm({ ...t.base, ficha: FICHA_EXEMPLO }, t.deps("rh"));
    await emitGroDocument({ ...t.base, kind: "inventario" }, t.deps("rh"));
    render(<GroWorkspace status="ready" view={await t.view("sst")} actions={t.actions("sst")} onChanged={noop} onRetry={noop} linkBase="http://x" now={NOW} />);
    expect(screen.getByRole("button", { name: "Assinar como responsável técnico" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Criar link" })).toBeNull();
    expect(screen.queryByRole("button", { name: /^Emitir/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "Salvar ficha" })).toBeNull();
  });

  test("carregando, negado e erro com nova tentativa", () => {
    const t = world();
    const a = t.actions("rh");
    const { rerender } = render(<GroWorkspace status="loading" view={null} actions={a} onChanged={noop} onRetry={noop} linkBase="" />);
    expect(screen.getByRole("status").textContent).toMatch(/Carregando/);
    rerender(<GroWorkspace status="denied" view={null} message="Este rascunho não está disponível para o seu papel." actions={a} onChanged={noop} onRetry={noop} linkBase="" />);
    expect(screen.getByRole("alert").textContent).toMatch(/não está disponível/);
    expect(screen.queryByRole("button", { name: "Tentar de novo" })).toBeNull();
    let tentou = 0;
    rerender(<GroWorkspace status="error" view={null} actions={a} onChanged={noop} onRetry={() => tentou++} linkBase="" />);
    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(tentou).toBe(1);
  });
});

describe("leitura pública por link", () => {
  test("token inválido mostra uma única mensagem neutra", () => {
    render(<GroPublicReader state={{ status: "invalid" }} />);
    expect(screen.getByRole("alert").textContent).toBe(GRO_COPY.publicInvalid);
  });

  test("texto da transparência segue as assinaturas registradas da versão, não as do momento da emissão", async () => {
    const t = world();
    await saveGroForm({ ...t.base, ficha: FICHA_EXEMPLO }, t.deps("rh"));
    await emitGroDocument({ ...t.base, kind: "transparencia", canalResposta: "CIPA" }, t.deps("rh"));
    const l = await createGroLink({ ...t.base, audience: "trabalhadores", validDays: 7 }, t.deps("rh"));
    if (!l.ok) throw new Error(l.error);
    const ler = async () => {
      cleanup();
      const pub = await loadGroPublic(l.token, t.db.client);
      render(<GroPublicReader state={{ status: "ready", audience: pub!.audience, versions: pub!.versions }} />);
      return document.querySelector("pre")!.textContent!;
    };
    expect(await ler()).toContain("RASCUNHO – não assinado");
    const id = (await t.view("rh")).versions[0]!.id;
    await signGroDocument({ ...t.base, versionId: id, signerName: "Diretora Exemplo" }, t.deps("rh"));
    const texto = await ler();
    expect(texto).not.toContain("RASCUNHO");
    expect(texto).toMatch(/Assinaturas: organização Diretora Exemplo em 2026-12-16/);
  });

  test("mostra a versão vigente, o selo, as assinaturas e o histórico só dos tipos do público", async () => {
    const t = world();
    await saveGroForm({ ...t.base, ficha: FICHA_EXEMPLO }, t.deps("rh"));
    await emitGroDocument({ ...t.base, kind: "inventario" }, t.deps("rh"));
    await emitGroDocument({ ...t.base, kind: "inventario" }, t.deps("rh"));
    await emitGroDocument({ ...t.base, kind: "criterios" }, t.deps("rh"));
    const l = await createGroLink({ ...t.base, audience: "sindicato", validDays: 7 }, t.deps("rh"));
    if (!l.ok) throw new Error(l.error);
    const pub = await loadGroPublic(l.token, t.db.client);
    render(<GroPublicReader state={{ status: "ready", audience: pub!.audience, versions: pub!.versions }} />);
    expect(screen.getByRole("heading", { name: /Inventário de riscos \(Fig\. 39\) · versão vigente v2/ })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: /Critérios/ })).toBeNull();
    expect(document.querySelector("[data-seal=rascunho]")).toBeTruthy();
    expect(screen.getByText(/Histórico \(2 versões\)/)).toBeTruthy();
    expect(screen.getByRole("table")).toBeTruthy();
  });
});

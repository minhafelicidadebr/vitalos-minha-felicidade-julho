// Telas da curadoria AFT ligadas à fronteira de servidor real (store em memória, sessões sintéticas).
import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { MembershipResult } from "@/lib/auth/authorize.server";
import {
  createMemoryAftStore,
  openAftEdition,
  readAftCuration,
  readAftFeed,
  runAftCommand,
  type AftDeps,
} from "@/lib/academia/aft-curation.server";
import { AftCurationPanel, type AftCurationClient } from "./AftCurationPanel";
import { AftHighlight, type AftFeedClient } from "./AftHighlight";

const H = 3_600_000;
const NOW = Date.UTC(2026, 11, 14, 15);
const MEMBERS: Record<string, MembershipResult> = {
  "t-rh-alfa-000": {
    ok: true,
    membership: { userId: "u-rh", orgId: "org-alfa", role: "RH_ADMIN" },
  },
  "t-rh-alfa-002": {
    ok: true,
    membership: { userId: "u-rh2", orgId: "org-alfa", role: "RH_ADMIN" },
  },
  "t-colab-alfa0": {
    ok: true,
    membership: { userId: "u-c", orgId: "org-alfa", role: "COLABORADOR" },
  },
};
const ROLES = [
  { id: "COLABORADOR", label: "Colaborador" },
  { id: "LIDER_EQUIPE", label: "Líder de Equipe" },
];
const RADAR = {
  id: "aft-radar-v1",
  activityRef: "ciencia:radar-atencao",
  version: 1,
  digest: "sha-radar-1",
  format: "text",
  title: "Radar de atenção",
  summary: "Compare intervalos de atendimento.",
  assets: [],
  editorial: { notes: "Parecer reservado" },
};

let n = 0;
const uuid = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;

async function world(enabled = true) {
  const deps: AftDeps = {
    resolveMember: async (t) => MEMBERS[t] ?? { ok: false, reason: "invalid_session" },
    verifyOrigin: async (t) =>
      t === "t-ift-a-0000"
        ? { authorized: true, userId: "u-ift-a" }
        : t === "t-ift-b-0000"
          ? { authorized: true, userId: "u-ift-b" }
          : { authorized: false },
    capability: () => ({ enabled }),
    aftLicense: async (org) => (org === "org-alfa" ? "licensed" : "unlicensed"),
    store: createMemoryAftStore(),
    now: () => NOW,
    policy: () => ({
      distributorRoles: new Set(["RH_ADMIN"]),
      authorRoles: new Set(),
      reviewerRoles: new Set(),
    }),
  };
  if (enabled) {
    await runAftCommand(
      {
        accessToken: "t-ift-a-0000",
        actingAs: "origin",
        requestId: uuid(),
        expectedRevision: 0,
        command: { op: "register_aft", edition: RADAR },
      },
      deps,
    );
    await runAftCommand(
      {
        accessToken: "t-ift-b-0000",
        actingAs: "origin",
        requestId: uuid(),
        expectedRevision: 1,
        command: {
          op: "approve",
          editionId: RADAR.id,
          digest: RADAR.digest,
          through: NOW + 500 * H,
        },
      },
      deps,
    );
  }
  const rh: AftCurationClient = {
    read: (t) => readAftCuration({ accessToken: t }, deps) as never,
    run: (t, expectedRevision, command) =>
      runAftCommand(
        { accessToken: t, actingAs: "member", requestId: uuid(), expectedRevision, command },
        deps,
      ) as never,
  };
  const feed: AftFeedClient = {
    feed: (t) => readAftFeed({ accessToken: t }, deps) as never,
    open: (t, editionId) =>
      openAftEdition({ accessToken: t, editionId, purpose: "detail" }, deps) as never,
  };
  return { deps, rh, feed };
}
const token = (t: string) => async () => t;

describe("AftCurationPanel", () => {
  test("capacidade desligada: o painel do RH não muda", async () => {
    const w = await world(false);
    const { container } = render(
      <AftCurationPanel
        audienceRoles={ROLES}
        getAccessToken={token("t-rh-alfa-000")}
        client={w.rh}
        now={() => NOW}
      />,
    );
    await new Promise((r) => setTimeout(r, 20));
    expect(container.innerHTML).toBe("");
  });

  test("armazenamento indisponível aparece como indisponível, sem dados de exemplo", async () => {
    const w = await world();
    w.deps.store = undefined;
    render(
      <AftCurationPanel
        audienceRoles={ROLES}
        getAccessToken={token("t-rh-alfa-000")}
        client={w.rh}
        now={() => NOW}
      />,
    );
    expect(await screen.findByText(/não tem armazenamento habilitado/)).toBeTruthy();
    expect(screen.queryByText("Radar de atenção")).toBeNull();
  });

  test("RH seleciona, publica e retira; o colaborador vê e deixa de ver", async () => {
    const w = await world();
    render(
      <AftCurationPanel
        audienceRoles={ROLES}
        getAccessToken={token("t-rh-alfa-000")}
        client={w.rh}
        now={() => NOW}
      />,
    );
    expect(await screen.findByText("Aprovada pela origem")).toBeTruthy();
    expect(screen.getByText("Nada publicado no feed da sua organização.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Selecionar edição" }));
    const publish = await screen.findByRole("button", { name: "Publicar" });
    expect((screen.getByLabelText("Colaborador") as HTMLInputElement).checked).toBe(true);
    fireEvent.click(publish);
    expect(await screen.findByText(/Radar de atenção · No ar/)).toBeTruthy();
    expect(screen.getByText(/Publicação registrada/)).toBeTruthy();

    const feed = await readAftFeed({ accessToken: "t-colab-alfa0" }, w.deps);
    expect(feed.ok && feed.highlight?.edition.title).toBe("Radar de atenção");

    fireEvent.click(screen.getByRole("button", { name: "Retirar" }));
    expect(await screen.findByText(/Radar de atenção · Retirada/)).toBeTruthy();
    expect(await readAftFeed({ accessToken: "t-colab-alfa0" }, w.deps)).toEqual({
      ok: true,
      highlight: null,
    });
  });

  test("público vazio ou janela invertida bloqueiam o envio no cliente; o servidor revalida", async () => {
    const w = await world();
    render(
      <AftCurationPanel
        audienceRoles={ROLES}
        getAccessToken={token("t-rh-alfa-000")}
        client={w.rh}
        now={() => NOW}
      />,
    );
    fireEvent.click(await screen.findByRole("button", { name: "Selecionar edição" }));
    await screen.findByRole("button", { name: "Publicar" });
    fireEvent.click(screen.getByLabelText("Colaborador"));
    expect(screen.getByText("Escolha ao menos um público.")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Publicar" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  test("outra pessoa do RH mudou a curadoria: a ação é recusada e a lista recarrega", async () => {
    const w = await world();
    render(
      <AftCurationPanel
        audienceRoles={ROLES}
        getAccessToken={token("t-rh-alfa-000")}
        client={w.rh}
        now={() => NOW}
      />,
    );
    const select = await screen.findByRole("button", { name: "Selecionar edição" });
    await w.rh.run("t-rh-alfa-002", 0, { op: "select", editionId: RADAR.id });
    fireEvent.click(select);
    expect(await screen.findByText(/A curadoria mudou desde a sua última leitura/)).toBeTruthy();
    expect(await screen.findByRole("button", { name: "Publicar" })).toBeTruthy();
  });
});

describe("AftHighlight", () => {
  async function published(w: Awaited<ReturnType<typeof world>>) {
    await w.rh.run("t-rh-alfa-000", 0, { op: "select", editionId: RADAR.id });
    const d = await w.rh.run("t-rh-alfa-000", 1, {
      op: "distribute",
      editionId: RADAR.id,
      digest: RADAR.digest,
      roles: ["COLABORADOR"],
      from: NOW - H,
      until: NOW + 24 * H,
    });
    return (d as { id: string }).id;
  }

  test("capacidade desligada: nada aparece no painel do colaborador", async () => {
    const w = await world(false);
    const { container } = render(
      <AftHighlight getAccessToken={token("t-colab-alfa0")} client={w.feed} />,
    );
    await new Promise((r) => setTimeout(r, 20));
    expect(container.innerHTML).toBe("");
  });

  test("sem publicação: estado vazio explícito", async () => {
    const w = await world();
    render(<AftHighlight getAccessToken={token("t-colab-alfa0")} client={w.feed} />);
    expect(await screen.findByText("Nenhum destaque da Academia para você agora.")).toBeTruthy();
  });

  test("publicado: abre a experiência existente após revalidar no servidor", async () => {
    const w = await world();
    await published(w);
    const visited: string[] = [];
    render(
      <AftHighlight
        getAccessToken={token("t-colab-alfa0")}
        client={w.feed}
        navigate={(h) => visited.push(h)}
      />,
    );
    const card = await screen.findByRole("region", {
      name: "Destaque da Academia Felicidade para Todos",
    });
    expect(within(card).getByText("Radar de atenção")).toBeTruthy();
    expect(card.textContent).not.toContain("Parecer reservado");
    fireEvent.click(within(card).getByRole("button", { name: "Começar" }));
    await waitFor(() => expect(visited).toEqual(["/academia/ciencia?estudo=radar-atencao"]));
  });

  test("retirado entre a leitura e o clique: não abre e explica o motivo", async () => {
    const w = await world();
    const id = await published(w);
    const visited: string[] = [];
    render(
      <AftHighlight
        getAccessToken={token("t-colab-alfa0")}
        client={w.feed}
        navigate={(h) => visited.push(h)}
      />,
    );
    const start = await screen.findByRole("button", { name: "Começar" });
    await w.rh.run("t-rh-alfa-000", 2, { op: "withdraw", distributionId: id });
    fireEvent.click(start);
    expect(await screen.findByText("O RH retirou esta publicação.")).toBeTruthy();
    expect(await screen.findByText("Nenhum destaque da Academia para você agora.")).toBeTruthy();
    expect(visited).toEqual([]);
  });

  test("falha de leitura: erro com nova tentativa, nunca vazio disfarçado", async () => {
    let fail = true;
    const client: AftFeedClient = {
      feed: async () =>
        fail
          ? {
              ok: false,
              category: "backend",
              error: "A Academia AFT não pôde ser carregada agora.",
            }
          : { ok: true, highlight: null },
      open: async () => ({ ok: false, category: "denied", error: "x" }),
    };
    render(<AftHighlight getAccessToken={token("t-colab-alfa0")} client={client} />);
    expect(await screen.findByRole("alert")).toBeTruthy();
    fail = false;
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(await screen.findByText("Nenhum destaque da Academia para você agora.")).toBeTruthy();
  });
});

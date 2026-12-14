// Fronteira de servidor da curadoria AFT: sessão real (injetada), capacidade, licença e store.
// Contas, organizações e conteúdo sintéticos.
import { describe, expect, test } from "bun:test";
import type { MembershipResult } from "@/lib/auth/authorize.server";
import {
  authorizeAftAsset,
  createMemoryAftStore,
  openAftEdition,
  readAftCuration,
  readAftFeed,
  runAftCommand,
  type AftDeps,
} from "./aft-curation.server";

const H = 3_600_000;
const T0 = 2_000 * H;
const MEMBERS: Record<string, MembershipResult> = {
  "t-rh-alfa-000": {
    ok: true,
    membership: { userId: "u-rh-a", orgId: "org-alfa", role: "RH_ADMIN" },
  },
  "t-rh-alfa-002": {
    ok: true,
    membership: { userId: "u-rh-a2", orgId: "org-alfa", role: "RH_ADMIN" },
  },
  "t-colab-alfa0": {
    ok: true,
    membership: { userId: "u-c-a", orgId: "org-alfa", role: "COLABORADOR" },
  },
  "t-lider-alfa0": {
    ok: true,
    membership: { userId: "u-l-a", orgId: "org-alfa", role: "LIDER_EQUIPE" },
  },
  "t-colab-beta0": {
    ok: true,
    membership: { userId: "u-c-b", orgId: "org-beta", role: "COLABORADOR" },
  },
  "t-rh-beta-000": {
    ok: true,
    membership: { userId: "u-rh-b", orgId: "org-beta", role: "RH_ADMIN" },
  },
  "t-sem-org-000": { ok: false, reason: "no_profile" },
};
const ORIGINS: Record<string, string> = { "t-ift-a-0000": "u-ift-a", "t-ift-b-0000": "u-ift-b" };

function harness(overrides: Partial<AftDeps> = {}) {
  let clock = T0;
  const calls = { member: 0 };
  const deps: AftDeps = {
    resolveMember: async (t) => {
      calls.member++;
      return MEMBERS[t] ?? { ok: false, reason: "invalid_session" };
    },
    verifyOrigin: async (t) =>
      ORIGINS[t] ? { authorized: true, userId: ORIGINS[t] } : { authorized: false },
    capability: () => ({ enabled: true }),
    aftLicense: async (org) => (org === "org-alfa" ? "licensed" : "unlicensed"),
    store: createMemoryAftStore(),
    now: () => clock,
    policy: () => ({
      distributorRoles: new Set(["RH_ADMIN"]),
      authorRoles: new Set(),
      reviewerRoles: new Set(),
    }),
    ...overrides,
  };
  let n = 0;
  const uuid = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;
  const rev = async (token: string) => {
    const v = await readAftCuration({ accessToken: token }, deps);
    return v.ok ? v.revision : 0;
  };
  return {
    deps,
    calls,
    setClock: (t: number) => (clock = t),
    uuid,
    rev,
    cmd: (
      accessToken: string,
      actingAs: "member" | "origin",
      command: object,
      expectedRevision = 0,
      requestId = uuid(),
    ) => runAftCommand({ accessToken, actingAs, requestId, expectedRevision, command }, deps),
  };
}

const RADAR = {
  id: "aft-radar-v1",
  activityRef: "ciencia:radar",
  version: 1,
  digest: "sha-radar-1",
  format: "text",
  title: "Radar de atenção",
  summary: "Compare intervalos de atendimento.",
  assets: ["radar-tabela"],
  editorial: { notes: "Parecer reservado do IFT", answerKey: "lotes de 5" },
};

async function curatedAndPublished(h: ReturnType<typeof harness>) {
  expect(
    (await h.cmd("t-ift-a-0000", "origin", { op: "register_aft", edition: RADAR }, 0)).ok,
  ).toBe(true);
  expect(
    (
      await h.cmd(
        "t-ift-b-0000",
        "origin",
        { op: "approve", editionId: RADAR.id, digest: RADAR.digest, through: T0 + 500 * H },
        1,
      )
    ).ok,
  ).toBe(true);
  expect(
    (await h.cmd("t-rh-alfa-000", "member", { op: "select", editionId: RADAR.id }, 0)).ok,
  ).toBe(true);
  const d = await h.cmd(
    "t-rh-alfa-000",
    "member",
    {
      op: "distribute",
      editionId: RADAR.id,
      digest: RADAR.digest,
      roles: ["COLABORADOR"],
      from: T0,
      until: T0 + 48 * H,
    },
    1,
  );
  expect(d.ok).toBe(true);
  return (d as { id: string }).id;
}

describe("AFT · fronteira de servidor", () => {
  test("capacidade desligada por padrão: 'disabled' sem consultar sessão", async () => {
    const h = harness({ capability: undefined });
    const r = await readAftFeed({ accessToken: "t-colab-alfa0" }, h.deps);
    expect(r).toMatchObject({ ok: false, category: "disabled" });
    expect(h.calls.member).toBe(0);
  });

  test("sem store habilitado: indisponível, nunca demonstração", async () => {
    const h = harness({ store: undefined });
    expect(await readAftFeed({ accessToken: "t-colab-alfa0" }, h.deps)).toMatchObject({
      ok: false,
      category: "backend",
    });
  });

  test("organização, papel ou horário no payload são recusados (.strict)", async () => {
    const h = harness();
    await curatedAndPublished(h);
    for (const extra of [{ orgId: "org-beta" }, { role: "RH_ADMIN" }, { now: 0 }]) {
      const r = await runAftCommand(
        {
          accessToken: "t-rh-beta-000",
          actingAs: "member",
          requestId: h.uuid(),
          expectedRevision: 0,
          command: { op: "select", editionId: RADAR.id },
          ...extra,
        },
        h.deps,
      );
      expect(r).toMatchObject({ ok: false, category: "invalid" });
    }
    const smuggled = await h.cmd("t-rh-beta-000", "member", {
      op: "select",
      editionId: RADAR.id,
      orgId: "org-alfa",
    });
    expect(smuggled).toMatchObject({ ok: false, category: "invalid" });
  });

  test("jornada: curadoria → RH publica → feed → aula → retirada", async () => {
    const h = harness();
    // Antes da distribuição: aprovado pelo IFT, mas fora do feed.
    await h.cmd("t-ift-a-0000", "origin", { op: "register_aft", edition: RADAR }, 0);
    await h.cmd(
      "t-ift-b-0000",
      "origin",
      { op: "approve", editionId: RADAR.id, digest: RADAR.digest, through: T0 + 500 * H },
      1,
    );
    expect(await readAftFeed({ accessToken: "t-colab-alfa0" }, h.deps)).toEqual({
      ok: true,
      highlight: null,
    });
    expect(
      (
        await openAftEdition(
          { accessToken: "t-colab-alfa0", editionId: RADAR.id, purpose: "library" },
          h.deps,
        )
      ).ok,
    ).toBe(true);

    await h.cmd("t-rh-alfa-000", "member", { op: "select", editionId: RADAR.id }, 0);
    const d = await h.cmd(
      "t-rh-alfa-000",
      "member",
      {
        op: "distribute",
        editionId: RADAR.id,
        digest: RADAR.digest,
        roles: ["COLABORADOR"],
        from: T0,
        until: T0 + 48 * H,
      },
      1,
    );
    const feed = await readAftFeed({ accessToken: "t-colab-alfa0" }, h.deps);
    expect(feed.ok && feed.highlight?.edition.title).toBe("Radar de atenção");
    expect(JSON.stringify(feed)).not.toContain("Parecer reservado");
    expect(JSON.stringify(feed)).not.toContain("lotes de 5");
    const lesson = await openAftEdition(
      { accessToken: "t-colab-alfa0", editionId: RADAR.id, purpose: "detail" },
      h.deps,
    );
    expect(lesson).toMatchObject({ ok: true, edition: { activityRef: "ciencia:radar" } });

    // Outros perfis e organizações.
    expect(await readAftFeed({ accessToken: "t-lider-alfa0" }, h.deps)).toEqual({
      ok: true,
      highlight: null,
    });
    expect(
      await openAftEdition(
        { accessToken: "t-colab-beta0", editionId: RADAR.id, purpose: "detail" },
        h.deps,
      ),
    ).toMatchObject({ ok: false, reason: "unlicensed" });

    // Retirada: a próxima leitura nega; a biblioteca segue a licença.
    const w = await h.cmd(
      "t-rh-alfa-000",
      "member",
      { op: "withdraw", distributionId: (d as { id: string }).id },
      2,
    );
    expect(w.ok).toBe(true);
    expect(await readAftFeed({ accessToken: "t-colab-alfa0" }, h.deps)).toEqual({
      ok: true,
      highlight: null,
    });
    expect(
      await openAftEdition(
        { accessToken: "t-colab-alfa0", editionId: RADAR.id, purpose: "detail" },
        h.deps,
      ),
    ).toMatchObject({ ok: false, reason: "withdrawn" });
    expect(
      await authorizeAftAsset(
        { accessToken: "t-colab-alfa0", editionId: RADAR.id, assetId: "radar-tabela" },
        h.deps,
      ),
    ).toMatchObject({ ok: false, reason: "withdrawn" });
    expect(
      (
        await openAftEdition(
          { accessToken: "t-colab-alfa0", editionId: RADAR.id, purpose: "library" },
          h.deps,
        )
      ).ok,
    ).toBe(true);
  });

  test("janela pelo relógio do servidor e suspensão na origem", async () => {
    const h = harness();
    await curatedAndPublished(h);
    h.setClock(T0 + 48 * H);
    expect(
      await openAftEdition(
        { accessToken: "t-colab-alfa0", editionId: RADAR.id, purpose: "detail" },
        h.deps,
      ),
    ).toMatchObject({ reason: "outside_window" });
    h.setClock(T0 + H);
    const s = await h.cmd(
      "t-ift-a-0000",
      "origin",
      { op: "suspend", editionId: RADAR.id, reason: "prazo conflitante" },
      2,
    );
    expect(s.ok).toBe(true);
    expect(
      await openAftEdition(
        { accessToken: "t-colab-alfa0", editionId: RADAR.id, purpose: "library" },
        h.deps,
      ),
    ).toMatchObject({ reason: "suspended" });
    const view = await readAftCuration({ accessToken: "t-rh-alfa-000" }, h.deps);
    expect(view.ok && view.distributions[0].state).toBe("blocked");
  });

  test("papéis: colaborador não executa curadoria; não-admin não atua como origem; RH não aprova", async () => {
    const h = harness();
    await h.cmd("t-ift-a-0000", "origin", { op: "register_aft", edition: RADAR }, 0);
    expect(
      await h.cmd("t-colab-alfa0", "member", { op: "select", editionId: RADAR.id }, 0),
    ).toMatchObject({ category: "forbidden" });
    expect(
      await h.cmd(
        "t-rh-alfa-000",
        "origin",
        { op: "approve", editionId: RADAR.id, digest: RADAR.digest, through: T0 + H },
        1,
      ),
    ).toMatchObject({ category: "forbidden" });
    expect(
      await h.cmd(
        "t-rh-alfa-000",
        "member",
        { op: "approve", editionId: RADAR.id, digest: RADAR.digest, through: T0 + H },
        1,
      ),
    ).toMatchObject({ category: "forbidden" });
    expect(await readAftCuration({ accessToken: "t-colab-alfa0" }, h.deps)).toMatchObject({
      category: "forbidden",
    });
  });

  test("sessão: sem token, inválida e sem organização são estados distintos", async () => {
    const h = harness();
    expect(await readAftFeed({}, h.deps)).toMatchObject({ category: "unauthenticated" });
    expect(await readAftFeed({ accessToken: "t-invalida-00" }, h.deps)).toMatchObject({
      category: "unauthenticated",
    });
    expect(await readAftFeed({ accessToken: "t-sem-org-000" }, h.deps)).toMatchObject({
      category: "forbidden",
    });
    const broken = harness({
      resolveMember: async () => {
        throw new Error("rede");
      },
    });
    expect(await readAftFeed({ accessToken: "t-colab-alfa0" }, broken.deps)).toMatchObject({
      category: "backend",
    });
  });

  test("licença ilegível: RH vê indisponibilidade; participante não recebe AFT", async () => {
    const h = harness();
    await curatedAndPublished(h);
    h.deps.aftLicense = async () => "unavailable";
    expect(
      await h.cmd("t-rh-alfa-000", "member", { op: "select", editionId: RADAR.id }, 2),
    ).toMatchObject({ category: "backend" });
    expect(await readAftFeed({ accessToken: "t-colab-alfa0" }, h.deps)).toEqual({
      ok: true,
      highlight: null,
    });
  });

  test("publicação concorrente: duas gravações com a mesma revisão, uma vence", async () => {
    const h = harness();
    await h.cmd("t-ift-a-0000", "origin", { op: "register_aft", edition: RADAR }, 0);
    await h.cmd(
      "t-ift-b-0000",
      "origin",
      { op: "approve", editionId: RADAR.id, digest: RADAR.digest, through: T0 + 500 * H },
      1,
    );
    await h.cmd("t-rh-alfa-000", "member", { op: "select", editionId: RADAR.id }, 0);
    const body = {
      op: "distribute",
      editionId: RADAR.id,
      digest: RADAR.digest,
      roles: ["COLABORADOR"],
      from: T0,
      until: T0 + H,
    };
    const [a, b] = await Promise.all([
      h.cmd("t-rh-alfa-000", "member", body, 1),
      h.cmd("t-rh-alfa-002", "member", body, 1),
    ]);
    expect([a.ok, b.ok].sort()).toEqual([false, true]);
    expect([a, b].find((r) => !r.ok)).toMatchObject({ category: "conflict" });
    const view = await readAftCuration({ accessToken: "t-rh-alfa-000" }, h.deps);
    expect(view.ok && view.distributions).toHaveLength(1);
  });

  test("repetição idempotente pelo mesmo requestId", async () => {
    const h = harness();
    const id = await curatedAndPublished(h);
    const rid = h.uuid();
    const a = await h.cmd(
      "t-rh-alfa-000",
      "member",
      { op: "withdraw", distributionId: id },
      2,
      rid,
    );
    const b = await h.cmd(
      "t-rh-alfa-000",
      "member",
      { op: "withdraw", distributionId: id },
      2,
      rid,
    );
    expect(b).toEqual(a);
    expect(await h.rev("t-rh-alfa-000")).toBe(3);
  });
});

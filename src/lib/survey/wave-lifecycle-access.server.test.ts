import { describe, expect, test } from "bun:test";
import {
  authorizeWaveRead,
  authorizeWaveTransition,
  handleGetWave,
  handleListWaves,
  handleTransitionWave,
  listWavesInput,
  transitionWaveInput,
  type WaveAccessDeps,
} from "./wave-lifecycle-access.server";
import { isOrgAdminRole, type MembershipResult } from "@/lib/auth/authorize.server";

// Duas organizações e papéis diferentes. Cada token resolve para UM vínculo; nenhum papel ou pack
// do payload chega ao servidor como autoridade.
//   tok-a-rh    → org A (enterprise), RH_ADMIN
//   tok-a-sst   → org A (enterprise), SST_PROFISSIONAL (vê o painel, não opera)
//   tok-a-col   → org A (enterprise), COLABORADOR (nem vê)
//   tok-a-clv   → org A (enterprise), C_LEVEL (vê, não opera)
//   tok-b-rh    → org B (school), RH_ADMIN
//   tok-orfao   → sessão válida sem vínculo a organização
const MEMBERS: Record<string, { userId: string; orgId: string; role: string }> = {
  "tok-a-rh-0000": { userId: "ua", orgId: "org-a", role: "RH_ADMIN" },
  "tok-a-sst-000": { userId: "us", orgId: "org-a", role: "SST_PROFISSIONAL" },
  "tok-a-col-000": { userId: "uc", orgId: "org-a", role: "COLABORADOR" },
  "tok-a-clv-000": { userId: "ul", orgId: "org-a", role: "C_LEVEL" },
  "tok-b-rh-0000": { userId: "ub", orgId: "org-b", role: "RH_ADMIN" },
};
const PACK_OF_ORG: Record<string, string> = { "org-a": "enterprise", "org-b": "school" };

function resolve(token: string): MembershipResult {
  if (token === "tok-orfao-000") return { ok: false, reason: "no_profile" };
  const m = MEMBERS[token];
  return m ? { ok: true, membership: m } : { ok: false, reason: "invalid_session" };
}

const deps: WaveAccessDeps = {
  async resolveMembership(t) {
    return resolve(t);
  },
  async requireAdmin(t) {
    const r = resolve(t);
    if (!r.ok) return r;
    return isOrgAdminRole(r.membership.role) ? r : { ok: false, reason: "not_admin" };
  },
  isOrgAdminRole,
  async readOrgPackId(orgId) {
    return PACK_OF_ORG[orgId] ?? null;
  },
  async rolesThatSeeWaves(packId) {
    // Mesma regra do pack real: o item "waves" lista os papéis.
    return packId === "enterprise"
      ? ["RH_ADMIN", "CHRO", "SST_PROFISSIONAL", "C_LEVEL"]
      : ["RH_ADMIN"];
  },
};

const NOW = "2026-11-29T12:00:00.000Z";
const ENTERPRISE_SEALABLE = "onda-2026-t3-perma"; // coletando → seal
const ENTERPRISE_SCHEDULED = "onda-2026-t4-viat"; // agendada → open

describe("/ondas — leitura", () => {
  test("sem sessão: demonstração somente leitura, nunca opera", async () => {
    const r = await handleListWaves({ packId: "enterprise" }, deps);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.mode).toBe("demo");
      expect(r.canOperate).toBe(false);
      expect(r.source).toBe("demo_seed");
      expect(r.waves.length).toBeGreaterThan(0);
    }
  });

  test("com sessão: o pack é o da ORGANIZAÇÃO — packId adulterado no payload não troca de setor", async () => {
    const demoEnterprise = (await handleListWaves({ packId: "enterprise" }, deps)) as {
      ok: true;
      waves: { waveId: string }[];
    };
    expect(demoEnterprise.waves.length).toBeGreaterThan(0);
    const r = await handleListWaves({ packId: "school", accessToken: "tok-a-rh-0000" }, deps);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.mode).toBe("session");
      // Pediu "school", recebeu o pack da organização A (enterprise), não o do payload.
      expect(r.waves.map((w) => w.waveId)).toEqual(demoEnterprise.waves.map((w) => w.waveId));
    }
  });

  test("a organização B (school) não recebe ondas do pack enterprise, mesmo pedindo enterprise", async () => {
    const r = await handleListWaves({ packId: "enterprise", accessToken: "tok-b-rh-0000" }, deps);
    expect(r.ok).toBe(true);
    // O pack school não tem ondas no seed; a lista vazia prova que o payload não escolheu o setor.
    if (r.ok) expect(r.waves).toEqual([]);
  });

  test("papéis do pack veem; só o admin opera", async () => {
    const rh = await handleListWaves({ packId: "x", accessToken: "tok-a-rh-0000" }, deps);
    const sst = await handleListWaves({ packId: "x", accessToken: "tok-a-sst-000" }, deps);
    const clv = await handleListWaves({ packId: "x", accessToken: "tok-a-clv-000" }, deps);
    expect(rh.ok && rh.canOperate).toBe(true);
    expect(sst.ok && !sst.canOperate).toBe(true);
    expect(clv.ok && !clv.canOperate).toBe(true);
  });

  test("colaborador, sessão inválida e conta sem vínculo são recusados, com motivo", async () => {
    expect(
      await handleListWaves({ packId: "enterprise", accessToken: "tok-a-col-000" }, deps),
    ).toEqual({
      ok: false,
      reason: "Seu papel não tem acesso ao painel de ondas.",
    });
    const bad = await handleListWaves({ packId: "enterprise", accessToken: "tok-forjado-0" }, deps);
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.reason).toContain("Sessão inválida");
    const orfao = await handleListWaves(
      { packId: "enterprise", accessToken: "tok-orfao-000" },
      deps,
    );
    expect(orfao.ok).toBe(false);
    if (!orfao.ok) expect(orfao.reason).toContain("não está vinculada");
  });

  test("token inválido NÃO cai em demonstração (não há fallback silencioso)", async () => {
    const r = await handleListWaves({ packId: "enterprise", accessToken: "tok-forjado-0" }, deps);
    expect(r.ok).toBe(false);
  });

  test("getWave: onda de outro pack é tratada como inexistente para a sessão", async () => {
    const own = await handleGetWave(
      { waveId: ENTERPRISE_SEALABLE, accessToken: "tok-a-rh-0000" },
      deps,
    );
    expect(own.ok && own.summary?.waveId).toBe(ENTERPRISE_SEALABLE);
    const cross = await handleGetWave(
      { waveId: ENTERPRISE_SEALABLE, accessToken: "tok-b-rh-0000" },
      deps,
    );
    expect(cross).toEqual({ ok: true, summary: null });
    const colab = await handleGetWave(
      { waveId: ENTERPRISE_SEALABLE, accessToken: "tok-a-col-000" },
      deps,
    );
    expect(colab.ok).toBe(false);
  });
});

describe("/ondas — transição (a parte que escreve)", () => {
  test("sem sessão: recusada, mesmo com papel de RH no payload", async () => {
    const tampered = {
      waveId: ENTERPRISE_SCHEDULED,
      action: "open",
      actorRole: "RH_ADMIN",
    } as never;
    const r = await handleTransitionWave(tampered, deps, NOW);
    expect(r).toEqual({
      ok: false,
      reason: "Entre com a conta da sua organização para operar as ondas.",
    });
  });

  test("sem token o schema aceita e o handler recusa com motivo (nada de erro de validação cru)", async () => {
    const parsed = transitionWaveInput.parse({
      waveId: ENTERPRISE_SCHEDULED,
      action: "open",
      actorRole: "RH_ADMIN",
    });
    expect(parsed.accessToken).toBeUndefined();
    expect((await handleTransitionWave(parsed, deps, NOW)).ok).toBe(false);
  });

  test("o schema descarta `actorRole` e `orgId` do payload — não há por onde o cliente impor papel", () => {
    const parsed = transitionWaveInput.parse({
      waveId: ENTERPRISE_SCHEDULED,
      action: "open",
      accessToken: "tok-a-rh-0000",
      actorRole: "CHRO",
      orgId: "org-b",
    });
    expect(Object.keys(parsed).sort()).toEqual(["accessToken", "action", "waveId"]);
    expect(
      listWavesInput.parse({ packId: "enterprise", orgId: "org-b", role: "RH_ADMIN" }),
    ).toEqual({ packId: "enterprise" });
  });

  test("a trilha registra o papel do VÍNCULO, não o do payload adulterado", async () => {
    const tampered = {
      waveId: ENTERPRISE_SCHEDULED,
      action: "open",
      accessToken: "tok-a-rh-0000",
      actorRole: "ROOT_FALSO",
    } as never;
    const r = await handleTransitionWave(tampered, deps, NOW);
    expect(r.ok).toBe(true);
    if (r.ok) {
      const last = r.summary.events[r.summary.events.length - 1]!;
      expect(last.actorRole).toBe("RH_ADMIN");
      expect(last.actorRole).not.toBe("ROOT_FALSO");
      expect(r.summary.events.some((e) => e.actorRole === "ROOT_FALSO")).toBe(false);
    }
  });

  test("papéis que só leem (SST, C-Level) e colaborador não operam", async () => {
    for (const tok of ["tok-a-sst-000", "tok-a-clv-000", "tok-a-col-000"]) {
      const r = await handleTransitionWave(
        { waveId: ENTERPRISE_SCHEDULED, action: "open", accessToken: tok },
        deps,
        NOW,
      );
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.reason).toContain("permissão de administrador");
    }
  });

  test("admin da organização B não opera onda da organização A (e não descobre se ela existe)", async () => {
    const cross = await handleTransitionWave(
      { waveId: ENTERPRISE_SCHEDULED, action: "open", accessToken: "tok-b-rh-0000" },
      deps,
      NOW,
    );
    const ghost = await handleTransitionWave(
      { waveId: "onda-que-nao-existe", action: "open", accessToken: "tok-b-rh-0000" },
      deps,
      NOW,
    );
    expect(cross).toEqual({ ok: false, reason: "Onda não encontrada." });
    expect(ghost).toEqual(cross); // mesma resposta: sem oráculo de existência entre organizações
  });

  test("sessão inválida e conta sem vínculo não operam", async () => {
    for (const tok of ["tok-forjado-0", "tok-orfao-000"]) {
      const r = await handleTransitionWave(
        { waveId: ENTERPRISE_SCHEDULED, action: "open", accessToken: tok },
        deps,
        NOW,
      );
      expect(r.ok).toBe(false);
    }
  });

  test("o admin legítimo da organização A opera a onda da organização A", async () => {
    const r = await handleTransitionWave(
      { waveId: ENTERPRISE_SCHEDULED, action: "open", accessToken: "tok-a-rh-0000" },
      deps,
      NOW,
    );
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.summary.status).toBe("collecting");
  });
});

describe("autorizadores puros", () => {
  test("authorizeWaveTransition não aceita onda de outro pack nem sem token", async () => {
    expect(await authorizeWaveTransition({ waveId: ENTERPRISE_SCHEDULED }, deps)).toEqual({
      ok: false,
      reason: "session_required",
    });
    expect(
      await authorizeWaveTransition(
        { waveId: ENTERPRISE_SCHEDULED, accessToken: "tok-b-rh-0000" },
        deps,
      ),
    ).toEqual({
      ok: false,
      reason: "wave_not_in_pack",
    });
  });

  test("pack da organização indisponível → recusa, nunca cai no pack do payload", async () => {
    const semPack: WaveAccessDeps = { ...deps, readOrgPackId: async () => null };
    expect(
      await authorizeWaveRead(
        { accessToken: "tok-a-rh-0000", requestedPackId: "enterprise" },
        semPack,
      ),
    ).toEqual({
      ok: false,
      reason: "pack_unavailable",
    });
  });

  test("pack sem o item 'waves' só deixa o admin da organização ver", async () => {
    const semItem: WaveAccessDeps = { ...deps, rolesThatSeeWaves: async () => null };
    const rh = await authorizeWaveRead(
      { accessToken: "tok-a-rh-0000", requestedPackId: null },
      semItem,
    );
    const sst = await authorizeWaveRead(
      { accessToken: "tok-a-sst-000", requestedPackId: null },
      semItem,
    );
    expect(rh.ok).toBe(true);
    expect(sst).toEqual({ ok: false, reason: "role_not_allowed" });
  });
});

// Testes de autorização da curadoria AFT (proposta §4). Organizações e pessoas sintéticas.
import { beforeEach, describe, expect, test } from "bun:test";
import {
  applyCommand,
  curationView,
  decideAccess,
  editionStatus,
  emptyAftState,
  feedHighlight,
  participantView,
  type Actor,
  type AftPolicy,
  type AftState,
  type Command,
  type CommandResult,
} from "./aft-curation";

const H = 3_600_000;
const T0 = 1_000 * H;
const policy: AftPolicy = {
  distributorRoles: new Set(["RH_ADMIN"]),
  authorRoles: new Set(["LIDER_EQUIPE"]),
  reviewerRoles: new Set(["SST_PROFISSIONAL"]),
};
const IFT: Actor = { kind: "origin", userId: "u-ift" };
const IFT2: Actor = { kind: "origin", userId: "u-ift-2" };
const m = (userId: string, orgId: string, role: string): Actor => ({
  kind: "member",
  userId,
  orgId,
  role,
});
const RH_A = m("u-rh-a", "org-alfa", "RH_ADMIN");
const RH_A2 = m("u-rh-a2", "org-alfa", "RH_ADMIN");
const RH_B = m("u-rh-b", "org-beta", "RH_ADMIN");
const COLAB_A = { userId: "u-c-a", orgId: "org-alfa", role: "COLABORADOR" };
const LIDER_A = { userId: "u-l-a", orgId: "org-alfa", role: "LIDER_EQUIPE" };
const COLAB_B = { userId: "u-c-b", orgId: "org-beta", role: "COLABORADOR" };
const AUTHOR_A = m("u-autor", "org-alfa", "LIDER_EQUIPE");
const SST_A = m("u-sst", "org-alfa", "SST_PROFISSIONAL");
const BOTH_A = m("u-autor", "org-alfa", "SST_PROFISSIONAL"); // mesma pessoa do autor, outro papel
const FLORENCIA: Actor = { kind: "system", id: "florencia" };

const licensed = new Set(["org-alfa"]);
let s: AftState;
let seq = 0;
function run(
  actor: Actor,
  command: Command,
  now = T0,
  expected?: number,
  requestId?: string,
): CommandResult {
  const scope =
    command.op === "register_aft"
      ? "catalog"
      : command.op === "approve" || command.op === "suspend"
        ? s.editions[command.editionId]?.origin.kind === "org"
          ? `org:${(s.editions[command.editionId].origin as { orgId: string }).orgId}`
          : "catalog"
        : actor.kind === "member"
          ? `org:${actor.orgId}`
          : "catalog";
  const facts = {
    now,
    capabilityEnabled: true,
    aftLicensed: actor.kind === "member" ? licensed.has(actor.orgId) : false,
  };
  return applyCommand(
    s,
    policy,
    actor,
    {
      requestId: requestId ?? `r${++seq}`,
      expectedRevision: expected ?? s.revisions[scope] ?? 0,
      command,
    },
    facts,
  );
}
const facts = (viewer: { orgId: string }, now = T0 + H, capabilityEnabled = true) => ({
  now,
  capabilityEnabled,
  aftLicensed: licensed.has(viewer.orgId),
});
const access = (
  viewer: typeof COLAB_A,
  id: string,
  purpose: Parameters<typeof decideAccess>[4],
  now = T0 + H,
  asset?: string,
) => decideAccess(s, policy, viewer, id, purpose, facts(viewer, now), asset);
const reason = (r: ReturnType<typeof decideAccess>) => (r.ok ? "ok" : r.reason);

const RADAR = {
  id: "aft-radar-v1",
  activityRef: "ciencia:radar",
  version: 1,
  digest: "d-radar-1",
  format: "text" as const,
  title: "Radar de atenção",
  summary: "Compare intervalos de atendimento.",
  assets: ["radar-tabela"],
  editorial: { notes: "Parecer IFT reservado", answerKey: "lotes de 5" },
};
function approvedRadar() {
  expect(run(IFT, { op: "register_aft", edition: RADAR }).ok).toBe(true);
  expect(
    run(IFT2, { op: "approve", editionId: RADAR.id, digest: RADAR.digest, through: T0 + 100 * H })
      .ok,
  ).toBe(true);
}
function published(from = T0, until = T0 + 10 * H, roles = ["COLABORADOR"]) {
  approvedRadar();
  expect(run(RH_A, { op: "select", editionId: RADAR.id }).ok).toBe(true);
  const r = run(RH_A, {
    op: "distribute",
    editionId: RADAR.id,
    digest: RADAR.digest,
    roles,
    from,
    until,
  });
  expect(r.ok).toBe(true);
  return (r as { id: string }).id;
}

beforeEach(() => {
  s = emptyAftState();
  seq = 0;
});

describe("seleção", () => {
  test("S1 aprovada pelo IFT sem distribuição do RH: fora do feed, biblioteca segue a licença", () => {
    approvedRadar();
    expect(reason(access(COLAB_A, RADAR.id, "feed"))).toBe("not_found");
    expect(feedHighlight(s, policy, COLAB_A, facts(COLAB_A))).toBeNull();
    expect(reason(access(COLAB_A, RADAR.id, "library"))).toBe("ok");
    expect(reason(access(COLAB_B, RADAR.id, "library"))).toBe("unlicensed");
  });
  test("S2 colaborador, liderança e SST não selecionam nem distribuem", () => {
    approvedRadar();
    for (const who of [m("u1", "org-alfa", "COLABORADOR"), AUTHOR_A, SST_A]) {
      const r = run(who, { op: "select", editionId: RADAR.id });
      expect(r.ok ? "ok" : r.code).toBe("forbidden");
    }
  });
  test("S3/S4 RH da Beta não alcança a Alfa e sem licença não seleciona", () => {
    approvedRadar();
    // A organização vem do ator (sessão); não existe campo de organização no comando.
    const r = run(RH_B, { op: "select", editionId: RADAR.id, orgId: "org-alfa" } as Command);
    expect(r.ok ? "ok" : r.code).toBe("forbidden");
    expect(s.selections["org-alfa"]).toBeUndefined();
  });
  test("S5 hash diferente do revisado gera conflito", () => {
    approvedRadar();
    run(RH_A, { op: "select", editionId: RADAR.id });
    const r = run(RH_A, {
      op: "distribute",
      editionId: RADAR.id,
      digest: "outro",
      roles: ["COLABORADOR"],
      from: T0,
      until: T0 + H,
    });
    expect(r.ok ? "ok" : r.code).toBe("conflict");
  });
  test("RH não aprova catálogo AFT; aprovação não publica", () => {
    run(IFT, { op: "register_aft", edition: RADAR });
    const r = run(RH_A, {
      op: "approve",
      editionId: RADAR.id,
      digest: RADAR.digest,
      through: T0 + H,
    });
    expect(r.ok ? "ok" : r.code).toBe("forbidden");
    expect(editionStatus(s, RADAR.id, T0)).toBe("review");
  });
});

describe("dupla revisão", () => {
  const INTERNAL = {
    ...RADAR,
    id: "alfa-turno-v1",
    activityRef: "interno:turno",
    digest: "d-turno-1",
    editorial: { notes: "comentário do revisor" },
  };
  test("D1 autor não aprova a própria edição; IFT não aprova sozinho o que registrou", () => {
    run(IFT, { op: "register_aft", edition: RADAR });
    const self = run(IFT, {
      op: "approve",
      editionId: RADAR.id,
      digest: RADAR.digest,
      through: T0 + H,
    });
    expect(self.ok ? "ok" : self.code).toBe("forbidden");
    run(AUTHOR_A, { op: "submit_internal", edition: INTERNAL });
    const own = run(AUTHOR_A, {
      op: "approve",
      editionId: INTERNAL.id,
      digest: INTERNAL.digest,
      through: T0 + H,
    });
    expect(own.ok ? "ok" : own.code).toBe("forbidden");
  });
  test("D2 a mesma pessoa com papel de revisor continua bloqueada", () => {
    run(AUTHOR_A, { op: "submit_internal", edition: INTERNAL });
    const r = run(BOTH_A, {
      op: "approve",
      editionId: INTERNAL.id,
      digest: INTERNAL.digest,
      through: T0 + H,
    });
    expect(r.ok ? "ok" : r.code).toBe("forbidden");
    expect(
      run(SST_A, {
        op: "approve",
        editionId: INTERNAL.id,
        digest: INTERNAL.digest,
        through: T0 + H,
      }).ok,
    ).toBe(true);
    expect(editionStatus(s, INTERNAL.id, T0)).toBe("approved");
  });
  test("D3 aprovação presa ao hash: nova versão não herda", () => {
    run(AUTHOR_A, { op: "submit_internal", edition: INTERNAL });
    run(SST_A, { op: "approve", editionId: INTERNAL.id, digest: INTERNAL.digest, through: T0 + H });
    run(AUTHOR_A, {
      op: "submit_internal",
      edition: { ...INTERNAL, id: "alfa-turno-v2", version: 2, digest: "d-turno-2" },
    });
    expect(editionStatus(s, "alfa-turno-v2", T0)).toBe("review");
    const stale = run(SST_A, {
      op: "approve",
      editionId: "alfa-turno-v2",
      digest: INTERNAL.digest,
      through: T0 + H,
    });
    expect(stale.ok ? "ok" : stale.code).toBe("conflict");
  });
  test("D4 FlorêncIA e processos automáticos não aprovam nem publicam", () => {
    approvedRadar();
    for (const c of [
      { op: "approve", editionId: RADAR.id, digest: RADAR.digest, through: T0 + H },
      { op: "select", editionId: RADAR.id },
    ] as Command[]) {
      const r = run(FLORENCIA, c);
      expect(r.ok ? "ok" : r.code).toBe("forbidden");
    }
  });
  test("D5 material interno sem revisão não é distribuível; revisão não publica", () => {
    run(AUTHOR_A, { op: "submit_internal", edition: INTERNAL });
    const early = run(RH_A, { op: "select", editionId: INTERNAL.id });
    expect(early.ok ? "ok" : early.code).toBe("conflict");
    run(SST_A, {
      op: "approve",
      editionId: INTERNAL.id,
      digest: INTERNAL.digest,
      through: T0 + 100 * H,
    });
    expect(reason(access(COLAB_A, INTERNAL.id, "feed"))).toBe("not_found");
    expect(reason(access(COLAB_A, INTERNAL.id, "library"))).toBe("not_found");
  });
  test("envio interno desligado quando a política não tem papel de autor", () => {
    const r = applyCommand(
      s,
      { ...policy, authorRoles: new Set() },
      AUTHOR_A,
      {
        requestId: "x",
        expectedRevision: 0,
        command: { op: "submit_internal", edition: INTERNAL },
      },
      { now: T0, capabilityEnabled: true, aftLicensed: true },
    );
    expect(r.ok ? "ok" : r.code).toBe("forbidden");
  });
});

describe("janela de publicação", () => {
  test("W1/W3 início inclusivo, fim exclusivo, agendamento futuro invisível", () => {
    published(T0 + 2 * H, T0 + 4 * H);
    const at = (t: number) => reason(access(COLAB_A, RADAR.id, "feed", t));
    expect([at(T0 + 2 * H - 1), at(T0 + 2 * H), at(T0 + 4 * H - 1), at(T0 + 4 * H)]).toEqual([
      "outside_window",
      "ok",
      "ok",
      "outside_window",
    ]);
  });
  test("W2 revisão vencida prevalece sobre distribuição ativa", () => {
    published(T0, T0 + 1000 * H);
    expect(reason(access(COLAB_A, RADAR.id, "feed", T0 + 100 * H))).toBe("expired");
    expect(reason(access(COLAB_A, RADAR.id, "library", T0 + 100 * H))).toBe("expired");
  });
  test("público por papel: liderança fora do público não recebe", () => {
    published();
    expect(reason(access(LIDER_A, RADAR.id, "feed"))).toBe("not_in_audience");
  });
  test("janela inválida é recusada", () => {
    approvedRadar();
    run(RH_A, { op: "select", editionId: RADAR.id });
    const r = run(RH_A, {
      op: "distribute",
      editionId: RADAR.id,
      digest: RADAR.digest,
      roles: ["COLABORADOR"],
      from: T0,
      until: T0,
    });
    expect(r.ok ? "ok" : r.code).toBe("invalid");
  });
});

describe("retirada", () => {
  test("R1 retirada corta feed, detalhe e mídia; catálogo licenciado segue na biblioteca", () => {
    const id = published();
    expect(reason(access(COLAB_A, RADAR.id, "detail"))).toBe("ok");
    expect(run(RH_A, { op: "withdraw", distributionId: id }).ok).toBe(true);
    for (const p of ["feed", "detail"] as const)
      expect(reason(access(COLAB_A, RADAR.id, p))).toBe("withdrawn");
    expect(reason(access(COLAB_A, RADAR.id, "media", T0 + H, "radar-tabela"))).toBe("withdrawn");
    expect(reason(access(COLAB_A, RADAR.id, "library"))).toBe("ok");
    expect(
      curationView(s, "org-alfa", { now: T0 + H, aftLicensed: true }).distributions[0].state,
    ).toBe("withdrawn");
  });
  test("R2 retirada repetida com o mesmo pedido devolve o mesmo resultado", () => {
    const id = published();
    const rev = s.revisions["org:org-alfa"];
    const a = run(RH_A, { op: "withdraw", distributionId: id }, T0, rev, "w-1");
    const b = run(RH_A, { op: "withdraw", distributionId: id }, T0, rev, "w-1");
    expect(b).toEqual(a);
  });
  test("R3 retirada com revisão desatualizada gera conflito", () => {
    const id = published();
    const r = run(RH_A, { op: "withdraw", distributionId: id }, T0, 0);
    expect(r.ok ? "ok" : r.code).toBe("conflict");
  });
  test("RH da Beta não retira publicação da Alfa", () => {
    const id = published();
    const r = run(RH_B, { op: "withdraw", distributionId: id });
    expect(r.ok ? "ok" : r.code).toBe("not_found");
  });
});

describe("suspensão na origem", () => {
  test("O1 suspensão do IFT nega todas as finalidades, inclusive biblioteca", () => {
    published();
    expect(run(IFT, { op: "suspend", editionId: RADAR.id, reason: "data conflitante" }).ok).toBe(
      true,
    );
    for (const p of ["feed", "detail", "library"] as const)
      expect(reason(access(COLAB_A, RADAR.id, p))).toBe("suspended");
    expect(feedHighlight(s, policy, COLAB_A, facts(COLAB_A))).toBeNull();
    expect(
      curationView(s, "org-alfa", { now: T0 + H, aftLicensed: true }).distributions[0].state,
    ).toBe("blocked");
  });
  test("O2 suspensão prevalece sobre agendamento futuro", () => {
    published(T0 + 5 * H, T0 + 9 * H);
    run(IFT, { op: "suspend", editionId: RADAR.id, reason: "revisão" });
    expect(reason(access(COLAB_A, RADAR.id, "feed", T0 + 6 * H))).toBe("suspended");
  });
  test("O3 RH não suspende nem reaprova o catálogo AFT", () => {
    approvedRadar();
    const r = run(RH_A, { op: "suspend", editionId: RADAR.id, reason: "x" });
    expect(r.ok ? "ok" : r.code).toBe("forbidden");
    run(IFT, { op: "suspend", editionId: RADAR.id, reason: "y" });
    const again = run(IFT2, {
      op: "approve",
      editionId: RADAR.id,
      digest: RADAR.digest,
      through: T0 + 100 * H,
    });
    expect(again.ok ? "ok" : again.code).toBe("conflict");
  });
});

describe("acesso direto", () => {
  const PRIV = {
    ...RADAR,
    id: "alfa-priv-v1",
    digest: "d-priv",
    assets: ["slide-1"],
    editorial: { notes: "reservado" },
  };
  function privatePublished() {
    run(AUTHOR_A, { op: "submit_internal", edition: PRIV });
    run(SST_A, { op: "approve", editionId: PRIV.id, digest: PRIV.digest, through: T0 + 100 * H });
    run(RH_A, { op: "select", editionId: PRIV.id });
    return run(RH_A, {
      op: "distribute",
      editionId: PRIV.id,
      digest: PRIV.digest,
      roles: ["COLABORADOR"],
      from: T0,
      until: T0 + 10 * H,
    });
  }
  test("A1 Beta pedindo ID privado da Alfa recebe o mesmo que inexistente", () => {
    privatePublished();
    for (const p of ["feed", "detail", "library", "media", "reviewer_preview"] as const) {
      expect(reason(access(COLAB_B, PRIV.id, p, T0 + H, "slide-1"))).toBe("not_found");
      expect(reason(access(COLAB_B, "inexistente", p, T0 + H, "slide-1"))).toBe("not_found");
    }
    const r = run(RH_B, { op: "select", editionId: PRIV.id });
    expect(r.ok ? "ok" : r.code).toBe("not_found");
  });
  test("A1b rascunho privado da Alfa não vaza estado nem prévia para a Beta", () => {
    run(AUTHOR_A, {
      op: "submit_internal",
      edition: { ...PRIV, id: "alfa-rascunho", digest: "d-r" },
    });
    const sstBeta = { userId: "u-sst-b", orgId: "org-beta", role: "SST_PROFISSIONAL" };
    expect(reason(access(sstBeta, "alfa-rascunho", "reviewer_preview"))).toBe("not_found");
    expect(reason(access(COLAB_B, "alfa-rascunho", "detail"))).toBe("not_found");
    const sstBetaActor = m("u-sst-b", "org-beta", "SST_PROFISSIONAL");
    const r = applyCommand(
      s,
      policy,
      sstBetaActor,
      {
        requestId: "b1",
        expectedRevision: s.revisions["org:org-alfa"] ?? 0,
        command: { op: "approve", editionId: "alfa-rascunho", digest: "d-r", through: T0 + H },
      },
      { now: T0, capabilityEnabled: true, aftLicensed: false },
    );
    expect(r.ok ? "ok" : r.code).toBe("not_found");
  });
  test("A2 mídia e anexos revalidam por pedido; anexo desconhecido é inexistente", () => {
    const d = privatePublished() as { id: string };
    expect(reason(access(COLAB_A, PRIV.id, "media", T0 + H, "slide-1"))).toBe("ok");
    expect(reason(access(COLAB_A, PRIV.id, "media", T0 + H, "../outro"))).toBe("not_found");
    run(RH_A, { op: "withdraw", distributionId: d.id });
    expect(reason(access(COLAB_A, PRIV.id, "media", T0 + H, "slide-1"))).toBe("withdrawn");
    expect(reason(access(COLAB_A, PRIV.id, "library"))).toBe("withdrawn");
  });
  test("A3 aula já aberta: a leitura seguinte nega após suspensão", () => {
    published();
    expect(reason(access(COLAB_A, RADAR.id, "detail"))).toBe("ok");
    run(IFT, { op: "suspend", editionId: RADAR.id, reason: "erro" });
    expect(reason(access(COLAB_A, RADAR.id, "detail"))).toBe("suspended");
  });
  test("A4 projeção do participante sem notas, gabarito, autoria ou hash", () => {
    published();
    const view = feedHighlight(s, policy, COLAB_A, facts(COLAB_A));
    const json = JSON.stringify(view);
    expect(view?.edition.title).toBe("Radar de atenção");
    for (const secret of ["Parecer IFT reservado", "lotes de 5", "u-ift", "d-radar-1"])
      expect(json).not.toContain(secret);
    expect(Object.keys(participantView(s.editions[RADAR.id])).sort()).toEqual([
      "activityRef",
      "format",
      "id",
      "origin",
      "summary",
      "title",
      "version",
    ]);
  });
  test("A5 capacidade desligada é 'disabled', distinto de vazio", () => {
    published();
    expect(
      reason(decideAccess(s, policy, COLAB_A, RADAR.id, "feed", facts(COLAB_A, T0 + H, false))),
    ).toBe("disabled");
    const r = applyCommand(
      s,
      policy,
      RH_A,
      { requestId: "z", expectedRevision: 0, command: { op: "select", editionId: RADAR.id } },
      { now: T0, capabilityEnabled: false, aftLicensed: true },
    );
    expect(r.ok ? "ok" : r.code).toBe("disabled");
  });
  test("prévia do revisor só para material interno e papel revisor da mesma organização", () => {
    run(AUTHOR_A, { op: "submit_internal", edition: PRIV });
    const sst = { userId: "u-sst", orgId: "org-alfa", role: "SST_PROFISSIONAL" };
    expect(reason(access(sst, PRIV.id, "reviewer_preview"))).toBe("ok");
    expect(reason(access(COLAB_A, PRIV.id, "reviewer_preview"))).toBe("not_found");
    expect(reason(access(COLAB_A, PRIV.id, "detail"))).toBe("not_approved");
  });
});

describe("publicação concorrente", () => {
  test("C1 dois RH com a mesma revisão esperada: um vence, o outro conflita", () => {
    approvedRadar();
    run(RH_A, { op: "select", editionId: RADAR.id });
    const rev = s.revisions["org:org-alfa"];
    const cmd: Command = {
      op: "distribute",
      editionId: RADAR.id,
      digest: RADAR.digest,
      roles: ["COLABORADOR"],
      from: T0,
      until: T0 + H,
    };
    expect(run(RH_A, cmd, T0, rev).ok).toBe(true);
    const second = run(RH_A2, cmd, T0, rev);
    expect(second.ok ? "ok" : second.code).toBe("conflict");
    expect(s.distributions).toHaveLength(1);
  });
  test("C2 mesmo pedido com outro corpo conflita; mesmo corpo devolve o mesmo resultado", () => {
    approvedRadar();
    const rev = s.revisions["org:org-alfa"] ?? 0;
    const a = run(RH_A, { op: "select", editionId: RADAR.id }, T0, rev, "k1");
    expect(run(RH_A, { op: "select", editionId: RADAR.id }, T0, rev, "k1")).toEqual(a);
    const other = run(RH_A, { op: "select", editionId: "x" }, T0, rev, "k1");
    expect(other.ok ? "ok" : other.code).toBe("conflict");
  });
  test("C3 suspensão antes do commit da publicação faz a publicação perder", () => {
    approvedRadar();
    run(RH_A, { op: "select", editionId: RADAR.id });
    const rev = s.revisions["org:org-alfa"];
    run(IFT, { op: "suspend", editionId: RADAR.id, reason: "erro crítico" });
    const r = run(
      RH_A,
      {
        op: "distribute",
        editionId: RADAR.id,
        digest: RADAR.digest,
        roles: ["COLABORADOR"],
        from: T0,
        until: T0 + H,
      },
      T0,
      rev,
    );
    expect(r.ok ? "ok" : r.code).toBe("conflict");
    expect(s.distributions).toHaveLength(0);
  });
});

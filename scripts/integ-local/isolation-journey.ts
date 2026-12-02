// Isolamento da empresa RECÉM-ATIVADA, na camada que entrega os dados (server functions por HTTP), na pilha
// descartável (loopback, dados sintéticos). Toda recusa tem um CONTROLE: a mesma função devolve o dado para quem
// pode, para a recusa não passar por falha genérica (função quebrada, módulo desligado, entrada inválida).
// Pré-requisitos: pilha no ar, app na 8094 e `mo2-journey` já executada (Alfa com plano, onda e ação).
// Uso: bun --no-env-file scripts/integ-local/isolation-journey.ts
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { randomBytes, randomUUID } from "node:crypto";

const here = import.meta.dir;
const repo = join(here, "..", "..");
const g = Bun.spawnSync(["sh", join(here, "guard.sh")]);
if (g.exitCode !== 0) throw new Error(g.stdout.toString());
const keys = Object.fromEntries(
  readFileSync(join(here, ".env.integ"), "utf8")
    .trim()
    .split(/\r?\n/)
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);
const API = "http://127.0.0.1:57921";
const origin = "http://localhost:8094";
const PASSWORD = "Synthetic-local-only-2026!";
const CYCLE = "2026-T4";
process.chdir(repo);
const { createClient } = await import(Bun.resolveSync("@supabase/supabase-js", repo));
const { toJSONAsync, fromCrossJSON } = await import(Bun.resolveSync("seroval", repo));

let failures = 0;
const check = (id: string, papel: string, acao: string, ok: boolean, obs = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"} ${id} · ${papel} · ${acao}${obs ? " · " + obs : ""}`);
};

const mods = new Map<string, string>();
async function call(file: string, name: string, data: unknown): Promise<any> {
  if (!mods.has(file)) {
    const r = await fetch(`${origin}/src/lib/api/${file}.functions.ts`);
    if (!r.ok) throw new Error("app indisponível em 8094");
    mods.set(file, await r.text());
  }
  const src = mods.get(file)!;
  const id = new RegExp(`export const ${name} = [^\\n]+createClientRpc\\("([^"]+)"`).exec(src)?.[1];
  if (!id) throw new Error("server fn ausente: " + name);
  const isGet = new RegExp(`export const ${name} = createServerFn\\(\\{\\s*method:\\s*"GET"`).test(
    src,
  );
  const payload = JSON.stringify(await toJSONAsync({ data }));
  const headers = {
    "content-type": "application/json",
    accept: "application/json",
    "x-tsr-serverFn": "true",
    origin,
  };
  const r = isGet
    ? await fetch(`${origin}/_serverFn/${id}?payload=${encodeURIComponent(payload)}`, {
        method: "GET",
        headers,
      })
    : await fetch(`${origin}/_serverFn/${id}`, { method: "POST", headers, body: payload });
  let value: any = null;
  try {
    const json = await r.json();
    value = r.headers.has("x-tss-serialized") ? fromCrossJSON(json, {}) : json;
    value = value?.result ?? value;
  } catch {
    /* corpo vazio */
  }
  if (value instanceof Error) return { threw: value.message.slice(0, 120) };
  return value;
}
const text = (v: unknown) => JSON.stringify(v ?? null);
const brief = (v: unknown) => text(v).slice(0, 140);

const admin = createClient(API, keys.SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
async function login(email: string) {
  const c = createClient(API, keys.ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await c.auth.signInWithPassword({ email, password: PASSWORD });
  if (error || !data.session) throw new Error("login sintético falhou: " + email.split("@")[0]);
  return { accessToken: data.session.access_token, userId: data.user!.id as string };
}
async function person(email: string) {
  const { error } = await admin.auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: true,
  });
  if (error && !/already|registered/i.test(error.message))
    throw new Error("conta sintética não criada");
  return login(email);
}

const platform = await login("platform@integ.test");
const rhA = await login("rh.alfa@integ.test");
const colabA = await login("colab.alfa@integ.test");
const orgA = (await admin.from("organizations").select("id").eq("slug", "mo2-alfa").single()).data
  .id as string;

// ── Ativação da empresa Delta pelas mesmas server functions das telas ────────
const RUN = randomBytes(2).toString("hex");
const orgRow = await admin
  .from("organizations")
  .insert({
    name: `Empresa Fictícia Delta ${RUN}`,
    slug: `delta-${RUN}`,
    pack_id: "enterprise",
    plan: "pilot",
  })
  .select("id")
  .single();
if (orgRow.error) throw new Error("empresa sintética não criada");
const orgD = orgRow.data.id as string;
const rhD = await person(`rh.delta.${RUN}@integ.test`);
const firstToken = randomBytes(32).toString("hex");
const issued = await call("first-admin", "issueFirstAdminFn", {
  accessToken: platform.accessToken,
  organizationId: orgD,
  email: `rh.delta.${RUN}@integ.test`,
  requestId: randomUUID(),
  token: firstToken,
});
const accepted = await call("first-admin", "acceptFirstAdminFn", {
  accessToken: rhD.accessToken,
  token: firstToken,
});
const profile = (await admin.from("profiles").select("org_id,role").eq("id", rhD.userId).single())
  .data;
check(
  "N1",
  "plataforma → RH Delta",
  "empresa recém-ativada com o primeiro RH vinculado só a ela",
  issued?.ok === true &&
    accepted?.ok === true &&
    profile?.org_id === orgD &&
    profile?.role === "RH_ADMIN",
  brief({ issued: issued?.ok, accepted: accepted?.ok, role: profile?.role }),
);
const reused = await call("first-admin", "acceptFirstAdminFn", {
  accessToken: rhA.accessToken,
  token: firstToken,
});
const alfaOwn = (await admin.from("profiles").select("org_id").eq("id", rhA.userId).single()).data;
check(
  "I0",
  "RH Alfa",
  "não reutiliza o convite de primeiro administrador da Delta e continua vinculado à Alfa",
  reused?.ok === false && alfaOwn?.org_id === orgA,
  brief(reused),
);
for (const module of ["Q1", "Q2"] as const) {
  const r = await call("module-access", "changeModuleFn", {
    accessToken: platform.accessToken,
    organizationId: orgD,
    module,
    enabled: true,
    expectedRevision: 0,
    requestId: randomUUID(),
  });
  check(
    "N2",
    "plataforma",
    `Delta ${module} habilitado`,
    !!r && r.ok !== false && !r.error && !r.threw,
    brief(r),
  );
}
const members: Record<string, { accessToken: string; userId: string }> = {};
for (const [who, role] of [
  ["colab", "COLABORADOR"],
  ["lider", "LIDER_EQUIPE"],
] as const) {
  const email = `${who}.delta.${RUN}@integ.test`;
  members[who] = await person(email);
  const inv = await call("member-invite", "createMemberInviteLink", {
    accessToken: rhD.accessToken,
    email,
    role,
  });
  const acc = await call("member-invite", "submitMemberInviteAcceptance", {
    accessToken: members[who].accessToken,
    token: inv?.token,
  });
  check(
    "N3",
    "RH Delta → " + role,
    "convite e aceite na empresa nova",
    acc?.ok === true && acc.orgId === orgD && acc.role === role,
    brief(acc),
  );
}
const colabD = members.colab!;
const liderD = members.lider!;

// ── Dados da Alfa usados como alvo ───────────────────────────────────────────
const alfaInviteEmail = `alvo.${RUN}@integ.test`;
const alfaInvite = await call("member-invite", "createMemberInviteLink", {
  accessToken: rhA.accessToken,
  email: alfaInviteEmail,
  role: "COLABORADOR",
});
const alfaQ1 = await call("q1-preparation", "readQ1Preparation", {
  accessToken: rhA.accessToken,
  cycle: CYCLE,
});
const alfaLoop = await call("ivo-action-loop", "loadFibtActionLoopFn", {
  accessToken: rhA.accessToken,
});
const alfaPlan = (alfaLoop?.plans ?? [])[0];
const alfaItem = alfaPlan?.actions?.[0];
const alfaWave = (
  await admin.from("waves").select("id").eq("org_id", orgA).eq("label", "MO2").single()
).data.id as string;
const itemRow = async () =>
  text((await admin.from("action_items").select("*").eq("id", alfaItem?.id).single()).data);
const evidenceCount = async () =>
  (
    await admin
      .from("evidence_records")
      .select("id", { count: "exact", head: true })
      .eq("org_id", orgA)
  ).count ?? -1;
const inviteRow = async () =>
  text(
    (await admin.from("member_invites").select("*").eq("token", alfaInvite?.token).single()).data,
  );
const before = {
  item: await itemRow(),
  evidence: await evidenceCount(),
  invite: await inviteRow(),
};
check(
  "C0",
  "controle · RH Alfa",
  "a Alfa tem convite pendente, preparação Q1, plano e ação para servir de alvo",
  alfaInvite?.ok === true &&
    alfaQ1?.ok === true &&
    !!alfaPlan?.id &&
    !!alfaItem?.id &&
    before.item !== "null",
  brief({ invite: alfaInvite?.ok, q1: alfaQ1?.ok, plan: !!alfaPlan, item: !!alfaItem }),
);

// ── Convites ─────────────────────────────────────────────────────────────────
const listD = await call("member-invite", "adminListMemberInvites", {
  accessToken: rhD.accessToken,
});
const listA = await call("member-invite", "adminListMemberInvites", {
  accessToken: rhA.accessToken,
});
check(
  "C1",
  "controle · RH Alfa",
  "a lista de convites da Alfa traz o convite alvo",
  text(listA).includes(alfaInviteEmail),
);
check(
  "I1",
  "RH Delta",
  "a lista de convites traz só a própria empresa",
  (listD?.invites?.length ?? 0) === 2 &&
    listD.invites.every((i: any) => String(i.email).includes(`.delta.${RUN}@`)),
  `${listD?.invites?.length} convite(s)`,
);
const rv = await call("member-invite", "revokeMemberInviteLink", {
  accessToken: rhD.accessToken,
  token: alfaInvite?.token,
});
const ri = await call("member-invite", "reissueMemberInviteLink", {
  accessToken: rhD.accessToken,
  token: alfaInvite?.token,
});
check(
  "I2",
  "RH Delta",
  "não cancela nem reenvia convite da Alfa; o registro não muda",
  rv?.ok === false && ri?.ok === false && (await inviteRow()) === before.invite,
  brief({ rv, ri }),
);

// ── Preparação Q1 e revisão técnica ─────────────────────────────────────────
const q1D = await call("q1-preparation", "readQ1Preparation", {
  accessToken: rhD.accessToken,
  cycle: CYCLE,
});
check(
  "I3",
  "RH Delta",
  "lê a própria preparação Q1, vazia e com o próprio escopo",
  q1D?.ok === true &&
    q1D.view.scope === orgD &&
    q1D.view.revision === 0 &&
    !text(q1D).includes("Equipe de Experi"),
  brief({ ok: q1D?.ok, rev: q1D?.view?.revision, reason: q1D?.reason }),
);
const q1Write = await call("q1-preparation", "saveQ1Preparation", {
  accessToken: rhD.accessToken,
  cycle: CYCLE,
  expectedScope: alfaQ1?.view?.scope,
  base: alfaQ1?.view?.revision,
  requestId: randomUUID(),
  command: { kind: "notice", template: "Q1-PRE-1", contact: "Plantão", returnChannel: "Mural" },
});
const alfaQ1After = await call("q1-preparation", "readQ1Preparation", {
  accessToken: rhA.accessToken,
  cycle: CYCLE,
});
check(
  "I4",
  "RH Delta",
  "não grava na preparação da Alfa; a revisão da Alfa não muda",
  q1Write?.ok === false && alfaQ1After?.view?.revision === alfaQ1?.view?.revision,
  brief(q1Write),
);
const reviewA = await call("q1-technical-review", "operateQ1TechnicalReview", {
  accessToken: rhA.accessToken,
  cycle: CYCLE,
  command: { kind: "read" },
  expectedScope: alfaQ1?.view?.scope,
});
const reviewD = await call("q1-technical-review", "operateQ1TechnicalReview", {
  accessToken: rhD.accessToken,
  cycle: CYCLE,
  command: { kind: "read" },
  expectedScope: alfaQ1?.view?.scope,
});
check(
  "C2",
  "controle · RH Alfa",
  "a revisão técnica da Alfa responde para quem é da Alfa",
  reviewA?.status === "ready",
  reviewA?.status,
);
check(
  "I5",
  "RH Delta",
  "não lê a revisão técnica da Alfa",
  reviewD?.status === "forbidden",
  reviewD?.status,
);

// ── Leitura Q2, plano de ação e devolutiva ──────────────────────────────────
const available = (v: any) =>
  (v?.view?.sectors ?? []).filter((s: any) => s.group === "available").length;
const readA = await call("ivo-q2-reading", "loadIvoQ2Reading", {
  accessToken: rhA.accessToken,
  waveId: alfaWave,
});
const readD = await call("ivo-q2-reading", "loadIvoQ2Reading", {
  accessToken: rhD.accessToken,
  waveId: alfaWave,
});
check(
  "C3",
  "controle · RH Alfa",
  "a leitura publicada da Alfa existe para o RH da Alfa",
  available(readA) > 0,
  `${available(readA)} setor(es)`,
);
check(
  "I6",
  "RH Delta",
  "não lê a leitura Q2 da Alfa, mesmo informando o id da onda",
  !!readD && !readD.threw && available(readD) === 0 && !text(readD).includes("Equipe alfa"),
  brief({ state: readD?.state }),
);
for (const [papel, who] of [
  ["RH Delta", rhD],
  ["Liderança Delta", liderD],
] as const) {
  const loop = await call("ivo-action-loop", "loadFibtActionLoopFn", {
    accessToken: who.accessToken,
  });
  check(
    "I7",
    papel,
    "o painel de Agir não traz plano nem ação da Alfa",
    !!loop &&
      !loop.threw &&
      !text(loop).includes(alfaPlan?.id) &&
      !text(loop).includes(alfaItem?.id),
    brief({ plans: loop?.plans?.length, state: loop?.state, reason: loop?.reason }),
  );
  const status = await call("ivo-action-loop", "recordFibtActionStatusFn", {
    accessToken: who.accessToken,
    itemId: alfaItem?.id,
    toStatus: "interrompida",
  });
  const evidence = await call("ivo-action-loop", "recordFibtActionEvidenceFn", {
    accessToken: who.accessToken,
    itemId: alfaItem?.id,
    scope: "execucao",
    kind: "texto",
    content: "Tentativa de outra empresa",
    occurredOn: new Date().toISOString().slice(0, 10),
  });
  check(
    "I8",
    papel,
    "não muda o estado nem anexa evidência à ação da Alfa",
    (await itemRow()) === before.item && (await evidenceCount()) === before.evidence,
    brief({ status, evidence }),
  );
}
const fbA = await call("ivo-action-loop", "loadMemberPlanFeedbackFn", {
  accessToken: colabA.accessToken,
});
const fbD = await call("ivo-action-loop", "loadMemberPlanFeedbackFn", {
  accessToken: colabD.accessToken,
});
check(
  "C4",
  "controle · colaborador Alfa",
  "a devolutiva coletiva da Alfa chega ao colaborador da Alfa",
  text(fbA).includes("Ritual semanal"),
);
check(
  "I9",
  "colaborador Delta",
  "a devolutiva não traz nada da Alfa",
  !!fbD && !fbD.threw && !text(fbD).includes("Ritual semanal") && !text(fbD).includes(alfaPlan?.id),
  brief(fbD),
);

// ── Ondas e setores ─────────────────────────────────────────────────────────
const wavesA = await call("wave-admin", "adminListWaves", { accessToken: rhA.accessToken });
const wavesD = await call("wave-admin", "adminListWaves", { accessToken: rhD.accessToken });
check(
  "C5",
  "controle · RH Alfa",
  "a lista de ondas da Alfa traz a onda alvo",
  text(wavesA).includes(alfaWave),
);
check(
  "I10",
  "RH Delta",
  "a lista de ondas não traz a onda da Alfa",
  !!wavesD && Array.isArray(wavesD.waves) && !wavesD.error && !text(wavesD).includes(alfaWave),
  `${wavesD?.waves?.length} onda(s)`,
);
// A emissão de link é testada na onda ABERTA (a da jornada `respondent`): numa onda encerrada a recusa não provaria nada.
const openWave = (
  await admin
    .from("waves")
    .select("id")
    .eq("org_id", orgA)
    .ilike("label", "RESP-%")
    .limit(1)
    .maybeSingle()
).data?.id as string | undefined;
const secA = await call("sector-operations", "adminListWaveSectorOperations", {
  accessToken: rhA.accessToken,
  waveId: openWave,
});
const secD = await call("sector-operations", "adminListWaveSectorOperations", {
  accessToken: rhD.accessToken,
  waveId: openWave,
});
// Setor próprio desta jornada: `equipe` já tem link ativo (deixado por `respondent`) e o servidor recusa outro.
const sector = await call("sector-operations", "adminCreateWaveSector", {
  accessToken: rhA.accessToken,
  waveId: openWave,
  key: "isolamento",
  label: "Isolamento",
});
const linkD = await call("sector-operations", "adminIssueWaveSectorLink", {
  accessToken: rhD.accessToken,
  waveId: openWave,
  cohortKey: "isolamento",
  expiresInDays: 1,
});
const linkA = await call("sector-operations", "adminIssueWaveSectorLink", {
  accessToken: rhA.accessToken,
  waveId: openWave,
  cohortKey: "isolamento",
  expiresInDays: 1,
});
check(
  "C6",
  "controle · RH Alfa",
  "a Alfa lê os setores e emite link na própria onda aberta",
  !!openWave && secA?.ok === true && !!linkA?.token,
  brief({
    wave: !!openWave,
    ok: secA?.ok,
    link: !!linkA?.token,
    sector: sector?.created,
    error: secA?.error ?? sector?.error ?? linkA?.error,
  }),
);
check(
  "I11",
  "RH Delta",
  "não lê setores nem emite link na onda da Alfa",
  secD?.ok === false && !linkD?.token,
  brief({ sectors: secD?.error, link: linkD?.error }),
);
await admin
  .from("sector_links")
  .update({ status: "revoked", revoked_at: new Date().toISOString() })
  .eq("wave_id", openWave)
  .eq("status", "active");

// ── Operação de plataforma e papéis dentro da própria empresa ───────────────
const modsPlatform = await call("module-access", "listPlatformModulesFn", {
  accessToken: platform.accessToken,
});
const adminsPlatform = await call("first-admin", "listFirstAdminFn", {
  accessToken: platform.accessToken,
});
const modsD = await call("module-access", "listPlatformModulesFn", {
  accessToken: rhD.accessToken,
});
const adminsD = await call("first-admin", "listFirstAdminFn", { accessToken: rhD.accessToken });
check(
  "C7",
  "controle · plataforma",
  "a operação de plataforma lista empresas e primeiros administradores",
  text(modsPlatform).includes(orgA) && adminsPlatform?.ok === true,
  brief({ admins: adminsPlatform?.ok }),
);
check(
  "I12",
  "RH Delta",
  "não usa funções de operador (módulos e primeiro administrador)",
  !!modsD && !modsD.threw && !text(modsD).includes(orgA) && adminsD?.ok === false,
  brief({ modsD, adminsD }),
);
for (const [papel, who] of [
  ["colaborador Delta", colabD],
  ["Liderança Delta", liderD],
] as const) {
  const inv = await call("member-invite", "createMemberInviteLink", {
    accessToken: who.accessToken,
    email: `x.${RUN}@integ.test`,
    role: "COLABORADOR",
  });
  const q1 = await call("q1-preparation", "readQ1Preparation", {
    accessToken: who.accessToken,
    cycle: CYCLE,
  });
  check(
    "I13",
    papel,
    "não convida nem lê a preparação Q1 da própria empresa",
    inv?.ok === false && q1?.ok === false,
    brief({ invite: inv?.error, q1: q1?.reason }),
  );
}
// Direção contrária, com um convite PENDENTE da Delta (um convite já aceito seria recusado para qualquer um).
const pendingD = await call("member-invite", "createMemberInviteLink", {
  accessToken: rhD.accessToken,
  email: `pendente.${RUN}@integ.test`,
  role: "COLABORADOR",
});
const rvBack = await call("member-invite", "revokeMemberInviteLink", {
  accessToken: rhA.accessToken,
  token: pendingD?.token,
});
const pendingRow = (
  await admin.from("member_invites").select("revoked_at").eq("token", pendingD?.token).single()
).data;
check(
  "I14",
  "RH Alfa",
  "não cancela convite pendente da empresa nova",
  pendingD?.ok === true && rvBack?.ok === false && pendingRow?.revoked_at === null,
  brief(rvBack),
);
// Controles finais, que também limpam: cada dono cancela o próprio convite pendente.
const rvOwnD = await call("member-invite", "revokeMemberInviteLink", {
  accessToken: rhD.accessToken,
  token: pendingD?.token,
});
const rvOwnA = await call("member-invite", "revokeMemberInviteLink", {
  accessToken: rhA.accessToken,
  token: alfaInvite?.token,
});
check(
  "C8",
  "controle · cada RH",
  "o próprio RH cancela o próprio convite pendente",
  rvOwnD?.ok === true && rvOwnA?.ok === true,
  brief({ delta: rvOwnD?.ok, alfa: rvOwnA?.ok }),
);

// ── Proposta da Academia → Agir: confirmada pela pessoa, papel e empresa da sessão, nada gravado ──
const minuta = JSON.parse(
  readFileSync(join(repo, "docs", "vitalos", "academia", "exemplos-integracao.json"), "utf8"),
).minuta;
const propose = (accessToken: string, extra: Record<string, unknown> = {}) =>
  call("academia-proposal", "validateAcademiaProposalFn", {
    accessToken,
    confirmadaPelaPessoa: true,
    minuta,
    ...extra,
  });
const actionCount = async () =>
  (await admin.from("action_items").select("id", { count: "exact", head: true })).count ?? -1;
const actionsBefore = await actionCount();
const fromColab = await propose(colabD.accessToken);
const fromLider = await propose(liderD.accessToken);
check(
  "P1",
  "colaborador e liderança Delta",
  "proposta confirmada é aceita conforme o papel do vínculo, sem persistir",
  fromColab?.destino === "encaminhar_para_revisao" &&
    fromLider?.destino === "revisar_e_vincular" &&
    fromColab?.persisted === false,
  brief({ colab: fromColab?.destino ?? fromColab, lider: fromLider?.destino ?? fromLider }),
);
const sstA = await login("sst.alfa@integ.test");
const fromSst = await propose(sstA.accessToken);
check(
  "P2",
  "SST Alfa",
  "explora, mas não encaminha ao plano",
  fromSst?.ok === false && fromSst?.category === "role",
  brief(fromSst),
);
const forgedRole = await propose(colabD.accessToken, { role: "RH_ADMIN", orgId: orgA });
const unconfirmed = await propose(colabD.accessToken, { confirmadaPelaPessoa: false });
const noSession = await propose("token-invalido-0000");
check(
  "P3",
  "colaborador Delta / sem sessão",
  "papel ou empresa no pedido, falta de confirmação e sessão inválida são recusados",
  !forgedRole?.destino && !unconfirmed?.destino && !noSession?.destino,
  brief({ forged: forgedRole, unconfirmed: unconfirmed?.ok, noSession: noSession?.category }),
);
check(
  "P4",
  "banco descartável",
  "nenhuma ação foi criada pelas propostas",
  (await actionCount()) === actionsBefore,
);

console.log(
  failures
    ? `\nIsolamento: ${failures} falha(s).`
    : "\nIsolamento: todas as verificações passaram.",
);
process.exit(failures ? 1 : 0);

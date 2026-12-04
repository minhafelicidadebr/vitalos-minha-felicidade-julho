// Primeiro convite de RH · percurso no NAVEGADOR (Edge headless por CDP), na pilha descartável (loopback, dados sintéticos).
// Operador emite o convite em /plataforma → link `/aceitar-convite/<token>` → conta errada é recusada →
// a conta convidada aceita e pousa em /rh da própria empresa nova, sem enxergar Alfa nem Beta.
// Pré-requisitos: pilha no ar, app na 8094 (PLATFORM_ADMIN_EMAILS inclui platform@integ.test) e `mo2-journey` já executada.
// Uso: bun --no-env-file scripts/integ-local/first-rh-journey.ts
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomBytes } from "node:crypto";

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
const APP = "http://localhost:8094";
const PASSWORD = "Synthetic-local-only-2026!";
process.chdir(repo);
const { createClient } = await import(Bun.resolveSync("@supabase/supabase-js", repo));
const { connectPage, navigate, spawnEdge, viewport, waitFor } = await import(
  join(repo, "scripts", "ivo-cdp.ts")
);

let failures = 0;
const check = (id: string, label: string, ok: boolean, detail = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"} ${id} · ${label}${detail ? ` · ${detail}` : ""}`);
};

const admin = createClient(API, keys.SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const RUN = randomBytes(2).toString("hex");
const RH_EMAIL = `rh.gama.${RUN}@integ.test`;
const slug = `gama-${RUN}`;
// Empresa nova e conta convidada: só na pilha descartável.
const orgRow = await admin
  .from("organizations")
  .insert({ name: `Empresa Fictícia Gama ${RUN}`, slug, pack_id: "enterprise", plan: "pilot" })
  .select("id")
  .single();
if (orgRow.error) throw new Error("empresa sintética não criada: " + orgRow.error.message);
const orgId: string = orgRow.data.id;
const mk = await admin.auth.admin.createUser({ email: RH_EMAIL, password: PASSWORD, email_confirm: true });
if (mk.error) throw new Error("conta sintética não criada: " + mk.error.message);

const PORT = 9335;
const profile = mkdtempSync(join(tmpdir(), "vitalos-firstrh-"));
const edge = spawnEdge(PORT, profile);
let cdp: any;
const body = () => cdp.eval("document.body ? document.body.innerText : ''") as Promise<string>;
const hydrated = (sel: string) =>
  `Object.keys(document.querySelector(${JSON.stringify(sel)}) || {}).some(k => k.startsWith('__react'))`;

async function login(email: string): Promise<string> {
  const r = await admin.auth.admin.generateLink({
    type: "magiclink",
    email,
    options: { redirectTo: `${APP}/auth/callback` },
  });
  const link = r.data?.properties?.action_link;
  if (!link) throw new Error(`sem link mágico para ${email}`);
  await cdp.send("Page.navigate", { url: "about:blank" });
  await cdp.eval("try { localStorage.clear(); } catch (e) {}").catch(() => {});
  await cdp.send("Page.navigate", { url: link });
  await waitFor(
    cdp,
    `(() => { const k = Object.keys(localStorage).find(k => /^sb-.*-auth-token$/.test(k)); return !!k && JSON.parse(localStorage.getItem(k)).user.email === ${JSON.stringify(email)}; })()`,
    `sessão de ${email}`,
    60000,
  );
  await waitFor(cdp, "location.pathname !== '/auth/callback'", `pouso de ${email}`, 60000);
  await Bun.sleep(800);
  return cdp.eval("location.pathname");
}

try {
  cdp = await connectPage(PORT);
  await viewport(cdp, 1280, 900, false);

  // ── Operador emite o convite pela tela ──
  await login("platform@integ.test");
  await navigate(cdp, `${APP}/plataforma`);
  await waitFor(cdp, `!!document.querySelector('#first-admin-org') && ${hydrated("#first-admin-org")}`, "bloco de primeiro administrador", 90000);
  await waitFor(cdp, `document.querySelector('#first-admin-org').querySelectorAll('option').length > 1`, "empresas listadas", 60000);
  const optionNames = (await cdp.eval(
    "[...document.querySelectorAll('#first-admin-org option')].map(o => o.textContent.trim()).join(' | ')",
  )) as string;
  check("F1", "operador vê a empresa nova na lista de empresas sem administrador", optionNames.includes(`Gama ${RUN}`), optionNames.slice(0, 160));
  await cdp.eval(`(() => {
    const s = document.querySelector('#first-admin-org');
    s.value = ${JSON.stringify(orgId)};
    s.dispatchEvent(new Event('change', { bubbles: true }));
    const i = document.querySelector('#first-admin-email');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ${JSON.stringify(RH_EMAIL)});
    i.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  await Bun.sleep(400);
  await cdp.eval(
    `[...document.querySelectorAll('button')].find(b => /Emitir convite de primeiro administrador/.test(b.textContent)).click()`,
  );
  await waitFor(cdp, "!!document.querySelector('#first-admin-link')", "link do convite emitido", 60000);
  const link = (await cdp.eval("document.querySelector('#first-admin-link').value")) as string;
  check("F2", "a tela entrega o link do convite do primeiro administrador", /\/aceitar-convite\/[a-f0-9]{64}$/.test(link));
  const stateText = await body();
  check("F3", "o convite pendente aparece na lista, com o e-mail convidado", stateText.includes(RH_EMAIL));

  // ── Conta errada (colaborador da Alfa) é recusada ──
  await login("colab.alfa@integ.test");
  await navigate(cdp, link);
  await waitFor(cdp, "/Acesso institucional · primeiro administrador/.test(document.body.innerText) && !/Verificando identidade/.test(document.body.innerText)", "tela do convite com a conta errada", 60000);
  await Bun.sleep(600);
  const wrong = await body();
  const acceptBtn = await cdp.eval("!![...document.querySelectorAll('button')].find(b => /Aceitar convite e acessar organização/.test(b.textContent))");
  const wrongAlert = (await cdp.eval("(document.querySelector('[role=alert]') || {}).textContent || ''")) as string;
  check("F4", "conta de outra pessoa não consegue aceitar (sem botão de aceite, com aviso em role=alert)", !acceptBtn && wrongAlert.length > 0, wrongAlert.slice(0, 160));
  void wrong;

  // ── Conta convidada aceita ──
  await login(RH_EMAIL);
  await navigate(cdp, link);
  await waitFor(cdp, `[...document.querySelectorAll('button')].some(b => /Aceitar convite e acessar organização/.test(b.textContent))`, "botão de aceite", 60000);
  const preview = await body();
  check("F5", "a conta convidada vê a empresa e o papel autorizado (RH_ADMIN) antes de aceitar", preview.includes(`Gama ${RUN}`) && preview.includes("RH_ADMIN"));
  await cdp.eval(
    `[...document.querySelectorAll('button')].find(b => /Aceitar convite e acessar organização/.test(b.textContent)).click()`,
  );
  await waitFor(cdp, "location.pathname === '/rh'", "pouso em /rh depois do aceite", 60000);
  await waitFor(cdp, "document.body.innerText.length > 300", "página do RH", 60000);
  await Bun.sleep(1500);
  const rhPage = await body();
  check("F6", "depois do aceite o RH pousa em /rh da própria empresa", (await cdp.eval("location.pathname")) === "/rh" && rhPage.includes(`Gama ${RUN}`), rhPage.replace(/\s+/g, " ").slice(0, 120));
  check("F7", "o RH novo não vê nome nem dados das empresas Alfa ou Beta", !/Alfa|Beta/.test(rhPage));
  const row = await admin.from("profiles").select("org_id,role").eq("org_id", orgId);
  check("F8", "no banco descartável o vínculo é RH_ADMIN somente nessa empresa", row.data?.length === 1 && row.data[0].role === "RH_ADMIN");

  // ── O mesmo link não vale para um segundo aceite por outra conta ──
  await login("rh.alfa@integ.test");
  await navigate(cdp, link);
  // Espera o estado RESOLVIDO (como em F4): com a tela ainda carregando, "não há botão" passaria por engano.
  await waitFor(cdp, "/Acesso institucional · primeiro administrador/.test(document.body.innerText) && !/Verificando identidade/.test(document.body.innerText) && !!(document.querySelector('[role=alert]') || {}).textContent", "tela do convite usado, com aviso", 60000);
  await Bun.sleep(600);
  const reuseAlert = (await cdp.eval("(document.querySelector('[role=alert]') || {}).textContent || ''")) as string;
  const reuseBtn = await cdp.eval("!![...document.querySelectorAll('button')].find(b => /Aceitar convite e acessar organização|Acessar organização/.test(b.textContent))");
  check("F9", "o RH da Alfa não consegue usar o convite da empresa nova (aviso em role=alert, sem botão de aceite)", !reuseBtn && reuseAlert.length > 0, reuseAlert.replace(/\s+/g, " ").slice(0, 160));

  // ── O RH novo convida liderança, SST e colaborador pela tela, e cada um aceita ──
  for (const [id, roleLabel, role, home] of [
    ["F10", "Líder de Equipe", "LIDER_EQUIPE", "/lider"],
    ["F11", "Profissional SST", "SST_PROFISSIONAL", "/sst"],
    ["F12", "Colaborador", "COLABORADOR", "/colaborador"],
  ] as const) {
    const email = `${role.toLowerCase().split("_")[0]}.gama.${RUN}@integ.test`;
    const made = await admin.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true });
    if (made.error) throw new Error("conta sintética não criada: " + made.error.message);
    await login(RH_EMAIL);
    await navigate(cdp, `${APP}/admin`);
    await waitFor(
      cdp,
      `[...document.querySelectorAll('button')].some(b => b.textContent.trim() === ${JSON.stringify(roleLabel)}) && ${hydrated('input[type="email"][placeholder="pessoa@empresa.com"]')}`,
      "formulário de convite",
      90000,
    );
    await cdp.eval(`(() => {
      const i = document.querySelector('input[placeholder="pessoa@empresa.com"]');
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ${JSON.stringify(email)});
      i.dispatchEvent(new Event('input', { bubbles: true }));
      [...document.querySelectorAll('button')].find(b => b.textContent.trim() === ${JSON.stringify(roleLabel)}).click();
    })()`);
    await Bun.sleep(400);
    await cdp.eval(
      `[...document.querySelectorAll('button')].find(b => /Gerar link de convite/.test(b.textContent)).click()`,
    );
    const found = `[...document.querySelectorAll('span.font-mono')].map(s => s.textContent.trim()).find(t => t.includes('/aceitar-convite/'))`;
    await waitFor(cdp, `!!(${found})`, "link de integrante", 60000);
    const invite = (await cdp.eval(found)) as string;
    await login(email);
    await navigate(cdp, invite);
    const accept = `[...document.querySelectorAll('button')].find(b => /Aceitar convite|Aceitar e entrar|Acessar organização/.test(b.textContent) && !b.disabled)`;
    await waitFor(cdp, `!!(${accept})`, "aceite do integrante", 60000);
    await cdp.eval(`(${accept}).click()`);
    await waitFor(cdp, "!location.pathname.startsWith('/aceitar-convite')", "pouso do integrante", 60000);
    await Bun.sleep(5000);
    const landed = (await cdp.eval("location.pathname")) as string;
    const page = await body();
    const next = (await cdp.eval(
      "(() => { const a = document.querySelector('[data-testid=mete-map] p a'); return a ? a.textContent.trim() + ' → ' + a.getAttribute('href') : ''; })()",
    )) as string;
    const row = await admin.from("profiles").select("role").eq("org_id", orgId).eq("role", role);
    check(
      id,
      `${roleLabel}: convite emitido na tela, aceito e pouso em ${home}`,
      landed === home && row.data?.length === 1 && !/acesso restrito ao seu papel/i.test(page),
      `pousou em ${landed} · próxima ação: ${next || "sem mapa do ciclo nesta tela"}`,
    );
  }
} catch (e) {
  failures++;
  console.log(`FAIL erro · ${(e as Error).message}`);
} finally {
  try {
    cdp?.close();
  } catch {
    /* ignora */
  }
  edge.kill();
  await Bun.sleep(500);
  try {
    rmSync(profile, { recursive: true, force: true });
  } catch {
    /* perfil em uso */
  }
}
console.log(failures ? `\nPrimeiro RH: ${failures} falha(s).` : "\nPrimeiro RH: todas as verificações passaram.");
process.exit(failures ? 1 : 0);

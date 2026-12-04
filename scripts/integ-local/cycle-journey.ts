// Evoluir · revisão do ciclo (Q5) no NAVEGADOR, pela liderança e pelo RH Alfa, antes e depois de concluir a ação
// sintética criada pela jornada mo2. Só pilha descartável (loopback, dados sintéticos).
// Pré-requisitos: pilha no ar, app na 8094 e `mo2-journey` já executada.
// Uso: bun --no-env-file scripts/integ-local/cycle-journey.ts
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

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
const PORT = 9336;
const profile = mkdtempSync(join(tmpdir(), "vitalos-cycle-"));
const edge = spawnEdge(PORT, profile);
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- cliente CDP sem tipos (mesmo padrão de first-rh)
let cdp: any;
const body = () => cdp.eval("document.body ? document.body.innerText : ''") as Promise<string>;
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

async function synthesis(email: string): Promise<string> {
  await login(email);
  await navigate(cdp, `${APP}/ivo-integral/sintese`);
  await waitFor(
    cdp,
    "/Passagem para o próximo/.test(document.body.innerText)",
    "síntese do ciclo",
    90000,
  );
  await Bun.sleep(800);
  return ((await body()) as string).replace(/\s+/g, " ");
}
const parts = (text: string) => ({
  question: /Pergunta que abre o novo ciclo/i.test(text),
  readOnly: /ainda não tem suporte de gravação/.test(text),
  change: /Sem comparação disponível/.test(text),
  effect: /Ainda não avaliado/.test(text),
});
const rows = async () =>
  (
    await Promise.all(
      ["action_plans", "action_items", "action_log", "evidence_records"].map(async (t) => {
        const { count, error } = await admin.from(t).select("*", { count: "exact", head: true });
        if (error) throw new Error(`contagem de ${t}: ${error.message}`);
        return `${t}=${count}`;
      }),
    )
  ).join(" ");

try {
  cdp = await connectPage(PORT);
  await viewport(cdp, 1280, 900, false);
  const before = await rows();
  for (const [id, who, email] of [
    ["Y1", "RH Alfa", "rh.alfa@integ.test"],
    ["Y2", "Liderança Alfa", "lider.alfa@integ.test"],
  ] as const) {
    const text = await synthesis(email);
    const p = parts(text);
    check(
      id,
      `${who}: síntese separa execução, mudança observada e efeito, com a pergunta do novo ciclo`,
      p.question && p.readOnly && p.change && p.effect,
      JSON.stringify(p),
    );
    check(
      `${id}m`,
      `${who}: ação em andamento é proposta como manter`,
      /Está em andamento: mantenha/.test(text),
    );
  }
  check("Y3", "consultar a síntese não grava nada", (await rows()) === before, before);

  // RH conclui a ação na tela de ações; a proposta muda e o efeito segue sem avaliação.
  await login("rh.alfa@integ.test");
  await navigate(cdp, `${APP}/ivo-integral/acoes`);
  // Todas as ações do plano ativo passam por Em execução até Concluída (transições válidas do ledger).
  const button = (label: string) =>
    `[...document.querySelectorAll('button')].find(b => b.firstChild?.textContent?.trim() === ${JSON.stringify(label)} && !b.disabled && b.offsetParent !== null)`;
  await waitFor(
    cdp,
    `!!(${button("Concluída")}) || !!(${button("Em execução")})`,
    "botões de estado",
    90000,
  );
  await Bun.sleep(1500);
  let moves = 0;
  for (; moves < 16; moves++) {
    const label = (await cdp.eval(
      `${button("Concluída")} ? "Concluída" : ${button("Em execução")} ? "Em execução" : ""`,
    )) as string;
    if (!label) break;
    await cdp.eval(`(${button(label)}).click()`);
    await Bun.sleep(2500);
  }
  const statuses =
    (await admin.from("action_items").select("status")).data?.map(
      (r: { status: string }) => r.status,
    ) ?? [];
  check(
    "Y4",
    "RH conclui as ações sintéticas pela tela de ações, passando por Em execução",
    moves > 0 &&
      statuses.length > 0 &&
      !statuses.some((x: string) => ["planejada", "em_execucao", "em_vigilancia"].includes(x)),
    `${moves} cliques · estados ${statuses.join(",")}`,
  );
  for (const [id, who, email] of [
    ["Y5", "RH Alfa", "rh.alfa@integ.test"],
    ["Y6", "Liderança Alfa", "lider.alfa@integ.test"],
  ] as const) {
    const text = await synthesis(email);
    const p = parts(text);
    check(
      id,
      `${who}: ação concluída é proposta como encerrar, sem afirmar mudança nem efeito`,
      /Foi concluída: encerre/.test(text) && p.effect && p.change && p.readOnly,
      JSON.stringify(p),
    );
  }

  // Na Academia, a ação concluída leva o contexto à próxima conversa (Q5).
  await login("rh.alfa@integ.test");
  await navigate(cdp, `${APP}/academia`);
  const panel =
    "document.querySelector('[aria-label=\"Leitura da sua organização\"]')?.innerText ?? ''";
  await waitFor(cdp, `/Q2|Q5|Sem leitura/.test(${panel})`, "contexto na Academia", 90000);
  await Bun.sleep(1500);
  const context = ((await cdp.eval(panel)) as string).replace(/\s+/g, " ");
  check(
    "Y7",
    "Academia mostra o contexto Q5 depois da ação concluída",
    /Q5/.test(context),
    context.slice(0, 220),
  );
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
console.log(
  failures
    ? `\nRevisão do ciclo: ${failures} falha(s).`
    : "\nRevisão do ciclo: todas as verificações passaram.",
);
process.exit(failures ? 1 : 0);

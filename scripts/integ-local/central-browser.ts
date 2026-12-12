// Carregado somente sob VITALOS_CENTRAL_BROWSER=1 após guard.sh, com contas sintéticas.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Signal } from "../../src/lib/guide/next-operation";
import { strict as assert } from "node:assert";
import { chromium, type Page } from "playwright";

const app = "http://localhost:8094";
const api = "http://127.0.0.1:57921";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
export const close = () => browser.close();

export async function open(
  admin: SupabaseClient,
  actor: "rh.alfa" | "rh.beta" | "sst.alfa" | "lider.alfa" | "colab.alfa",
) {
  const email = actor + "@integ.test";
  const page = await browser.newPage({ viewport: { width: 360, height: 812 } });
  await page.route("**/*", (route) => {
    const origin = new URL(route.request().url()).origin;
    return [app, api].includes(origin) ? route.continue() : route.abort();
  });
  const { data } = await admin.auth.admin.generateLink({
    type: "magiclink",
    email,
    options: { redirectTo: app + "/auth/callback" },
  });
  assert(data.properties?.action_link, "Link sintético indisponível");
  const url = new URL(data.properties.action_link);
  assert(url.origin === api && url.pathname === "/auth/v1/verify");
  try {
    await page.goto(url.href, { waitUntil: "commit" });
    await page.waitForFunction(
      (email) =>
        Object.keys(localStorage).some(
          (k) =>
            /^sb-.*-auth-token$/.test(k) &&
            JSON.parse(localStorage.getItem(k)!).user.email === email,
        ) && location.pathname !== "/auth/callback",
      email,
      { timeout: 60000 },
    );
  } catch {
    throw new Error("Falha ao autenticar a sessão sintética de " + actor);
  }
  return page;
}

export async function check(
  page: Page,
  dashboard: "/rh" | "/sst" | "/lider" | "/colaborador",
  signal: Signal,
  href: string | null,
  destination?: string,
) {
  let first;
  for (const path of ["/central", dashboard]) {
    await page.goto(app + path, { waitUntil: "domcontentloaded" });
    const card = page.locator("[data-operation]");
    await card.waitFor({ timeout: 60000 });
    const link = card.locator("a[data-primary=true]");
    const actual = await card.getAttribute("data-operation");
    assert.equal(actual, signal, path + " recebeu " + actual + ", esperado " + signal);
    assert.equal(await link.count(), href ? 1 : 0);
    if (href) assert.equal(await link.getAttribute("href"), href);
    const copy = await card.innerText();
    if (first) assert.equal(copy, first);
    first = copy;
    assert(
      await card.evaluate(
        (el) => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().right <= innerWidth,
      ),
    );
    if (destination && href) {
      await page.keyboard.press("Escape");
      await link.focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      assert(
        await link.evaluate(
          (el) => el.matches(":focus-visible") && el.getBoundingClientRect().height >= 44,
        ),
      );
      await page.keyboard.press("Enter");
      await page.waitForURL(app + href);
      await page.getByText(destination).first().waitFor();
    }
    console.log("PASS Central", path, signal, href ?? "sem CTA");
  }
}

// Falha de consulta real e reversível apenas na pilha descartável já verificada.
export async function failedLookup(page: Page) {
  assert.equal(Bun.spawnSync(["sh", import.meta.dir + "/guard.sh"]).exitCode, 0);
  const rename = (restore: boolean) => {
    const sql = restore
      ? "ALTER TABLE public.waves_central_test RENAME TO waves"
      : "ALTER TABLE public.waves RENAME TO waves_central_test";
    const result = Bun.spawnSync([
      "docker",
      "exec",
      "vitalos-q1q2-integ-db",
      "psql",
      "-X",
      "-U",
      "postgres",
      "-d",
      "postgres",
      "-v",
      "ON_ERROR_STOP=1",
      "-c",
      sql,
    ]);
    assert.equal(result.exitCode, 0);
  };
  rename(false);
  try {
    await check(page, "/rh", "error", null);
  } finally {
    rename(true);
  }
  await page.getByRole("button", { name: "Tentar novamente", exact: true }).first().click();
  await page.locator('[data-operation="active"]').waitFor();
  console.log("PASS Central recuperação após falha");
}

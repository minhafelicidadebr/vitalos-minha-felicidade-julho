// Após mo2-journey com VITALOS_CENTRAL_BROWSER=1, somente na pilha descartável.
import { strict as assert } from "node:assert";
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import type { Page } from "playwright";

assert.equal(Bun.spawnSync(["sh", import.meta.dir + "/guard.sh"]).exitCode, 0);
const key = readFileSync(import.meta.dir + "/.env.integ", "utf8").match(
  /^SERVICE_ROLE_KEY=(.+)$/m,
)?.[1];
assert(key);
const admin = createClient("http://127.0.0.1:57921", key, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const ui = await import("./central-browser");
const title = "Ritual semanal de prioridades da equipe";
const app = "http://localhost:8094";
async function practice(page: Page) {
  await page.goto(app + "/colaborador");
  const section = page.getByRole("region", { name: "Como abrir espaço para uma pausa?" });
  await section.waitFor();
  await page.keyboard.press("Escape");
  const first = section.getByRole("button").first();
  await first.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  for (const text of [
    "Incluir",
    "Responder",
    "Aplicar",
    "Pedir",
    "Combinar",
    "Levar",
    "Praticar",
  ]) {
    const focused = section.locator("button:focus");
    assert((await focused.innerText()).startsWith(text));
    assert(
      await focused.evaluate(
        (el) => el.getBoundingClientRect().height >= 44 && el.matches(":focus-visible"),
      ),
    );
    if (text !== "Responder" && text !== "Pedir") await page.keyboard.press("Enter");
    if (text !== "Praticar") await page.keyboard.press("Tab");
  }
  assert(await section.getByText("Aplicar em outro cenário").isDisabled());
  assert(
    await section.evaluate(
      (el) => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().right <= innerWidth,
    ),
  );
  console.log("PASS prática, transferência e reinício", page.viewportSize()?.width);
}
try {
  const member = await ui.open(admin, "colab.alfa");
  const leader = await ui.open(admin, "lider.alfa");
  for (const width of [360, 1280]) {
    for (const page of [member, leader]) await page.setViewportSize({ width, height: 812 });
    await practice(member);
    await ui.check(member, "/colaborador", "feedback", "/ivo-integral/q2", title);
    const feedback = member.locator("section[aria-labelledby=member-feedback-title]");
    assert((await feedback.innerText()).includes(title));
    assert(!/Primeiro ritual realizado|Ação sintética da MO2/.test(await feedback.innerText()));
    await ui.check(leader, "/lider", "interrupted", "/ivo-integral/acoes", title);
    assert(!(await leader.getByText("Ação conduzida pelo RH").count()));
    await leader.goBack();
    await leader.getByRole("heading", { name: title }).waitFor();
    assert(!(await leader.getByText("Ação conduzida pelo RH").count()));
    console.log("PASS escopo e retorno", width);
  }
} finally {
  await ui.close();
}

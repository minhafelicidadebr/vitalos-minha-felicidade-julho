import { strict as assert } from "node:assert";
import type { Page } from "playwright";
import { practices } from "../../src/app/academia/quick-practices";

export async function checkPractices(page: Page) {
  const section = page.locator('section[aria-labelledby="practice-title"]');
  await section.waitFor();
  await page.keyboard.press("Escape");
  const key = async (text: string, activate: boolean) => {
    await page.keyboard.press("Tab");
    const focused = section.locator("button:focus");
    assert.equal(await focused.innerText(), text);
    assert(
      await focused.evaluate(
        (el) => el.matches(":focus-visible") && el.getBoundingClientRect().height >= 44,
      ),
    );
    if (activate) await page.keyboard.press("Enter");
  };
  for (const practice of practices) {
    await section.getByRole("button").first().focus();
    await page.keyboard.press("Shift+Tab");
    for (const entry of practices) await key(entry.topic, entry === practice);
    await section.getByRole("heading", { name: practice.title }).waitFor();
    for (const [i, item] of practice.cases.entries()) {
      for (const [j, label] of item.choices.entries()) await key(label, j === item.best);
      await section.getByText("Boa escolha. " + item.why, { exact: true }).waitFor();
      assert(
        await section.evaluate(
          (el) =>
            el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().right <= innerWidth,
        ),
      );
      await key(i === 0 ? "Aplicar em outro cenário" : "Levar para o meu dia", true);
    }
    await section.getByText(practice.apply).waitFor();
    await key("Praticar novamente", true);
    assert(await section.getByText("Aplicar em outro cenário").isDisabled());
    console.log("PASS", practice.topic, page.viewportSize()?.width);
  }
}

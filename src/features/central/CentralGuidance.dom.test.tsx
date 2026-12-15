import { expect, test } from "bun:test";
import { fireEvent, render, within } from "@testing-library/react";
import { syntheticCycle } from "@/lib/central/operation.fixture";
import { CentralGuidance } from "./CentralGuidance";

test("perguntas com respostas adjacentes, expansão exclusiva e retorno pelo teclado", async () => {
  const cycle = syntheticCycle();
  await cycle.publish();
  const data = await cycle.load();
  if (!data.ok) throw Error("sessão");
  const ui = render(<CentralGuidance data={data} />);
  try {
    const panel = within(ui.getByRole("region", { name: "FlorêncIA" }));
    for (const name of ["Entender o ciclo", "Estudo opcional"])
      expect(panel.getByRole("heading", { name })).toBeTruthy();
    const buttons = panel.getAllByRole("button");
    const ids = buttons.map((button) => button.getAttribute("aria-controls"));
    expect(new Set(ids).size).toBe(buttons.length);
    for (const button of buttons) {
      const body = button.nextElementSibling as HTMLElement;
      expect(button.getAttribute("aria-controls")).toBe(body.id);
      expect(body.getAttribute("aria-labelledby")).toBe(button.id);
      expect(body.hidden).toBe(true);
      fireEvent.click(button);
      expect(body.hidden).toBe(false);
      expect(body.textContent?.trim()).toBeTruthy();
      expect(
        panel.getAllByRole("button", { expanded: true }).filter((b) => buttons.includes(b)),
      ).toEqual([button]);
    }
    const study = panel.getByRole("button", { name: "Onde posso estudar?" });
    if (study.getAttribute("aria-expanded") !== "true") fireEvent.click(study);
    const link = within(study.nextElementSibling as HTMLElement).getAllByRole("link")[0];
    link.focus();
    fireEvent.keyDown(link, { key: "Escape" });
    expect(document.activeElement === study).toBe(true);
    expect(study.getAttribute("aria-expanded")).toBe("false");
    expect(study.nextElementSibling?.textContent).toBe("");
  } finally {
    ui.unmount();
  }
});

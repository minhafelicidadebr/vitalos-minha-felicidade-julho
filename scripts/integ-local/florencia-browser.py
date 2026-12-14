"""Na raiz do projeto, execute python3 scripts/integ-local/florencia-browser.py."""
import json
import subprocess

from playwright.sync_api import sync_playwright

# Sem servidor HTTP, login, banco ou artefatos persistentes.
build = """
import {build} from 'vite';
import tailwind from '@tailwindcss/vite';
const result = await build({
  configFile:false, publicDir:false, logLevel:'silent',
  plugins:[tailwind()], resolve:{alias:{'@':process.cwd()+'/src'}},
  build:{write:false,rollupOptions:{
    input:'scripts/integ-local/florencia-review.tsx',output:{format:'iife'}
  }}
});
const assets=result.output;
console.log(JSON.stringify({
  code:assets.find(a=>a.isEntry).code,
  css:assets.filter(a=>a.fileName.endsWith('.css')).map(a=>a.source).join('')
}));
"""
fixtures = """
import {scenarios,evaluateScenario} from "./scripts/florencia-cycle";
console.log(JSON.stringify(await Promise.all(scenarios.map(evaluateScenario))));
"""
bundle = json.loads(subprocess.check_output(["node", "--input-type=module"], input=build.encode()))
cases = json.loads(subprocess.check_output(["bun", "-e", fixtures]))
assert len(cases) == 11


def prepare(page):
    page.goto("about:blank")
    page.set_content('<html lang="pt-BR"><meta charset="utf-8"><body>'
                     '<main style="padding:16px;max-width:880px;margin:auto"></main></body></html>')
    if bundle["css"]:
        page.add_style_tag(content=bundle["css"])
    page.add_script_tag(content=bundle["code"])


def audit_cycle(page, data):
    prepare(page)
    page.evaluate("data => window.cycle(data)", data)
    link = page.locator("[data-primary]")
    link.wait_for()
    assert link.count() == 1
    assert link.get_attribute("href") == data["context"]["operation"]["action"]["href"]
    assert link.bounding_box()["height"] >= 44
    page.keyboard.press("Tab")
    assert link.evaluate("el=>el===document.activeElement && el.matches(':focus-visible')")
    if data["context"]["perspective"] in ("direcao", "lideranca"):
        chart = page.locator("figure")
        chart.wait_for()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        rows = chart.locator("dd").all()
        assert len(rows) == (5 if data["context"]["perspective"] == "direcao" else 2)
        for row in rows:
            value, total = map(int, row.text_content().split(" de "))
            track = row.locator("[aria-hidden=true]")
            filled = track.locator("span")
            assert abs(filled.bounding_box()["width"] - track.bounding_box()["width"] * value / total) < 1
        return
    page.get_by_label("Acompanhamento do ciclo").wait_for()
    page.keyboard.press("Tab")
    summary = page.locator("summary").first
    assert summary.evaluate("el=>el===document.activeElement")
    assert summary.bounding_box()["height"] >= 44
    page.keyboard.press("Enter")
    page.locator("details[open] ol").wait_for()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.keyboard.press("Tab")
    assert page.locator(":focus").get_attribute("href") == "/academia/ciencia"
    page.keyboard.press("Shift+Tab")
    page.keyboard.press("Enter")
    assert not page.locator("details[open]").count()


def audit(page, data, dashboard):
    prepare(page)
    page.evaluate("args => window.show(...args)", [data, dashboard])
    buttons = page.locator("button[aria-controls]")
    buttons.first.wait_for()
    controls = buttons.all()
    for button in controls:
        page.keyboard.press("Tab")
        assert button.evaluate("el=>el===document.activeElement && el.matches(':focus-visible')")
        assert button.bounding_box()["height"] >= 44
        page.keyboard.press("Enter")
        panel = page.locator('[id="' + button.get_attribute("aria-controls") + '"]')
        panel.wait_for()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert panel.evaluate("el=>el.previousElementSibling===document.activeElement")
        if panel.locator("a,button").count():
            page.keyboard.press("Tab")
            assert panel.evaluate("el=>el.contains(document.activeElement)")
        page.keyboard.press("Escape")
        panel.wait_for(state="hidden")
        assert button.evaluate("el=>el===document.activeElement")
    return len(controls)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium")
    page = browser.new_page()
    page.route("**/*", lambda route: route.abort())
    page.set_default_timeout(5000)
    for width in (360, 1280):
        page.set_viewport_size({"width": width, "height": 800})
        count = sum(audit(page, case, dashboard) for case in cases for dashboard in (False, True))
        priority = [c for c in cases if c["context"]["perspective"] in ("rh", "colaborador", "lideranca", "direcao")]
        for case in priority:
            audit_cycle(page, case)
        print(width, count, "perguntas,", len(priority), "painéis")
    browser.close()

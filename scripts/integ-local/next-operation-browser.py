"""Após build:ci, inicie next-operation-review.tsx e execute com Playwright Python."""
from playwright.sync_api import sync_playwright

base = "http://127.0.0.1:48739"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium")
    page = browser.new_page(viewport={"width": 360, "height": 780})
    page.goto(base)
    page.get_by_text("Central").click()
    for state, query in [
        ("no_wave", ""), ("protected", ""), ("error", "?cenario=falha"),
        ("disabled", "?cenario=desabilitado"), ("available", "")
    ]:
        reasons = []
        for path in ["/central", "/rh"]:
            page.goto(base + path + query)
            card = page.locator("[data-operation]")
            assert card.get_attribute("data-operation") == state
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            reasons.append(card.inner_text())
            if state != "available":
                assert not card.locator("a").count()
                continue
            page.keyboard.press("Tab")
            link = page.locator(":focus")
            assert link.get_attribute("href") == "/ivo-integral/q2"
            assert link.bounding_box()["height"] >= 44
            page.keyboard.press("Enter")
            page.wait_for_url("**/ivo-integral/q2", timeout=5000)
            assert "Resultado publicado" in page.locator("body").inner_text()
        assert reasons[0] == reasons[1]
        print(state, "OK")
        if state == "no_wave":
            page.get_by_text("Iniciar campanha").click()
        if state == "disabled":
            page.get_by_text("Publicar na simulação").click()
    browser.close()

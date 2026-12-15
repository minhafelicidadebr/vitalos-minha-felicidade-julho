// DOM + fonte: o CTA único aparece e aponta para /central; está no topo dos painéis de perfil
// e NÃO entrou no aceite de convite (lá não há tela de sucesso: o aceite navega direto ao painel).
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { CentralProfileCta } from "./CentralProfileCta";

const route = (f: string) => readFileSync(join(process.cwd(), "src/routes", f), "utf8");

describe("CentralProfileCta", () => {
  test("um único link 'Começar pelo meu perfil' para /central, alvo de 44 px", () => {
    const { container } = render(<CentralProfileCta />);
    const link = screen.getByRole("link", { name: "Começar pelo meu perfil" });
    expect(link.getAttribute("href")).toBe("/central");
    expect(link.className).toContain("min-h-11");
    expect(container.querySelectorAll("a").length).toBe(1);
    expect(container.querySelectorAll("button").length).toBe(0);
  });

  test("está no topo dos painéis de RH, liderança, colaborador, SST e C-Level", () => {
    for (const f of ["rh.tsx", "lider.tsx", "colaborador.tsx", "sst.tsx", "clevel.tsx"]) {
      const src = route(f);
      expect(src.match(/<CentralProfileCta \/>/g)?.length, f).toBe(1);
      expect(src, f).toMatch(/<AppShell>\s*<CentralProfileCta \/>/);
    }
  });

  test("não entrou no aceite de convite", () => {
    expect(route("aceitar-convite.$token.tsx")).not.toContain("CentralProfileCta");
  });
});

// DOM: "Baixar PDF" por etapa só aparece com arquivo presente (sem pendência), e o link
// aponta para o PDF do guia certo para a etapa e o perfil de quem lê.
import { describe, expect, test } from "bun:test";
import { render, screen, within } from "@testing-library/react";
import type { GuideLibraryEntry } from "@/domain/central/guide-library";
import { CentralStageGuides } from "./CentralStageGuides";

const entry = (over: Partial<GuideLibraryEntry>): GuideLibraryEntry => ({
  id: "x",
  titulo: "Guia fictício",
  perfis: ["rh"],
  etapas: ["Q1"],
  versao: "1.0",
  data: "2026-12-11",
  estado: "disponivel",
  ...over,
});
const ENTRIES: GuideLibraryEntry[] = [
  entry({ id: "rh-ficticio", titulo: "Guia RH fictício", perfis: ["rh"], etapas: ["Q1", "Q2"], arquivo: "/guias/rh-ficticio.pdf", sha256: "a".repeat(64) }),
  entry({ id: "rh-pendente", titulo: "Guia RH pendente", perfis: ["rh"], etapas: ["Q2"], arquivo: "/guias/rh-pendente.pdf", pendente_arquivo: true }),
  entry({ id: "sst-ficticio", titulo: "Guia SST fictício", perfis: ["sst"], etapas: ["Q2"], arquivo: "/guias/sst-ficticio.pdf", sha256: "b".repeat(64) }),
];
const downloads = () => screen.queryAllByRole("link", { name: /Baixar PDF/ });

describe("CentralStageGuides", () => {
  test("RH no Q2: o guia com arquivo tem 'Baixar PDF' com o link certo; o pendente não tem", () => {
    render(<CentralStageGuides lens="Q2" perfil="rh" entries={ENTRIES} />);
    const list = screen.getByRole("list", { name: "Guias do Q2" });
    expect(within(list).getAllByRole("listitem").map((li) => li.textContent?.startsWith("Guia RH"))).toEqual([true, true]);
    expect(downloads().map((a) => [a.textContent, a.getAttribute("href"), a.hasAttribute("download")])).toEqual([
      ["Baixar PDF: Guia RH fictício", "/guias/rh-ficticio.pdf", true],
    ]);
  });

  test("SST no Q2: só o guia do próprio perfil", () => {
    render(<CentralStageGuides lens="Q2" perfil="sst" entries={ENTRIES} />);
    expect(downloads().map((a) => a.getAttribute("href"))).toEqual(["/guias/sst-ficticio.pdf"]);
  });

  test("etapa sem guia do perfil: nada é renderizado", () => {
    const { container } = render(<CentralStageGuides lens="Q5" perfil="rh" entries={ENTRIES} />);
    expect(container.innerHTML).toBe("");
  });

  test("manifesto real (PDFs ainda pendentes): nenhum botão em nenhuma etapa", () => {
    for (const lens of ["Q1", "Q2", "Q3", "Q4", "Q5"] as const) {
      const { unmount } = render(<CentralStageGuides lens={lens} perfil="rh" />);
      expect(downloads()).toEqual([]);
      unmount();
    }
  });
});

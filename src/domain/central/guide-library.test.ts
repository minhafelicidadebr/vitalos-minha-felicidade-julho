// Paridade do manifesto da biblioteca: perfis e etapas válidos, ids únicos, guia
// "disponivel" com versão e data, PDF em /guias/<id>.pdf. Ausência do arquivo só é aceita
// com `pendente_arquivo: true`; sem pendência, o arquivo existe em public/ e o sha256 confere.
import { describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { filterLibrary, formatLibraryDate, guideDownloadHref, libraryEntries, type GuideLibraryEntry } from "./guide-library";
import { ENTERPRISE_GUIDE } from "@/domain/guide/enterprise-guide";

const PERSPECTIVES = new Set(["colaborador", "lideranca", "rh", "sst", "direcao", "plataforma"]);
const LENSES = new Set(["Q1", "Q2", "Q3", "Q4", "Q5"]);
const ENTRIES = libraryEntries();
const publicPath = (arquivo: string) => join(process.cwd(), "public", arquivo);

describe("Central · biblioteca de guias (paridade)", () => {
  test("ids únicos e não vazios", () => {
    const ids = ENTRIES.map((e) => e.id);
    expect(ids.every((id) => /^[a-z0-9-]+$/.test(id))).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("perfis e etapas existem nos tipos do guia, sem lista vazia nem repetição", () => {
    for (const e of ENTRIES) {
      expect(e.perfis.length, e.id).toBeGreaterThan(0);
      expect(e.etapas.length, e.id).toBeGreaterThan(0);
      expect(new Set(e.perfis).size, e.id).toBe(e.perfis.length);
      expect(new Set(e.etapas).size, e.id).toBe(e.etapas.length);
      for (const p of e.perfis) expect(PERSPECTIVES.has(p), `${e.id}/${p}`).toBe(true);
      for (const q of e.etapas) expect(LENSES.has(q), `${e.id}/${q}`).toBe(true);
    }
  });

  test("estado é 'disponivel' ou 'em_producao'; 'disponivel' exige versão e data válida", () => {
    for (const e of ENTRIES) {
      expect(["disponivel", "em_producao"]).toContain(e.estado);
      if (e.estado === "disponivel") {
        expect(e.versao?.trim(), e.id).toBeTruthy();
        expect(e.data, e.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(formatLibraryDate(e.data), e.id).not.toBeNull();
      }
    }
  });

  test("em produção não aponta arquivo nem rota", () => {
    for (const e of ENTRIES.filter((x) => x.estado === "em_producao")) {
      expect(e.arquivo, e.id).toBeUndefined();
      expect(e.sha256, e.id).toBeUndefined();
      expect(e.rota, e.id).toBeUndefined();
    }
  });

  test("arquivo é /guias/<id>.pdf; pendência só com arquivo", () => {
    for (const e of ENTRIES) {
      if (e.arquivo) expect(e.arquivo, e.id).toBe(`/guias/${e.id}.pdf`);
      if (e.pendente_arquivo !== undefined) {
        expect(e.pendente_arquivo, e.id).toBe(true);
        expect(e.arquivo, e.id).toBeDefined();
      }
      if (e.sha256 !== undefined) expect(e.arquivo, `${e.id}: sha256 sem arquivo`).toBeDefined();
    }
  });

  test("pendente: o PDF ainda não está em public/ e não há sha256 (copiou o PDF → tire a pendência e registre o sha256)", () => {
    for (const e of ENTRIES.filter((x) => x.pendente_arquivo)) {
      expect(e.sha256, e.id).toBeUndefined();
      expect(existsSync(publicPath(e.arquivo!)), `${e.id}: arquivo presente, mas ainda marcado como pendente`).toBe(false);
    }
  });

  test("sem pendência: o PDF existe em public/ e o sha256 confere", () => {
    for (const e of ENTRIES.filter((x) => x.arquivo && !x.pendente_arquivo)) {
      expect(e.sha256, `${e.id}: arquivo sem sha256`).toMatch(/^[0-9a-f]{64}$/);
      const path = publicPath(e.arquivo!);
      expect(existsSync(path), `${e.id}: ${e.arquivo}`).toBe(true);
      expect(createHash("sha256").update(readFileSync(path)).digest("hex"), e.id).toBe(e.sha256!);
    }
  });

  test("o recorte entregue: 11 PDFs disponíveis (ainda pendentes de arquivo) e o guia web", () => {
    expect(ENTRIES.map((e) => e.id)).toEqual([
      "rh", "rh-convites", "lid", "sst", "colaborador", "cipa", "embaixador", "chro", "c-level", "papeis-especiais", "guia-mestre", "guia-jornada",
    ]);
    expect(ENTRIES.every((e) => e.estado === "disponivel")).toBe(true);
    expect(ENTRIES.filter((e) => e.pendente_arquivo).length).toBe(11);
    const jornada = ENTRIES.find((e) => e.id === "guia-jornada")!;
    expect(jornada.rota).toBe("/guia-empresarial");
    expect(jornada.versao).toBe(ENTERPRISE_GUIDE.version);
  });

  test("download só para guia disponível com arquivo e sem pendência", () => {
    const base: GuideLibraryEntry = { id: "x", titulo: "X", perfis: ["rh"], etapas: ["Q1"], versao: "1.0", data: "2026-12-11", estado: "disponivel" };
    expect(guideDownloadHref(base)).toBeNull();
    expect(guideDownloadHref({ ...base, arquivo: "/guias/x.pdf", pendente_arquivo: true })).toBeNull();
    expect(guideDownloadHref({ ...base, arquivo: "/guias/x.pdf", sha256: "0".repeat(64) })).toBe("/guias/x.pdf");
    expect(guideDownloadHref({ ...base, estado: "em_producao", arquivo: "/guias/x.pdf" })).toBeNull();
    for (const e of ENTRIES) expect(guideDownloadHref(e), e.id).toBeNull();
  });

  test("filtro por etapa e perfil", () => {
    expect(filterLibrary({}).length).toBe(ENTRIES.length);
    expect(filterLibrary({ etapa: "Q1", perfil: "sst" }).map((e) => e.id)).toEqual(["sst", "guia-mestre", "guia-jornada"]);
    expect(filterLibrary({ etapa: "Q3", perfil: "lideranca" }).map((e) => e.id)).toEqual(["lid", "guia-mestre", "guia-jornada"]);
    expect(filterLibrary({ perfil: "plataforma" }).map((e) => e.id)).toEqual(["papeis-especiais", "guia-mestre"]);
  });
});

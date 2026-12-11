// Paridade do manifesto da biblioteca: perfis e etapas válidos, ids únicos, guia
// "disponivel" com versão e data, e sha256 conferido só quando há arquivo.
import { describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { filterLibrary, formatLibraryDate, libraryEntries } from "./guide-library";
import { ENTERPRISE_GUIDE } from "@/domain/guide/enterprise-guide";

const PERSPECTIVES = new Set(["colaborador", "lideranca", "rh", "sst", "direcao", "plataforma"]);
const LENSES = new Set(["Q1", "Q2", "Q3", "Q4", "Q5"]);
const ENTRIES = libraryEntries();

describe("Central · biblioteca de guias (paridade)", () => {
  test("ids únicos e não vazios", () => {
    const ids = ENTRIES.map((e) => e.id);
    expect(ids.every((id) => id.trim().length > 0)).toBe(true);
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

  test("sha256 só acompanha arquivo, e confere com o arquivo quando ele existe", () => {
    for (const e of ENTRIES) {
      if (e.sha256 !== undefined) expect(e.arquivo, `${e.id}: sha256 sem arquivo`).toBeDefined();
      if (!e.arquivo) continue;
      expect(e.sha256, `${e.id}: arquivo sem sha256`).toMatch(/^[0-9a-f]{64}$/);
      const path = join(process.cwd(), e.arquivo);
      expect(existsSync(path), `${e.id}: ${e.arquivo}`).toBe(true);
      expect(createHash("sha256").update(readFileSync(path)).digest("hex"), e.id).toBe(e.sha256!);
    }
  });

  test("o recorte aprovado: RH, Liderança, SST e Jornada disponíveis; Direção e Colaborador em produção", () => {
    const state = Object.fromEntries(ENTRIES.map((e) => [e.id, e.estado]));
    expect(state).toEqual({
      "guia-rh": "disponivel",
      "guia-lideranca": "disponivel",
      "guia-sst": "disponivel",
      "guia-jornada": "disponivel",
      "guia-direcao": "em_producao",
      "guia-colaborador": "em_producao",
    });
    const jornada = ENTRIES.find((e) => e.id === "guia-jornada")!;
    expect(jornada.rota).toBe("/guia-empresarial");
    // A versão do guia web acompanha o conteúdo editorial do app.
    expect(jornada.versao).toBe(ENTERPRISE_GUIDE.version);
  });

  test("filtro por etapa e perfil", () => {
    expect(filterLibrary({}).length).toBe(ENTRIES.length);
    expect(filterLibrary({ etapa: "Q1", perfil: "rh" }).map((e) => e.id)).toEqual(["guia-rh", "guia-jornada"]);
    expect(filterLibrary({ etapa: "Q5" }).map((e) => e.id)).toEqual(["guia-jornada", "guia-direcao"]);
    expect(filterLibrary({ perfil: "plataforma" })).toEqual([]);
  });
});

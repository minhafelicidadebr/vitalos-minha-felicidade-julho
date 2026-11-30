import { describe, expect, test } from "bun:test";
import { employeeVoiceEvidence } from "@/app/academia/decision-lab-evidence";
import { surfaceEligibility } from "@/engine/bemestar-tv/eligibility";
import { isValidProviderId } from "@/engine/bemestar-tv/urls";
import { TED_INVENTORY } from "./inventory";
import { EDMONDSON_1999, FIRST_LOT, MOWBRAY_2022 } from "./first-lot";

const NOW = new Date("2026-12-01T12:00:00Z");

describe("inventário dos 45 registros", () => {
  test("45 ids únicos, sequenciais, com identificador do provedor válido", () => {
    expect(TED_INVENTORY).toHaveLength(45);
    expect(new Set(TED_INVENTORY.map((r) => r.id)).size).toBe(45);
    expect(TED_INVENTORY.map((r) => r.id)[44]).toBe("TED-045");
    expect(
      TED_INVENTORY.every(
        (r) => isValidProviderId(r.providerId) && r.year >= 2004 && r.year <= 2020,
      ),
    ).toBe(true);
  });
});

describe("primeiro lote", () => {
  test("de quatro a seis episódios, todos do inventário e com os mesmos identificadores", () => {
    expect(FIRST_LOT.length).toBeGreaterThanOrEqual(4);
    expect(FIRST_LOT.length).toBeLessThanOrEqual(6);
    for (const e of FIRST_LOT) {
      const row = TED_INVENTORY.find((r) => r.id === e.id)!;
      expect(row).toBeTruthy();
      expect(e.providerId).toBe(row.providerId);
      expect(e.titleOriginal).toBe(row.titleOriginal!);
      expect(e.year).toBe(row.year);
    }
  });
  test("estado honesto: nada publicado, sem duração nem legenda verificadas, capa e transcrição sem direito", () => {
    for (const e of FIRST_LOT) {
      expect(e.editorial.status).toBe("in_review");
      expect(e.editorial.reviewer).toBeNull();
      expect(e.durationSec).toBeNull();
      expect(e.captions).toBe("unverified");
      expect(e.mapping.kind).toBe("editorial_approximation");
      expect(surfaceEligibility(e, "catalog", NOW).ok).toBe(false);
      expect(surfaceEligibility(e, "player", NOW, { preview: true }).ok).toBe(false);
      expect(surfaceEligibility(e, "cover", NOW, { preview: true }).ok).toBe(false);
      expect(surfaceEligibility(e, "transcript", NOW, { preview: true }).ok).toBe(false);
      expect(e.rights.aiUse.basis).toContain("texto das fichas");
    }
  });
  test("o piloto Q2 tem trilha de colaborador e de liderança; todo exercício declara adaptação didática", () => {
    const q2 = FIRST_LOT.filter((e) => e.tags.lenses.includes("Q2"));
    expect(q2.length).toBeGreaterThanOrEqual(2);
    expect(
      q2.some((e) => e.ficha?.experiment.colaborador) &&
        q2.some((e) => e.ficha?.experiment.lideranca),
    ).toBe(true);
    for (const e of FIRST_LOT) {
      expect(e.ficha!.didacticAdaptation).toContain("adaptação didática original");
      expect(e.ficha!.presents.verifiedAgainstSource).toBe(false);
      for (const p of Object.values(e.ficha!.experiment)) {
        expect(p.choices.some((c) => c.fits)).toBe(true);
        expect(p.choices.some((c) => !c.fits)).toBe(true);
      }
    }
  });
  test("pesquisa só de fontes já verificadas na Academia (paridade de título, URL e limites)", () => {
    expect(MOWBRAY_2022.source.title).toBe(employeeVoiceEvidence.title);
    expect(MOWBRAY_2022.source.url).toBe(employeeVoiceEvidence.url);
    expect(MOWBRAY_2022.source.limits).toBe(employeeVoiceEvidence.limits);
    expect(EDMONDSON_1999.source.url).toBe("https://doi.org/10.2307/2666999");
    const allowed = new Set([EDMONDSON_1999.id, MOWBRAY_2022.id]);
    for (const e of FIRST_LOT)
      for (const r of e.ficha!.research) expect(allowed.has(r.id)).toBe(true);
  });
  test("sem afirmação de impacto garantido nas fichas", () => {
    const text = JSON.stringify(FIRST_LOT.map((e) => e.ficha));
    expect(text).not.toMatch(/impacto garantid|comprovad[oa] que|garante|cientificamente provado/i);
  });
});

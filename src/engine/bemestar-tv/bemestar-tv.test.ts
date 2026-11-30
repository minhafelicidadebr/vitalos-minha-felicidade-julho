import { describe, expect, test } from "bun:test";
import { searchCatalog } from "./catalog";
import { isInCatalog, surfaceEligibility } from "./eligibility";
import { recommend, type AggregateSignal } from "./recommend";
import { ask, buildCorpus, NO_SUPPORT, sanitizeQuery } from "./retrieval";
import type { Episode, Practice, Right } from "./types";
import { embedUrl, watchUrl } from "./urls";

const NOW = new Date("2026-12-01T12:00:00Z");
const ok: Right = { status: "authorized", basis: "x", reviewedAt: "2026-11-30", expiresAt: null };
const none: Right = { status: "unreviewed", basis: "x", reviewedAt: null, expiresAt: null };
const prac = (competency: string): Practice => ({
  competency,
  scenario: "Cenário de devolutiva da equipe sobre prioridades.",
  choices: [{ text: "a", feedback: "f", fits: true }],
  recall: { question: "q", answer: "a" },
  review: { question: "q", answer: "a" },
  observe: "Observe se a atualização combinada aconteceu.",
});
function ep(over: Partial<Episode> & { id: string }): Episode {
  return {
    providerId: "autor_titulo_exemplo",
    provider: "TED",
    titleOriginal: "Original",
    titlePt: "Escuta e devolutiva no trabalho",
    speaker: "Autora Exemplo",
    year: 2011,
    durationSec: 600,
    captions: "pt_br_confirmed",
    rights: { cover: none, embed: ok, transcript: none, aiUse: ok },
    editorial: { status: "published", version: 1, reviewedAt: "2026-11-30", reviewer: "Editor" },
    tags: {
      themes: ["escuta", "devolutiva"],
      lenses: ["Q2"],
      dimensions: ["relacionamentos"],
      profiles: ["lideranca", "colaborador"],
      competencies: ["ouvir"],
    },
    mapping: { perma: "R", fib: "F", ods: "O", kind: "editorial_approximation" },
    ficha: {
      preQuestion: "?",
      presents: {
        text: "A palestrante apresenta a escuta ativa e o resumo do que foi dito antes de responder.",
        speakerAttribution: "Autora, 2011",
        verifiedAgainstSource: false,
      },
      research: [],
      experiment: { lideranca: prac("Resumir e dar retorno"), colaborador: prac("Pedir clareza") },
      didacticAdaptation: "adaptação",
      quiz: [],
      cards: [],
      reflection: "r",
    },
    ...over,
  } as Episode;
}

describe("elegibilidade por superfície", () => {
  test("publicado com direito autorizado libera player e IA; capa sem direito não", () => {
    const e = ep({ id: "A" });
    expect(surfaceEligibility(e, "player", NOW).ok).toBe(true);
    expect(surfaceEligibility(e, "ai", NOW).ok).toBe(true);
    expect(surfaceEligibility(e, "cover", NOW)).toEqual({
      ok: false,
      reasons: ["direito não revisado"],
    });
  });
  test("direito revogado, vencido ou em revisão retira o ativo", () => {
    expect(
      surfaceEligibility(
        ep({ id: "A", rights: { ...ep({ id: "A" }).rights, embed: { ...ok, status: "revoked" } } }),
        "player",
        NOW,
      ).reasons,
    ).toEqual(["direito revogado"]);
    expect(
      surfaceEligibility(
        ep({
          id: "A",
          rights: {
            ...ep({ id: "A" }).rights,
            embed: { ...ok, expiresAt: "2026-11-01T00:00:00Z" },
          },
        }),
        "player",
        NOW,
      ).reasons,
    ).toEqual(["direito vencido"]);
    expect(
      surfaceEligibility(
        ep({
          id: "A",
          rights: { ...ep({ id: "A" }).rights, embed: { ...ok, status: "pending_review" } },
        }),
        "player",
        NOW,
      ).reasons,
    ).toEqual(["direito em revisão"]);
  });
  test("episódio em revisão só aparece na prévia editorial, e a prévia não afrouxa direito", () => {
    const e = ep({
      id: "A",
      editorial: { status: "in_review", version: 1, reviewedAt: null, reviewer: null },
      rights: { ...ep({ id: "A" }).rights, embed: { ...ok, status: "pending_review" } },
    });
    expect(isInCatalog(e, NOW)).toBe(false);
    expect(isInCatalog(e, NOW, { preview: true })).toBe(true);
    expect(surfaceEligibility(e, "player", NOW, { preview: true }).ok).toBe(false);
  });
  test("episódio retirado some de tudo, até na prévia", () => {
    const e = ep({
      id: "A",
      editorial: { status: "withdrawn", version: 2, reviewedAt: null, reviewer: null },
    });
    expect(isInCatalog(e, NOW, { preview: true })).toBe(false);
    expect(surfaceEligibility(e, "ai", NOW, { preview: true }).ok).toBe(false);
  });
});

describe("URLs oficiais", () => {
  test("só de identificador validado", () => {
    expect(watchUrl("a_b_c")).toBe("https://www.ted.com/talks/a_b_c");
    expect(embedUrl("a_b_c")).toBe("https://embed.ted.com/talks/a_b_c?language=pt-br");
    expect(embedUrl("a_b_c", null)).toBe("https://embed.ted.com/talks/a_b_c");
    expect(embedUrl("../etc/passwd")).toBeNull();
    expect(embedUrl("a_b_c", "pt-br&x=1")).toBeNull();
    expect(watchUrl("javascript:alert(1)")).toBeNull();
  });
});

describe("catálogo", () => {
  const eps = [
    ep({ id: "A" }),
    ep({
      id: "B",
      titlePt: "Flow e engajamento",
      speaker: "Outro Autor",
      durationSec: 1500,
      captions: "unverified",
      tags: {
        themes: ["fluxo"],
        lenses: ["Q4"],
        dimensions: ["engajamento"],
        profiles: ["rh"],
        competencies: ["ajustar desafio"],
      },
    }),
    ep({ id: "C", editorial: { status: "draft", version: 1, reviewedAt: null, reviewer: null } }),
  ];
  test("busca por título, autor, tema e competência, sem acento", () => {
    expect(searchCatalog(eps, { query: "ESCUTA" }, NOW).map((e) => e.id)).toEqual(["A"]);
    expect(searchCatalog(eps, { query: "outro autor" }, NOW).map((e) => e.id)).toEqual(["B"]);
    expect(searchCatalog(eps, { query: "desafio" }, NOW).map((e) => e.id)).toEqual(["B"]);
  });
  test("filtros por lente, dimensão, perfil, duração e legenda; rascunho nunca entra", () => {
    expect(searchCatalog(eps, { lens: "Q4" }, NOW).map((e) => e.id)).toEqual(["B"]);
    expect(searchCatalog(eps, { dimension: "relacionamentos" }, NOW).map((e) => e.id)).toEqual([
      "A",
    ]);
    expect(searchCatalog(eps, { profile: "rh" }, NOW).map((e) => e.id)).toEqual(["B"]);
    expect(searchCatalog(eps, { duration: "long" }, NOW).map((e) => e.id)).toEqual(["B"]);
    expect(searchCatalog(eps, { captions: "pt_br_confirmed" }, NOW).map((e) => e.id)).toEqual([
      "A",
    ]);
    expect(searchCatalog(eps, {}, NOW).map((e) => e.id)).toEqual(["A", "B"]);
  });
  test("sem duração verificada não casa com filtro de duração", () => {
    expect(searchCatalog([ep({ id: "Z", durationSec: null })], { duration: "short" }, NOW)).toEqual(
      [],
    );
  });
});

describe("recomendação explicável", () => {
  const eps = [
    ep({ id: "A" }),
    ep({
      id: "B",
      tags: {
        themes: ["fluxo"],
        lenses: ["Q4"],
        dimensions: ["engajamento"],
        profiles: ["lideranca"],
        competencies: [],
      },
    }),
  ];
  const sig = (over: Partial<AggregateSignal> = {}): AggregateSignal => ({
    dimension: "satisfacao_empresa",
    lens: "Q2",
    published: true,
    authorizedForSession: true,
    suppressed: false,
    ...over,
  });
  const ctx = {
    now: NOW,
    role: "lideranca" as const,
    moduleEnabled: true,
    phase: "Q2" as const,
    signals: [sig()],
  };

  test("leitura agregada autorizada vira motivo, sem afirmar nada sobre a equipe", () => {
    const r = recommend(eps, ctx);
    expect(r.items[0]!.episode.id).toBe("A");
    expect(r.items[0]!.basis).toBe("sinal_agregado");
    expect(r.items[0]!.reasons[0]).toContain("não diz o que ocorre na sua equipe");
    expect(r.items[0]!.competency).toBe("Resumir e dar retorno");
  });
  test("leitura protegida ou não autorizada cai na curadoria por fase e papel e explica isso", () => {
    for (const s of [
      sig({ suppressed: true }),
      sig({ authorizedForSession: false }),
      sig({ published: false }),
    ]) {
      const r = recommend(eps, { ...ctx, signals: [s] });
      expect(r.items[0]!.basis).toBe("fase_e_papel");
      expect(r.items[0]!.signalNote).toContain("protegida");
      expect(JSON.stringify(r.items[0])).not.toContain("satisfacao_empresa");
    }
    expect(recommend(eps, { ...ctx, signals: [] }).items[0]!.signalNote).toContain(
      "Não há leitura publicada",
    );
  });
  test("módulo desabilitado, sem papel, sem tarefa para o perfil e dispensados não recomendam", () => {
    expect(recommend(eps, { ...ctx, moduleEnabled: false }).items).toEqual([]);
    expect(recommend(eps, { ...ctx, role: null }).empty).toContain("papel");
    expect(recommend(eps, { ...ctx, role: "sst" }).items).toEqual([]);
    expect(recommend(eps, { ...ctx, dismissed: ["A", "B"] }).empty).toContain(
      "explore a biblioteca",
    );
  });
  test("preferência só desempata opções igualmente pertinentes", () => {
    const two = [
      ep({ id: "A" }),
      ep({
        id: "B",
        tags: { ...ep({ id: "B" }).tags, themes: ["escuta", "devolutiva", "tema_x"] },
      }),
    ];
    const r = recommend(two, { ...ctx, signals: [], preferredTheme: "tema_x" });
    expect(r.items.map((i) => i.episode.id)).toEqual(["B", "A"]);
    const far = recommend(
      [
        ep({ id: "A" }),
        ep({ id: "C", tags: { ...ep({ id: "C" }).tags, lenses: ["Q5"], themes: ["tema_x"] } }),
      ],
      { ...ctx, signals: [], preferredTheme: "tema_x" },
    );
    expect(far.items[0]!.episode.id).toBe("A");
  });
  test("episódio fora do catálogo não é recomendado", () => {
    expect(
      recommend(
        [
          ep({
            id: "A",
            editorial: { status: "draft", version: 1, reviewedAt: null, reviewer: null },
          }),
        ],
        ctx,
      ).items,
    ).toEqual([]);
  });
});

describe("pergunte sobre este episódio (recuperação sobre fontes autorizadas)", () => {
  const eps = [ep({ id: "A" })];
  const corpus = buildCorpus(eps, NOW);
  const base = { now: NOW, orgId: "org-a" };

  test("responde com trechos rotulados e referência; separa palestra de pesquisa", () => {
    const a = ask("O que a palestrante apresenta sobre escuta ativa?", corpus, eps, base);
    expect(a.supported).toBe(true);
    if (a.supported) {
      expect(a.items[0]!.label).toContain("O que a palestra apresenta");
      expect(a.items[0]!.passage.citation.author).toBe("Autora Exemplo");
    }
  });
  test("sem suporte: resposta curta padrão e sugestão da ficha mais próxima", () => {
    const a = ask("Qual o efeito de bônus sobre rotatividade?", corpus, eps, base);
    expect(a).toEqual({ supported: false, message: NO_SUPPORT, suggestion: null });
    const b = ask("escuta no trabalho", [], eps, base);
    expect(b.supported).toBe(false);
    if (!b.supported) expect(b.suggestion?.episodeId).toBe("A");
  });
  test("direito de IA revogado retira o episódio da recuperação, mesmo com o índice antigo", () => {
    const revoked = [
      ep({ id: "A", rights: { ...ep({ id: "A" }).rights, aiUse: { ...ok, status: "revoked" } } }),
    ];
    expect(ask("escuta ativa palestrante resumo", corpus, revoked, base).supported).toBe(false);
    expect(buildCorpus(revoked, NOW)).toEqual([]);
  });
  test("troca de versão editorial invalida passagens indexadas antes", () => {
    const v2 = [
      ep({
        id: "A",
        editorial: { status: "published", version: 2, reviewedAt: "2026-12-01", reviewer: "E" },
      }),
    ];
    expect(ask("escuta ativa palestrante resumo", corpus, v2, base).supported).toBe(false);
    expect(ask("escuta ativa palestrante resumo", buildCorpus(v2, NOW), v2, base).supported).toBe(
      true,
    );
  });
  test("passagem com escopo de outra organização não vaza", () => {
    const mine = buildCorpus(eps, NOW).map((p) => ({ ...p, orgScope: "org-b" }));
    expect(
      ask("escuta ativa palestrante resumo", mine, eps, { ...base, orgId: "org-a" }).supported,
    ).toBe(false);
    expect(
      ask("escuta ativa palestrante resumo", mine, eps, { ...base, orgId: "org-b" }).supported,
    ).toBe(true);
  });
  test("referência inexistente no catálogo ou sem autoria é descartada", () => {
    const orphan = buildCorpus(eps, NOW).map((p) => ({ ...p, episodeId: "FANTASMA" }));
    expect(ask("escuta ativa palestrante resumo", orphan, eps, base).supported).toBe(false);
    const noAuthor = buildCorpus(eps, NOW).map((p) => ({
      ...p,
      citation: { ...p.citation, author: " " },
    }));
    expect(ask("escuta ativa palestrante resumo", noAuthor, eps, base).supported).toBe(false);
  });
  test("restringe ao episódio aberto; consulta é higienizada (e-mail, CPF, telefone)", () => {
    const two = [
      ...eps,
      ep({
        id: "B",
        titlePt: "Outro",
        ficha: {
          ...ep({ id: "B" }).ficha!,
          presents: {
            text: "A palestrante apresenta a escuta ativa e o resumo do que foi dito antes de responder.",
            speakerAttribution: "x",
            verifiedAgainstSource: false,
          },
        },
      }),
    ];
    const a = ask("escuta ativa palestrante resumo", buildCorpus(two, NOW), two, {
      ...base,
      episodeId: "B",
    });
    expect(a.supported && a.items.every((i) => i.passage.episodeId === "B")).toBe(true);
    expect(
      sanitizeQuery("meu email ana@x.com cpf 123.456.789-09 tel +55 11 91234-5678 escuta"),
    ).not.toMatch(/@|123\.456|91234/);
  });
});

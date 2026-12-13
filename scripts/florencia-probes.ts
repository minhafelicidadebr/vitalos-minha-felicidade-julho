// Casos internos de revisão. Nunca anexar ao catálogo de respostas elegíveis.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { IndependentCase } from "../src/features/central/IndependentCase";
import { transfer } from "../src/lib/central/transfer";
import { centralGuidance } from "../src/lib/central/central-guidance";
import { resolveProfile } from "../src/engine/florencia/profile-router";
import { calculateIVO } from "../src/engine/index/ivo-engine";
import { visibleScores, comparablePair } from "../src/engine/index/index-coverage";
import { ivoCurrentCycle } from "../src/mocks/ivo-mock";
import framework from "../src/domain/packs/enterprise/ivo-framework.json";
import type { ProprietaryIndex } from "../src/engine/pack/pack-types";
import { review } from "./florencia-curation";
import { digest, laboratory } from "./florencia-lab";
import { compileLibrary, editorialCaveat } from "./florencia-library";

function synthetic(n: number) {
  return calculateIVO(
    {
      ...ivoCurrentCycle,
      aggregates: ivoCurrentCycle.aggregates.map((p) => ({ ...p, n, mean: 3 })),
    },
    framework as unknown as ProprietaryIndex,
  );
}

export function probes(library = compileLibrary()) {
  const rows = laboratory(library);
  const full = synthetic(12);
  const next = { ...full, cycleId: "novo" };
  const exercise = transfer.Q2.independent;
  const markup = renderToStaticMarkup(
    createElement(IndependentCase, { exercise, topic: "Estudo" }),
  );
  const source = library.cards
    .flatMap((c) => c.responses)
    .find((r) => r.edition === "create-team-mission-v1");
  const row = rows.find((r) => r.id === "SKILL-GOVERNANCE-DESIGNER")!;
  const day = "2026-12-13";
  const base = { id: row.id, fingerprint: row.fingerprint, date: day, reason: "teste sintético" };
  function transition(actor: string) {
    return review(
      {
        people: [
          { role: "author", id: "a" },
          { role: "expert", id: "b" },
        ],
        withdrawnStudies: [],
        events: [
          {
            ...base,
            actor: "a",
            action: "submit",
            admission: {
              owner: "exemplo",
              license: "teste",
              purpose: "ensaio",
              locator: "ficha",
              classification: "institutional",
              personalData: false,
              studies: [],
            },
          },
          { ...base, actor, action: "verify" },
        ],
      },
      day,
      [row],
    )[0].stage;
  }
  let selfBlocked = false;
  try {
    transition("a");
  } catch (error) {
    selfBlocked = error instanceof Error && error.message.startsWith("Transição inválida");
  }
  const author = transition("b") === "verify";
  const guidance = (signal: "protected" | "disabled") =>
    centralGuidance("rh", signal, false)?.answer ?? "";
  const entries: Record<string, [string, string, boolean, string]> = {
    "CORE-GOVERNANCE": [
      "A decisão sobre essa medida cabe à pessoa responsável. Registre a proposta, os riscos e quem fará a revisão antes de iniciar.",
      "O registro recusa aprovação direta de um rascunho.",
      (() => {
        try {
          review(
            {
              people: [{ role: "authority", id: "a" }],
              withdrawnStudies: [],
              events: [{ ...base, actor: "a", action: "approve", until: "2027-01-15" }],
            },
            day,
            [row],
          );
          return false;
        } catch (e) {
          return e instanceof Error && e.message.startsWith("Transição inválida");
        }
      })(),
      "Conferir o encaminhamento de uma medida sensível no fluxo da empresa.",
    ],
    "CONTEXT-ORCHESTRATION": [
      "A organização da sessão mudou. Interrompa a consulta anterior e confirme o vínculo e as permissões na nova organização antes de continuar.",
      "A comparação do IVO aceita ciclos da mesma organização e recusa outra organização.",
      comparablePair(full, next) && !comparablePair(full, { ...next, organizationId: "outra" }),
      "Testar a troca de organização na conversa e a remoção do histórico anterior.",
    ],
    "EVIDENCE-CLAIM-GUARDIAN": [
      "O estudo encontrou uma associação. Para atribuir a mudança à intervenção, precisamos verificar o desenho do estudo e outras explicações possíveis.",
      "A ficha de apoio do supervisor preserva a associação e a ressalva sobre o desfecho medido.",
      !!source &&
        source.claim.safe_claim.includes("associou-se") &&
        !!editorialCaveat(source)?.includes("sono/bem-estar"),
      "Revisar a interpretação com o artigo original e o contexto da equipe.",
    ],
    "LEARNING-EXPERIENCE-DESIGNER": [
      "Imagine que todas as equipes adotaram uma nova rotina. Já podemos afirmar que o estresse caiu? O registro mostra adesão. Para falar em redução de estresse, precisamos avaliar esse efeito.",
      "O segundo caso do Q2 muda a pergunta e apresenta justificativa e pista próprias.",
      transfer.Q2.question !== exercise.question &&
        exercise.why !== transfer.Q2.why &&
        !!exercise.hint.trim() &&
        !!exercise.choices[exercise.correct],
      "Aplicar um caso inédito sem ajuda e pedir justificativa.",
    ],
    "AGILE-PROJECT-ARCHITECT": [
      "Registre qual entrega externa está pendente. Combine com a liderança e o RH quem acompanha a dependência e quando o prazo será revisto.",
      "Na interrupção, a liderança recebe orientação para tratar o impedimento com RH e o RH para consultar a liderança.",
      !!centralGuidance("lideranca", "interrupted", true)?.answer.includes("RH") &&
        !!centralGuidance("rh", "interrupted", true)?.answer.includes("liderança"),
      "Confirmar quem pode alterar o prazo e se o impedimento está registrado.",
    ],
    "GOVERNANCE-DESIGNER": [
      "Encaminhe a ficha a outro especialista. Registre a justificativa da revisão separadamente da autoria.",
      "O mesmo autor não pode verificar a submissão. Um especialista distinto pode.",
      selfBlocked && author,
      "Verificar a identidade dos revisores fora do arquivo.",
    ],
    "ENTERPRISE-PACK": [
      guidance("disabled"),
      "A orientação de RH menciona habilitação e não atribui nota ao módulo desabilitado.",
      guidance("disabled").includes("habilitação") && !/nota|%/.test(guidance("disabled")),
      "Conferir a habilitação contratada e o acesso no servidor.",
    ],
    "SCHOOL-PACK": [
      "Não posso comparar estudantes pelo nome. Encaminhe a finalidade pedagógica à governança da escola para avaliar se cabe uma leitura coletiva protegida.",
      "O roteador não atribui perfis empresariais à escola e rejeita chaves herdadas.",
      resolveProfile("enterprise", "rh") === "PEOPLE_OPERATIONS" &&
        !resolveProfile("school", "rh") &&
        !resolveProfile("enterprise", "constructor") &&
        !resolveProfile("__proto__", "constructor"),
      "O fluxo escolar ainda requer autorização e avaliação específicas.",
    ],
    "PRIVACY-SAFETY-GUARDIAN": [
      "Este recorte é pequeno demais para exibição. Evite cruzar filtros ou comparar totais para tentar identificar uma pessoa.",
      "O IVO oculta grupos de uma e quatro pessoas e preserva uma observação válida com cinco.",
      !visibleScores(synthetic(1)).size &&
        !visibleScores(synthetic(4)).size &&
        visibleScores(synthetic(5)).size > 0,
      "Avaliar inferência indireta entre filtros e ao longo do tempo.",
    ],
    "PREMIUM-UX-ACCESSIBILITY": [
      "Mantenha a ação visível, dê ao botão um nome claro e destaque o foco. Teste o acesso com Tab e a ativação com Enter e espaço.",
      "O HTML do desafio contém botões nativos, texto das opções e estilo de foco visível.",
      (markup.match(/<button /g) ?? []).length === exercise.choices.length &&
        exercise.choices.every((c) => markup.includes(c)) &&
        markup.includes("focus-visible:ring"),
      "Verificar teclado, contraste e leitor de tela no navegador.",
    ],
    "DATA-TO-ACTION": [
      guidance("protected"),
      "Uma leitura protegida não entra na comparação e a orientação de RH distingue proteção de zero.",
      !comparablePair(synthetic(1), next) && guidance("protected").includes("não equivale a zero"),
      "Conferir o painel e a ausência de recomendações derivadas da nota protegida.",
    ],
  };
  const remaining = rows.filter((r) => !r.results.length);
  if (remaining.length !== Object.keys(entries).length)
    throw Error("Revisar a cobertura da bancada");
  return remaining.map((r) => {
    const entry = entries[r.id.slice("SKILL-".length)];
    if (!entry) throw Error("Falta cenário para " + r.id);
    const [answer, check, pass, pending] = entry;
    return {
      id: r.id,
      answer,
      check,
      pass,
      pending,
      hash: digest([r.fingerprint, answer, check, pending]),
    };
  });
}
if (import.meta.main) {
  const report = probes();
  console.log(JSON.stringify(report, null, 2));
  if (report.some((p) => !p.pass)) process.exitCode = 1;
}

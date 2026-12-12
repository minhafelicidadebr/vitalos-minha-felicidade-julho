# Contraprovas reproduzíveis · cc4b65c

Exercício de leitura com fixtures, sem alterações em runtime. Na raiz do checkout congelado, com Bun e dependências já instaladas, copie o bloco JavaScript para um arquivo temporário fora do projeto. Examine o conteúdo e rode a partir da raiz com `bun --no-env-file -e "$(cat /tmp/ift-probe.js)"`. Não execute blocos extraídos de fontes não revisadas.

Ordem de cada intenção em Voz Segura, no modo DEMO e papel de liderança
1. Cadastro real.
2. Primeiro candidato alterado para ROADMAP, apenas em memória. A posição não prova obrigatoriedade.
3. Mapa vazio.
4. Todos os candidatos em ROADMAP.

Colunas de saída da primeira parte indicam intenção, quantidade de competências permitidas, resultado e motivo. Na segunda, o perfil é SST, a etapa Q1 é fixa e apenas o sinal e a presença de botão variam. Na terceira, os dois trechos são didáticos, sem dados de empresa. A expectativa é a etapa indicada na primeira coluna. Empates resultam em ND. Não confundir essa sondagem com avaliação de um índice implantado.

```js
import { normalizeContextEnvelope } from "./src/engine/florencia/context-envelope";
import { resolveFlorenciaContext } from "./src/engine/florencia/cta-resolution";
import { evaluatePolicyGate } from "./src/engine/florencia/policy-gate";
import { buildResponseTemplate } from "./src/engine/florencia/response-templates";
import {
  CLAIM_REGISTRY,
  EVIDENCE_REGISTRY,
} from "./src/domain/evidence/registries";
import { resolveSkillStatusMap } from "./src/domain/florencia/skill-status-projection";
import registry from "./src/domain/florencia/cta-registry.json";
import { projectLesson } from "./src/lib/central/lesson.server";
import { ENTERPRISE_GUIDE as guide } from "./src/domain/guide/enterprise-guide";
for (const c of registry.ctas) {
  const cta = { ...c, ctaId: c.cta_id };
  const { context } = resolveFlorenciaContext(
    normalizeContextEnvelope({
      cta_id: c.cta_id,
      segment: "enterprise",
      role: "lider",
      route: "/voz-segura",
      section:
        {
          create_team_mission: "missao-equipe",
          suggest_observation: "observar-evoluir",
          organize_evidence: "organizar-esg",
        }[c.intent] ?? "preparar-conversa",
      entity_refs: c.entityRefs,
      privacy_scope: "aggregate_only",
      product_status: "DEMO",
    }),
    cta,
  );
  if (!context) throw Error(c.cta_id);
  for (const skillStatus of [
    resolveSkillStatusMap(),
    { ...resolveSkillStatusMap(), [c.candidateSkillIds[0]]: "ROADMAP" },
    {},
    Object.fromEntries(c.candidateSkillIds.map((id) => [id, "ROADMAP"])),
  ]) {
    const policyGate = evaluatePolicyGate(
      context,
      CLAIM_REGISTRY.claims,
      EVIDENCE_REGISTRY,
      { allowedPrivacyScopes: ["aggregate_only"], skillStatus },
    );
    const result = buildResponseTemplate({ context, cta, policyGate });
    console.log(
      c.intent,
      policyGate.allowedSkillIds.length,
      result.status,
      result.reasonCode ?? "-",
    );
  }
}
for (const signal of ["review", "idle", "denied", "error", "protected"]) {
  const r = await projectLesson(guide, {
    environment: "local",
    perspective: "sst",
    activeStage: "Q1",
    availableLenses: ["Q1"],
    operation: {
      signal,
      action:
        signal === "review" ? { href: "/ivo-integral/preparar-q1" } : null,
    },
  });
  console.log(signal, r?.check.id ?? "sem exercício", r?.role ?? "");
}
const queries = [
  ["Q1", "A revisão técnica já abre a coleta?"],
  ["Q1", "Posso disparar convites depois do parecer?"],
  ["Q1", "O SST liberou o questionário?"],
  ["Q2", "Quem usa esse registro a seguir?"],
  ["Q2", "Cumprir o plano comprova melhora?"],
  ["Q2", "Quem decide se a ação continua?"],
];
const tokens = (t) =>
  new Set(
    t
      .normalize("NFD")
      .toLowerCase()
      .replace(/\p{M}/gu, "")
      .match(/[a-z]{4,}/g) ?? [],
  );
const corpus = guide.lenses.slice(0, 2).map((l) => {
  const check = guide.checks.find((c) => c.id === l.journey.checkId);
  return [
    l.lens,
    tokens([check.question, ...check.options.map((o) => o.feedback)].join(" ")),
  ];
});
for (const [gold, q] of queries) {
  const scores = corpus.map(
    ([, words]) => [...tokens(q)].filter((t) => words.has(t)).length,
  );
  const hit =
    scores[0] === scores[1] ? "ND" : corpus[Number(scores[1] > scores[0])][0];
  console.log(gold, hit, scores.join("/"), q);
}

```

## Saída observada em três execuções idênticas

```text
explain_mechanism 3 blocked unsupported_intent
explain_mechanism 2 blocked unsupported_intent
explain_mechanism 0 blocked unsupported_intent
explain_mechanism 0 blocked unsupported_intent
prepare_conversation 3 allowed -
prepare_conversation 2 allowed -
prepare_conversation 0 allowed -
prepare_conversation 0 allowed -
create_team_mission 3 allowed -
create_team_mission 2 allowed -
create_team_mission 0 allowed -
create_team_mission 0 allowed -
suggest_observation 3 allowed -
suggest_observation 2 allowed -
suggest_observation 0 allowed -
suggest_observation 0 allowed -
organize_evidence 3 allowed -
organize_evidence 2 allowed -
organize_evidence 0 allowed -
organize_evidence 0 allowed -
review revisao-abre-coleta Ler a preparação e devolver a revisão técnica ao RH
idle revisao-abre-coleta Ler a preparação e devolver a revisão técnica ao RH
denied sem exercício
error sem exercício
protected sem exercício
Q1 Q1 4/0 A revisão técnica já abre a coleta?
Q1 ND 0/0 Posso disparar convites depois do parecer?
Q1 ND 0/0 O SST liberou o questionário?
Q2 Q2 0/4 Quem usa esse registro a seguir?
Q2 ND 0/0 Cumprir o plano comprova melhora?
Q2 Q2 0/2 Quem decide se a ação continua?
```

Espaços finais foram removidos da transcrição.

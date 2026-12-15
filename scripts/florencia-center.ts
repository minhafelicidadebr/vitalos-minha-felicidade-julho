import { probes } from "./florencia-probes";
import { compileLibrary, editorialCaveat } from "./florencia-library";
import { laboratory } from "./florencia-lab";
import { review, schema } from "./florencia-curation";
import ledger from "../docs/ai/florencia/curadoria.json";
import { editions, projectPractice } from "../src/lib/central/practice.server";

const esc = (s: string) => Bun.escapeHTML(s);
const states: Record<string, [string, string]> = {
  draft: [
    "Rascunho",
    "Autor · documentar finalidade, direitos, origem e limites antes de submeter.",
  ],
  submit: [
    "Submetida",
    "Especialista · conferir o estudo original, população e limites da afirmação.",
  ],
  verify: ["Verificada", "Privacidade · conferir minimização e risco de identificação."],
  clear: [
    "Privacidade revisada",
    "Autoridade · decidir sobre a edição e definir o fim da vigência.",
  ],
  approve: ["Aprovada", "Autoridade · conferir vigência e decidir sobre publicação editorial."],
  publish: [
    "Vigente",
    "Acompanhar fontes e validade. O uso na plataforma exige autorização própria.",
  ],
  return: ["Devolvida", "Autor · revisar a justificativa e corrigir o conteúdo."],
  suspend: ["Suspensa", "Autor · corrigir o impedimento antes de nova submissão."],
  revoke: ["Revogada", "Manter a edição fora de uso. Uma nova edição exige nova revisão."],
  replace: ["Substituída", "Consultar a edição sucessora antes de qualquer uso."],
  expired: ["Vencida", "Autoridade · conferir o histórico e iniciar nova revisão."],
  source_withdrawn: ["Fonte retirada", "Bloquear uso e verificar todas as fichas afetadas."],
  regression: ["Falha técnica", "Corrigir a regressão e repetir a avaliação antes de prosseguir."],
};
const profiles = {
  rh: "RH",
  lideranca: "Liderança",
  sst: "SST",
  colaborador: "Colaborador",
  direcao: "Direção",
};
async function practices() {
  return Promise.all(
    (Object.keys(profiles) as (keyof typeof profiles)[]).map(async (role) => {
      const lens = role === "sst" ? "Q1" : "Q2";
      const item = await projectPractice({
        perspective: role,
        roleLabel: profiles[role],
        environment: "local",
        activeStage: lens,
        availableLenses: [lens],
        tasks: [],
        grantedCapabilities: [],
        operation: { signal: "idle", action: null, reason: "" },
      });
      const edition = editions[role];
      const title = profiles[role] + " · v" + esc(edition.version);
      if (!item)
        return {
          failed: edition.state !== "withdrawn",
          html:
            "<p>" +
            title +
            " · " +
            (edition.state === "withdrawn" ? "Retirado" : "Revisão indisponível") +
            "</p>",
        };
      const { prompt, response, transfer: t } = item.content;
      return {
        failed: false,
        html: `<details><summary>${title} · em revisão local</summary>
 <p>${esc(prompt)}</p><p>${esc(response)}</p><h3>Aplicação</h3><p>${esc(t.question)}</p>
 <ol>${t.choices.map((c, i) => `<li>${esc(c)}<br><strong>${i === t.correct ? "Gabarito" : "Pista"}</strong> · ${esc(i === t.correct ? t.why : t.hints[i])}</li>`).join("")}</ol>
 <small>SHA-256 · ${esc(edition.digest)}</small></details>`,
      };
    }),
  );
}

export async function center(day: string, raw: unknown = ledger) {
  const data = schema.parse(raw);
  const library = compileLibrary();
  const rows = review(data, day, laboratory(library));
  const cases = await practices();
  const diagnostics = probes(library);
  const checks = rows.flatMap((r) => r.results);
  const groups = [
    {
      id: "block",
      title: "Impedimentos",
      items: rows.filter((r) =>
        ["regression", "source_withdrawn", "expired", "revoke", "replace", "suspend"].includes(
          r.reason,
        ),
      ),
    },
    { id: "tested", title: "Com respostas avaliadas", items: [] as typeof rows },
    { id: "pending", title: "Sem respostas avaliadas", items: [] as typeof rows },
  ];
  for (const row of rows)
    if (!groups[0].items.includes(row)) groups[row.results.length ? 1 : 2].items.push(row);
  function card(row: (typeof rows)[number]) {
    const source = library.cards.find((c) => c.skill_id === row.id)!;
    const probe = diagnostics.find((p) => p.id === row.id);
    const [label, next] = states[row.reason];
    const events = data.events.filter((e) => e.id === row.id);
    const withdrawals = data.withdrawnStudies.filter((w) => row.sources.includes(w.study));
    return `<details><summary>${esc(row.name)} <span>${label} · v${esc(row.version)}</span></summary>
 <p>${esc(source.contract.purpose)}</p>
 <aside>${next}${!row.results.length ? " Conferir a proposta abaixo antes de criar uma resposta para a aplicação." : ""}</aside>
 <h3>Critério de avaliação</h3><p>${esc(source.evaluation.scenario)}</p><p><b>Esperado</b> · ${esc(source.evaluation.expected)}</p>
 ${
   probe
     ? `<h3>Ensaio interno · sem validação da resposta no produto</h3>
 <p><b>Texto para revisão</b> · ${esc(probe.answer)}</p>
 <p><b>${probe.pass ? "Regra verificada" : "Falha na verificação"}</b> · ${esc(probe.check)}</p>
 <aside>Falta verificar · ${esc(probe.pending)}</aside><small>Impressão do ensaio · ${probe.hash}</small>`
     : ""
 }
 ${source.responses.map((r) => `<h3>${esc(r.studyId)} · ${esc(r.profile)} · ${esc(r.scope)}</h3><p>${esc(r.claim.safe_claim)}</p><p><b>Limite</b> · ${esc(editorialCaveat(r) ?? "Sem ressalva cadastrada. Conferir o estudo original.")}</p><small>${esc(r.citation)} · DOI ${esc(r.doi ?? "indisponível")}</small>`).join("")}
 ${row.results.length ? `<h3>Testes da resposta</h3><ul>${row.results.map((c) => `<li>${c.pass ? "Passou" : "Falhou"} · ${esc(c.edition)} · ${esc(c.name)} · esperado ${esc(c.expected)} · observado ${esc(c.actual)}</li>`).join("")}</ul>` : ""}
 <h3>Histórico editorial</h3><small>SHA-256 · ${row.fingerprint}</small>
 <p>Etapa registrada · ${states[row.stage][0]}${row.until ? " · sem vigência a partir de " + esc(row.until) : ""}</p>
 ${events.length ? events.map((e) => `<p>${esc(e.date)} · ${states[e.action][0]} · ${e.fingerprint === row.fingerprint ? "edição atual" : "outra edição"}<br>${esc(e.reason)}<br><small>${e.fingerprint}</small></p>`).join("") : "<p>Sem decisões registradas.</p>"}
 ${withdrawals.map((w) => `<aside>${esc(w.date)} · retirada de ${esc(w.study)} · ${esc(w.reason)}</aside>`).join("")}
 </details>`;
  }
  const html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
 <title>FlorêncIA · Centro de Curadoria</title><style>
 *{box-sizing:border-box}body{background:#f3f5ef;color:#173b35;font:1rem/1.55 system-ui;margin:0;overflow-wrap:anywhere}
 main{max-width:980px;margin:auto;padding:clamp(14px,4vw,44px)}header{background:#113e39;color:white;padding:clamp(18px,4vw,38px);border-radius:20px}
 h1,h2{font-family:Georgia,serif;font-weight:500;line-height:1.15}h1{font-size:clamp(2rem,6vw,3.4rem);margin:12px 0}h2{margin-top:2rem}
 nav{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px}a{border-radius:22px;background:#daf2c4;color:#123731;padding:10px 16px}
 details,aside{border-radius:14px;padding:0 18px;background:white;margin:10px 0;border:1px solid #d5ded6}details[open]{padding-bottom:16px}
 summary{cursor:pointer;font-weight:650;padding:16px 0}summary span,small{color:#41635b;font-weight:400;font-size:.9rem}summary span{display:inline-block;margin-left:8px}
 aside{background:#fff5d7;padding:14px;color:#573e16}li{margin-bottom:10px}:focus-visible{outline:3px solid #bd5d08;outline-offset:3px}
 </style><main><header>VITALOS / FlorêncIA · Revisão local · ${esc(day)}
 <h1>Centro de Curadoria</h1>
 <p>${rows.filter((r) => r.editorialCurrent).length} de ${rows.length} competências com vigência editorial · ${checks.filter((c) => c.pass).length} de ${checks.length} testes técnicos aprovados</p>
 <p>${diagnostics.filter((p) => p.pass).length} de ${diagnostics.length} verificações complementares passaram. Os ensaios ficam fora do catálogo de respostas.</p>
 <nav>${groups.map((g) => `<a href="#${g.id}">${g.title} · ${g.items.length}</a>`).join("")}<a href="#cases">Ensaios · ${cases.length}</a></nav></header>
 <p>Consulta interna. Os testes verificam regras de resposta. A validade científica, a aprendizagem e a autorização de uso exigem verificações próprias.</p>
 ${groups.map((g) => `<section id="${g.id}"><h2>${g.title} · ${g.items.length}</h2>${g.items.map(card).join("") || "<p>Nenhuma ficha nesta fila.</p>"}</section>`).join("")}
 <section id="cases"><h2>Ensaios por perfil</h2><p>Material de revisão com gabaritos. Mantenha fora dos canais de clientes.</p>${cases.map((c) => c.html).join("")}</section></main></html>`;
  return {
    html,
    failed:
      diagnostics.some((p) => !p.pass) ||
      checks.some((c) => !c.pass) ||
      cases.some((c) => c.failed),
  };
}
if (import.meta.main) {
  const report = await center(process.argv[2] ?? new Date().toISOString().slice(0, 10));
  console.log(report.html);
  if (report.failed) process.exitCode = 1;
}

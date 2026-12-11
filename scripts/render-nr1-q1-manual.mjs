import { mkdir, readFile, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const output = new URL("public/manuais/", root);
const guide = JSON.parse(await readFile(new URL("src/domain/guide/nr1-q1-manual.json", root), "utf8"));
const escape = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
const source = (id, label) => {
  const [title, href] = guide.sources[id];
  return `<a href="${escape(href)}">${escape(label ?? title)}</a>`;
};
const paragraph = (value) => `<p>${escape(value)}</p>`;
const note = (title, value) => `<aside><h3>${escape(title)}</h3>${paragraph(value)}</aside>`;
const section = (id, title, content) => `
  <section class="sheet" id="${id}" aria-labelledby="title-${id}">
    <h2 id="title-${id}">${escape(title)}</h2>
    ${content}
  </section>`;
const logo = (dark = false) => `<img class="logo" src="../brand/vitalos/vitalos-logo-horizontal-on-${dark ? "dark" : "light"}.png" alt="Programa VitalOS" width="1200" height="299">`;
const layout = (title, content) => `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>${escape(title)} · VitalOS</title><link rel="stylesheet" href="manual.css"></head>
<body>${content}</body></html>`;

const sheets = guide.rows.map((row, index) => section(row.id, row.title, `
  <p class="kicker">Etapa ${index + 1} de ${guide.rows.length} · ${escape(row.reference)}</p>
  <div class="grid">
    <div class="panel"><h3>O que precisa acontecer</h3>${paragraph(row.requirement)}</div>
    <div class="panel"><h3>Onde a VitalOS ajuda</h3><p class="status">${escape(row.status)}</p>${paragraph(row.support)}</div>
    <div class="panel"><h3>O que a organização faz</h3>${paragraph(row.action)}</div>
    <div class="panel"><h3>Que evidência guardar</h3>${paragraph(row.evidence)}</div>
  </div>
  <p class="sources">${row.refs.map((id) => source(id)).join(" · ")}</p>
  <nav class="web" aria-label="Capítulos próximos"><a href="#percurso">Ver percurso completo</a>${guide.rows[index + 1] ? ` · <a href="#${guide.rows[index + 1].id}">Próxima etapa</a>` : ""}</nav>
`));

const manual = layout(guide.title, `
<a class="skip web" href="#manual">Pular para o conteúdo</a>
<header class="top web"><a href="./index.html">← Biblioteca de Manuais</a><a href="nr1-q1-v1.pdf" download>Baixar PDF</a></header>
<main id="manual">
  <section class="cover sheet" aria-labelledby="title-cover">
    ${logo(true)}
    <div class="cover-body">
      <p class="kicker">Guia institucional · Lente Q1</p>
      <h1 id="title-cover">${escape(guide.title)}</h1>
      <p class="subtitle">${escape(guide.subtitle)}</p>
      ${paragraph("Um percurso para RH, liderança, SST e representantes dos trabalhadores. Consulte a obrigação, escolha uma ação no trabalho e saiba o que documentar.")}
    </div>
    <div class="cover-footer">
      <p>Edição ${escape(guide.version)} · ${escape(guide.date)} · Instituto Felicidade para Todos</p>
      <p>Recorte psicossocial do trabalho · Material de orientação para revisão técnica</p>
    </div>
  </section>
  ${section("percurso", "Da escuta à revisão", `
    <p>O Gerenciamento de Riscos Ocupacionais (GRO) organiza a prevenção. O Q1 apoia etapas do recorte psicossocial. Use o mapa para localizar a sua próxima decisão.</p>
    <ol class="flow">${guide.rows.map(({ id, title }) => `<li><a href="#${id}">${escape(title)}</a></li>`).join("")}</ol>
    ${note("Três evidências diferentes", "A fonte oficial fundamenta a obrigação. A prova do produto informa o que funcionou e em qual ambiente. A evidência da empresa mostra o que aconteceu na organização.")}
    <p><b>Referência do produto.</b> Ensaio local da Onda 2 em <code>8000544</code>. O relatório registra 5.256 testes e 54 verificações de jornada. A interpretação desta edição permanece vinculada à versão ensaiada. ${source("onda2", "Consultar relatório")}</p>
    <ul class="chapters"><li><a href="#protegido">Como orientar quando a leitura fica indisponível</a></li><li><a href="#praticar">Praticar com um segundo caso</a></li><li><a href="#conferir">Conferir condições, responsáveis e fontes</a></li></ul>`)}
  ${sheets.join("")}
  ${section("protegido", "Quando a leitura está indisponível", `
    <p class="status">Regra de produto · ensaio local da Onda 2</p>
    <p>Na versão de referência, quando um recorte exige retenção, a leitura por grupos e o total da adesão ficam indisponíveis. Na visão do SST ficam retidos também os recortes e o total da triagem. O texto orienta a escuta coletiva e a tela não informa a causa da indisponibilidade.</p>
    <ol class="decision">
      <li><b>RH</b><span>Organize uma conversa sobre a atividade e combine encaminhamento com SST.</span></li>
      <li><b>Liderança</b><span>Pergunte onde a rotina gera conflito ou sobrecarga. Evite atribuir adesão a turnos ou pessoas.</span></li>
      <li><b>SST designado</b><span>Use apenas o fluxo protegido autorizado. No ensaio a pendência aparece em todo ciclo, com ou sem relato. Encaminhe de acordo com o cenário fictício.</span></li>
    </ol>
    ${note("Onde termina o ensaio", "O encaminhamento real da pendência continua bloqueado na referência. A organização mantém os canais formais de acolhimento e os responsáveis definidos.")}
    <p class="sources">${source("onda2")}</p>`)}
  ${section("praticar", "Pratique a decisão antes da reunião", `
    ${note("Caso resolvido · Equipe Horizonte", guide.caseStudy.scenario)}
    ${paragraph(guide.caseStudy.example)}
    <h3>Agora resolva uma segunda situação</h3>${paragraph(guide.caseStudy.exercise)}
    <details class="web feedback"><summary>Conferir a decisão sugerida</summary>${paragraph(guide.caseStudy.answer)}</details>
    <div class="print feedback"><h3>Feedback · consulte depois de responder</h3>${paragraph(guide.caseStudy.answer)}</div>
    ${note("Retomada", guide.caseStudy.revisit)}
    <p class="sources">${source("ies")}</p>`)}
  ${section("conferir", "Condições para avançar", `
    <p>Antes de operar com dados reais, confira o ambiente homologado, instrumento, regras de uso e cálculo, critérios técnicos, comunicação e fluxo de acolhimento. Identifique quem aprova cada etapa e onde a evidência será guardada.</p>
    ${note("Instrumento e proteção", "A NR-1 admite abordagens adequadas ao contexto. Confirme a versão e as condições de uso de qualquer questionário. Limiares de publicação e cortes internos da plataforma têm função própria e não equivalem a parâmetros normativos.")}
    ${note("Responsabilidades e situações especiais", "Avalie a aplicabilidade de AET, emergências, contratadas e regimes especiais com os responsáveis da organização. Consulte o texto vigente para exigências e exceções de cada caso.")}
    <p>Use o Manual Q1 Onda 2 para preparar o teste de compreensão do IFT. Mostre a tela fictícia antes de explicar a proteção e confronte a ação escolhida, o responsável e o limite do que se pode inferir.</p>
    <h3>Referências</h3>
    <ul class="sources">${Object.keys(guide.sources).map((id) => `<li>${source(id)}</li>`).join("")}</ul>`)}
</main>
<footer class="bottom web"><a href="#manual">Voltar ao início</a><a href="./index.html">Biblioteca de Manuais</a></footer>`);

const library = layout("Biblioteca de Manuais", `
<header class="top"><a href="/ivo-integral/guia">← Guia da minha jornada</a></header>
<main class="library">
  <section class="cover library-cover">
    ${logo(true)}
    <p class="kicker">Orientação institucional</p>
    <h1>Biblioteca de Manuais</h1>
    <p>Consulte o método, confira a evidência disponível e encontre a próxima tarefa.</p>
  </section>
  <div class="shelf">
    <div id="manual-search" hidden>
      <label for="manual-query"><b>Buscar por tema, papel ou etapa</b></label>
      <input id="manual-query" type="search" placeholder="Ex.: SST ou preparação" autocomplete="off">
      <p id="manual-count" role="status"></p>
    </div>
    <div class="grid">
    <article class="panel" data-manual="NR-1 GRO SST CIPA liderança RH Q1 mensurar avaliar prevenção">
      <p class="kicker">Q1 · Método e requisitos</p>
      <h2>${escape(guide.title)}</h2>
      <p>${escape(guide.subtitle)}. Consulte o percurso da escuta à revisão e as responsabilidades de cada etapa.</p>
      <p class="status">Edição ${escape(guide.version)} · ${escape(guide.date)}</p>
      <a class="action" href="nr1-q1-v1.html">Ler manual</a>
      <a class="action secondary" href="nr1-q1-v1.pdf" download>Baixar PDF da NR-1</a>
    </article>
    <article class="panel" data-manual="Q1 onda 2 SST liderança RH preparação revisão mensurar IFT">
      <p class="kicker">Q1 · Operação e ensaio</p>
      <h2>Manual VitalOS Q1 · Onda 2</h2>
      <p>Passo a passo da preparação, revisão do SST e teste de compreensão com o IFT.</p>
      <p class="status">Edição de dezembro de 2026</p>
      <a class="action secondary" href="q1-onda2.pdf" download>Baixar Manual Q1 Onda 2</a>
    </article>
    </div>
  </div>
</main><script type="module" src="library.js"></script>`);

await mkdir(output, { recursive: true });
await Promise.all([
  writeFile(new URL("nr1-q1-v1.html", output), manual),
  writeFile(new URL("index.html", output), library),
]);

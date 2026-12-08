import { evidence, scheduleNote, themes, type DecisionDocument } from "./decision";

export interface CampaignSlide {
  section: string;
  title: string;
  body: string;
  source?: string;
}

export function createCampaignSlides(document: DecisionDocument): CampaignSlide[] {
  const { proposal, theme, schedule } = document;
  const source = theme === "voice";
  return [
    { section: "Contexto", title: themes[theme].name, body: themes[theme].signal },
    { section: "Proposta", title: proposal.title, body: proposal.description },
    {
      section: "Participação",
      title: "Quem pode participar e em que condições",
      body: [
        proposal.audience,
        proposal.resources,
        schedule && scheduleNote(schedule),
        proposal.caution,
      ]
        .filter(Boolean)
        .join("\n\n"),
    },
    {
      section: "Acompanhamento",
      title: "Combinados para a revisão",
      body: [proposal.owner, proposal.timing, proposal.measure].join("\n\n"),
    },
    {
      section: "Evidência",
      title: source ? "O que sabemos e o que vamos verificar" : "O que vamos investigar",
      body: source
        ? [evidence.name, evidence.finding, evidence.limit].join("\n\n")
        : "A proposta orienta uma investigação temática. A ligação a uma intervenção específica exige curadoria científica.",
      source: source ? evidence.url : undefined,
    },
  ];
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (mark) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[mark];
  });
}

export function campaignHtml(slides: CampaignSlide[]) {
  const contents = slides
    .map(
      ({ section, title, body, source }, index) => `
    <section id="slide-${index + 1}" aria-labelledby="title-${index + 1}">
      <header><span>VitalOS · Criativamente</span><span>Demonstração · ${index + 1} de ${slides.length}</span></header>
      <p class="eyebrow">${escapeHtml(section)}</p>
      <h2 id="title-${index + 1}">${escapeHtml(title)}</h2>
      <p class="copy">${escapeHtml(body)}</p>
      ${source === evidence.url ? `<a class="cta" href="${evidence.url}">Consultar o estudo original</a>` : ""}
    </section>`,
    )
    .join("");
  const links = slides
    .map(({ section }, index) => `<a href="#slide-${index + 1}">${escapeHtml(section)}</a>`)
    .join("");
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Criativamente · Apresentação demonstrativa</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#091811;color:#fcfbf4;font-family:system-ui,sans-serif}main,nav{max-width:68rem;margin:auto;padding:1rem}nav{display:flex;gap:.65rem;flex-wrap:wrap}a{color:#ffe1a0}a:focus-visible{outline:3px solid #e5c370;outline-offset:4px}section{padding:clamp(1rem,5vw,4rem);background:#142920;border:1px solid #456151;border-top:3px solid #d6ae5b;border-radius:1rem;margin-block-end:1rem;min-height:min(65vh,35rem);break-inside:avoid}header{display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;color:#d8e6dd;font-size:.85rem}.eyebrow{color:#ffe1a0;margin:2rem 0 .5rem}h2,h1{font-family:Georgia,serif;line-height:1.12}h2{font-size:clamp(1.8rem,5vw,3.5rem);margin:0 0 1.25rem}.copy{white-space:pre-wrap;line-height:1.65;max-width:60ch}.copy,h2{overflow-wrap:anywhere}.cta{display:inline-block;padding:.8rem 1rem;border-radius:.65rem;background:#e5c370;color:#11231a;font-weight:650}@media print{body{background:white;color:#11231a}nav,h1{display:none}main{padding:0}section{background:white;color:#11231a;border-color:#657e70;break-after:page;min-height:0}section:last-child{break-after:auto}header,.eyebrow,a{color:#245344}.cta{background:white;border:1px solid #245344}}
</style></head>
<body><nav aria-label="Seções da apresentação">${links}</nav><main><h1>Apresentação demonstrativa</h1>${contents}</main></body></html>`;
}

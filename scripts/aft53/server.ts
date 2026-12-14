import { change, start, visible } from "./policy";
const file = (name: string) => Bun.file(import.meta.dir + "/" + name);
const [css, study, studio, rede] = await Promise.all(
  ["base.css", "study.html", "studio.html", "rede.html"].map((n) => file(n).text()),
);
const roles = new Map(
  Object.entries({
    rh: "RH",
    autor: "Autor",
    revisor: "Revisor",
    alfa: "Alfa · Atendimento",
    fora: "Alfa · Outra equipe",
    beta: "Beta",
    ift: "Origem",
  }),
);
const s = start();
const root = "http://127.0.0.1:5363";
const headers = {
  "Cache-Control": "no-store",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy":
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; media-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'",
};
const deny = () => new Response("Indisponível", { status: 404, headers });
function page(role: string, path: string) {
  const now = Date.now();
  const catalog = path === "biblioteca";
  const open = visible(s, role, now, catalog);
  const action = (op: string, label: string) =>
    `<form method="post" action="/${role}/${op}"><input type="hidden" name="revision" value="${s.revision}"><button class="solid">${label}</button></form>`;
  let title = "Uma descoberta para hoje",
    body = "",
    extra = "";
  if (!s.live) {
    title = "Experiência suspensa";
    body = "A origem suspendeu o ensaio. Reinicie o servidor para recomeçar.";
  } else if (role === "rh") {
    title = "Curadoria da Academia";
    body = `<div class="two"><article class="card spaced"><b class="tag">AFT · Revisão IFT simulada · v1</b><h3>Radar de atenção</h3><p>Compare intervalos de atendimento. Experimente um acordo no Plano Se–Então.</p>${s.chosen ? "<b>Seleção confirmada</b>" : action("choose", "Selecionar edição")}</article>
<article class="card spaced"><b class="tag">Acervo privado · Alfa</b><h3>Passagem de turno</h3><p>${s.review ? "Edição 2 aprovada · somente texto" : s.corrected ? "Aguardando revisor" : s.draft ? "Prazo em conflito. Volte ao autor." : "Inicie o vídeo de exemplo em Autor."}</p></article></div>
<div class="card dark spaced"><span class="tag">Feed · Alfa · Atendimento · 60 segundos</span><h3>${!s.edition ? "Sem destaque" : (s.edition === "radar" ? "Radar" : "Turno") + (now < s.from ? " · agendado" : now < s.until ? " · ativo" : " · encerrado")}</h3>
<p>Motivo visível · Praticar a continuidade do atendimento. Uma publicação substitui a anterior.</p>
<div class="options">${s.chosen ? action("publish", "Publicar Radar") + action("schedule", "Agendar em 15 s") : ""}${s.review ? action("private", "Publicar Turno") : ""}${s.edition ? action("withdraw", "Retirar destaque") : ""}</div></div>`;
  } else if (role === "ift") {
    title = "Controle do ensaio";
    body =
      action("stop", "Suspender todo o ensaio") +
      action("disable", "Desligar novos processamentos");
  } else if (role === "autor" || role === "revisor") {
    title = role === "autor" ? "Estúdio da FlorêncIA" : "Revisão da edição";
    body =
      "<p>Material fictício · Vídeo sem som com legenda que simula a fala. Extração pré-programada, sem IA externa.</p>";
    if (!s.draft)
      body += s.pending
        ? "Preparando rascunho…"
        : !s.ingest
          ? "Processamento desligado"
          : role === "autor"
            ? action("begin", "Inserir vídeo de exemplo")
            : "Aguarde o autor.";
    else {
      body += `<div class="two"><video controls width="100%" src="/${role}/video"><track default kind="captions" srclang="pt" src="/${role}/legenda"></video><div class="card spaced"><b>v1 · Publicação bloqueada</b><p>08 s · Confirmar com a próxima equipe quem assume a fila.</p><p>21 s · Legenda diz quinta. O slide diz sexta. Consulte a fonte antes de usar o prazo.</p>${!s.corrected ? (role === "autor" ? action("correct", "Criar v2 só com o trecho de 08 s") : "Aguarde correção") : s.review ? "v2 aprovada" : role === "revisor" ? action("approve", "Aprovar v2 textual") : "v2 textual enviada para revisão"}</div></div>`;
      extra = studio
        .replaceAll("Fala", "Legenda")
        .replaceAll("fala", "legenda")
        .replace("Não houve processamento real de mídia", "Extração simulada");
    }
  } else {
    if (role === "alfa") body = '<a href="/alfa/biblioteca">Biblioteca AFT</a>';
    if (catalog || path === "aula") {
      if (!open) return deny();
      const radar = catalog || s.edition === "radar";
      title = radar ? "Radar de atenção" : "Passagem de turno";
      body = '<a href="/alfa">Voltar ao feed</a>';
      extra = radar
        ? study + rede
        : `<section class="sheet spaced"><span class="tag">Alfa · Edição 2 · Fonte 08–16 s</span><h2>Antes de sair, o que confirmar?</h2><details><summary>Revelar resposta</summary>Confirme com a próxima equipe quem assume a fila.</details><h3>No intervalo, você enviou uma mensagem. A passagem está confirmada?</h3><button onclick="document.querySelector('output').textContent='Enviar não garante que alguém assumiu. Que confirmação falta?'">Sim, enviei o aviso</button><button onclick="document.querySelector('output').textContent='Isso. A próxima equipe ainda precisa confirmar quem assume.'">Ainda preciso de confirmação</button><output></output></section>`;
    } else
      body += open
        ? `<article class="card dark spaced"><span class="tag">Escolha do RH · Alfa</span><h3>${s.edition === "radar" ? "Radar de atenção" : "Passagem de turno"}</h3>Praticar a continuidade do atendimento.<a href="/alfa/aula">Começar</a></article>`
        : "<p>Sem destaque disponível para este perfil.</p>";
  }
  const version =
    role === "alfa"
      ? visible(s, role, now)
        ? s.edition
        : String(s.live)
      : role === "beta" || role === "fora"
        ? String(s.live)
        : [s.revision, now >= s.from, now >= s.until].join("-");
  if (path === "estado") return new Response(version, { headers });
  return new Response(
    `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AFT · ${title}</title><style>${css}
.sheet{min-height:0}nav{position:static}nav [aria-current]{background:#286159}form{margin:0}summary{cursor:pointer;padding:12px}video{border-radius:14px}.sheet{overflow-wrap:anywhere}</style>
<nav>${[...roles].map(([id, label]) => `<a ${role === id ? 'aria-current="page"' : ""} href="/${id}">${label}</a>`).join("")}</nav>
<main><section class="sheet"><header><b class="brand">VitalOS</b><span class="tag">AFT · Ensaio local · ${roles.get(role)}</span></header><h2>${title}</h2>${body}</section>${extra}</main>
<script>
async function check(){try{const res=await fetch('/${role}/estado');const current=await res.text();
if(!res.ok)throw Error();
if('${path}'==='biblioteca'?current==='false'&&'${version}'!=='false':current!=='${version}')location.replace('/${role}'+('${path}'==='biblioteca'?'/biblioteca':''));else setTimeout(check,750)}catch{document.body.textContent='Não foi possível confirmar o acesso. Recarregue para tentar novamente.'}}
window.onpageshow=e=>{if(e.persisted)location.reload()};check()</script></html>`,
    { headers: { ...headers, "Content-Type": "text/html;charset=utf-8" } },
  );
}
Bun.serve({
  hostname: "127.0.0.1",
  port: 5363,
  async fetch(req) {
    const url = new URL(req.url);
    if (url.origin !== root) return deny();
    if (url.pathname === "/") return Response.redirect(root + "/rh");
    const [, role, path = "", ...rest] = url.pathname.split("/");
    if (!roles.has(role) || rest.length) return deny();
    if (req.method === "POST") {
      if (req.headers.get("origin") !== root) return deny();
      const data = await req.formData();
      if (data.get("revision") !== String(s.revision) || !change(s, role, path, Date.now()))
        return new Response("Ação indisponível ou versão alterada. Volte e recarregue.", {
          status: 409,
          headers,
        });
      if (path === "begin") setTimeout(() => change(s, "worker", "finish", Date.now()), 1200);
      return new Response(null, { status: 303, headers: { ...headers, Location: "/" + role } });
    }
    if (req.method !== "GET") return deny();
    if (
      ["video", "legenda"].includes(path) &&
      ["autor", "revisor"].includes(role) &&
      s.live &&
      s.draft
    )
      return new Response(file(path === "video" ? "turno.webm" : "turno.vtt"), { headers });
    if (!["", "estado", "biblioteca", "aula"].includes(path)) return deny();
    return page(role, path);
  },
});
console.log(root);

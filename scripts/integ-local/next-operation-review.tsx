// Ensaio HTTP local dos componentes com persistência sintética, sem Supabase.
import { renderToStaticMarkup } from "react-dom/server";
import { NextStepCard } from "../../src/features/central/NextStepCard";
import { MeteMapCard } from "../../src/app/dashboards/MeteMapCard";
import { IvoQ2Detail } from "../../src/components/ivo/IvoQ2Detail";
import { syntheticCycle } from "../../src/lib/central/operation.fixture";

const cycle = syntheticCycle();
const [css] = new Bun.Glob(".output/public/assets/styles-*.css").scanSync({ dot: true });
if (!css) throw Error("Execute bun run build:ci antes do ensaio.");
Bun.serve({
  hostname: "127.0.0.1",
  port: 48739,
  async fetch(req) {
    const path = new URL(req.url).pathname;
    if (path === "/styles.css") return new Response(Bun.file(css));
    if (path === "/")
      return new Response('<a href="/central">Central</a>', {
        headers: {
          "Content-Type": "text/html",
          "Set-Cookie": "ensaio=alfa; HttpOnly; SameSite=Strict",
        },
      });
    if (req.headers.get("cookie") !== "ensaio=alfa") return new Response(null, { status: 403 });
    if (req.method === "POST" && path === "/iniciar") {
      cycle.start();
      return Response.redirect("http://127.0.0.1:48739/central", 303);
    }
    if (req.method === "POST" && path === "/publicar") {
      await cycle.publish();
      return Response.redirect("http://127.0.0.1:48739/central", 303);
    }
    const scenario = new URL(req.url).searchParams.get("cenario");
    const r = await cycle.load(
      scenario === "falha"
        ? {
            readQ2: async () => {
              throw Error("offline");
            },
          }
        : scenario === "desabilitado"
          ? { readModules: async () => [] }
          : {},
    );
    if (!r.ok || !r.context.operation) throw Error("sem decisão");
    const q = await cycle.read();
    const view =
      path === "/central" ? (
        <NextStepCard context={r.context} />
      ) : path === "/rh" ? (
        <MeteMapCard role="rh" operation={r.context.operation} />
      ) : path === "/ivo-integral/q2" && q.ok && q.state === "ready" ? (
        <IvoQ2Detail view={q.view} roleId="RH_ADMIN" />
      ) : null;
    if (!view) return new Response(null, { status: 404 });
    return new Response(
      '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/styles.css">' +
        renderToStaticMarkup(
          <main className="p-4 space-y-4">
            {view}
            <nav>
              <a href="/central">Central</a> <a href="/rh">RH</a>
            </nav>
            <form action="/iniciar" method="post">
              <button>Iniciar campanha</button>
            </form>
            <form action="/publicar" method="post">
              <button>Publicar na simulação</button>
            </form>
          </main>,
        ),
      { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
    );
  },
});

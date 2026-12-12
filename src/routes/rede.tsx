import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { PartnerNetworkWorkspace } from "@/features/landing/components/PartnerNetworkWorkspace";
export const Route = createFileRoute("/rede")({
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw notFound();
  },
  component: () => (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <Link to="/painel" className="font-semibold text-primary underline">
        Voltar ao painel
      </Link>
      <h1 className="font-serif text-4xl">Rede de Especialistas</h1>
      <p>
        Ensaio local com papéis fictícios. Use apenas exemplos. Ao recarregar, os pedidos e as
        ofertas são descartados.
      </p>
      <PartnerNetworkWorkspace />
    </main>
  ),
});

import { Link } from "@tanstack/react-router";
import { FileSignature } from "lucide-react";
import { useRealOrgSession } from "@/app/identity/useRealOrgSession";

/** Entrada da Central para os registros do GRO. Só aparece para RH e SST de organização real;
 *  quem autoriza de fato é o servidor da própria página. */
export function GroEntry() {
  const session = useRealOrgSession();
  const org = session.org;
  if (session.status !== "ready" || org?.orgPackId !== "enterprise") return null;
  if (org.role !== "RH_ADMIN" && org.role !== "SST_PROFISSIONAL") return null;
  return (
    <section aria-labelledby="gro-entry" className="mx-auto max-w-6xl px-6 pt-8">
      <div className="space-y-2 rounded-xl border border-primary/25 bg-primary/5 p-4 sm:p-6">
        <h2 id="gro-entry" className="flex items-center gap-2 font-serif text-xl">
          <FileSignature aria-hidden className="size-5 shrink-0 text-primary" />
          GRO · ficha, documentos e assinaturas
        </h2>
        <p className="text-sm text-muted-foreground">
          Abra a ficha de abertura, emita versões do inventário, assine e crie links de leitura.
        </p>
        <Link to="/nr1/gro" className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4">
          Abrir registros do GRO
        </Link>
      </div>
    </section>
  );
}

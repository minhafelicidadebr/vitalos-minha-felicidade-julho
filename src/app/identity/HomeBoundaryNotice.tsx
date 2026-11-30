import { ROLE_HOME } from "@/app/shell/AppShell";

// Aviso de fronteira de papel numa casca de painel que não é a "casa" da conta: diz de quem é o painel,
// o que acontece com os dados e leva ao painel do próprio papel. É orientação; quem recusa dado e ação
// é o servidor.
export function HomeBoundaryNotice({
  role,
  here,
  panelOwner,
}: {
  role: string;
  here: string;
  panelOwner: string;
}) {
  const home = ROLE_HOME[role];
  if (!home || home === here) return null;
  return (
    <div role="note" className="rounded-xl border border-amber-500/40 bg-amber-500/5 p-4 text-sm">
      <p className="font-medium text-foreground">Este é o painel {panelOwner}.</p>
      <p className="mt-1 text-muted-foreground">
        Sua conta tem outro papel: os dados e as ações deste painel só abrem para quem o administra,
        e o sistema confere isso a cada consulta.
      </p>
      <a
        href={home}
        className="mt-2 inline-flex min-h-11 items-center font-medium text-primary underline"
      >
        Ir para o meu painel
      </a>
    </div>
  );
}

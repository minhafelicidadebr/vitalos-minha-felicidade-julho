// Central · CTA único "Começar pelo meu perfil". Só um link para /central: não lê sessão,
// não chama servidor e não muda nada da tela onde aparece. O servidor resolve o perfil.
export function CentralProfileCta() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6 print:hidden" data-testid="central-profile-cta">
      <a
        href="/central"
        className="inline-flex min-h-11 items-center rounded-md border border-primary/40 bg-primary/5 px-4 text-sm font-medium text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Começar pelo meu perfil
      </a>
    </div>
  );
}

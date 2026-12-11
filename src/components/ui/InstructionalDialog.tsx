import { useId, useRef, type ReactNode } from "react";
import { Info, X, type LucideIcon } from "lucide-react";
import "./instructional-dialog.css";

const button =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/35 px-4 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export function InstructionalDialog({
  label,
  title,
  icon: Icon = Info,
  children,
  triggerClassName = button,
  eyebrow,
  showTriggerIcon = true,
}: {
  label: ReactNode;
  triggerClassName?: string;
  eyebrow?: string;
  showTriggerIcon?: boolean;
  title: string;
  icon?: LucideIcon;
  children: ReactNode;
}) {
  const headingId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  return (
    <>
      <button
        className={triggerClassName}
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          heading.current?.focus();
        }}
      >
        {showTriggerIcon && <Icon aria-hidden size={16} />}
        {label}
      </button>
      <dialog
        aria-labelledby={headingId}
        ref={dialog}
        onClose={() => trigger.current?.focus()}
        className="vitalos-instructional-dialog fixed inset-0 m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-xl overflow-y-auto overscroll-contain rounded-[1.4rem] border border-border bg-card text-card-foreground"
      >
        <header className="vitalos-instructional-dialog-header sticky top-0 z-10 flex items-start gap-3 border-b border-border bg-card px-4 pb-4 pt-5 sm:gap-4 sm:px-6">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
            <Icon aria-hidden size={19} />
          </span>
          <div className="min-w-0 flex-1">
            {(eyebrow || typeof label === "string") && (
              <p className="mb-1 text-xs font-semibold text-primary">{eyebrow ?? label}</p>
            )}
            <h2
              id={headingId}
              ref={heading}
              tabIndex={-1}
              className="break-words font-serif text-xl leading-tight focus:outline-none sm:text-2xl"
            >
              {title}
            </h2>
          </div>
          <button
            className={button + " size-11 shrink-0 rounded-full px-0 hover:bg-primary/10"}
            type="button"
            aria-label="Fechar janela"
            onClick={() => dialog.current?.close()}
          >
            <X aria-hidden size={18} />
          </button>
        </header>
        <div className="space-y-3 p-4 leading-relaxed sm:p-6">{children}</div>
      </dialog>
    </>
  );
}

export function LearningPanel({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-xl border border-border bg-background/70 p-3 sm:p-4">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
        <Icon aria-hidden size={17} />
      </span>
      <div className="min-w-0 space-y-2">
        <h3 className="font-semibold leading-snug">{title}</h3>
        <div className="space-y-2 break-words text-sm leading-relaxed text-muted-foreground">
          {children}
        </div>
      </div>
    </section>
  );
}

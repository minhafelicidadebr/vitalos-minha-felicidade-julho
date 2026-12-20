import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

// Uma única árvore mantém as escolhas quando a largura ou o estado de abertura muda.
export function MobileSection({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="min-w-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="flex min-h-12 w-full items-center justify-between gap-2 rounded-xl border bg-card px-4 py-3 text-left text-sm font-semibold text-card-foreground focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
      >
        {label}
        <ChevronDown
          aria-hidden
          className={
            "size-4 shrink-0 motion-safe:transition-transform " + (open ? "rotate-180" : "")
          }
        />
      </button>
      <div
        id={id}
        className={"space-y-4 lg:space-y-6 " + (open ? "mt-3 lg:mt-0" : "hidden lg:block")}
      >
        {children}
      </div>
    </div>
  );
}

import { useState } from "react";
import { ArrowLeft, ArrowRight, Download, ExternalLink, Presentation } from "lucide-react";
import { InstructionalDialog } from "@/components/ui/InstructionalDialog";
import type { DecisionDocument } from "./decision";
import { campaignHtml, createCampaignSlides } from "./campaign";

const control =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-primary/35 px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-40";

export function CampaignStudio({ document }: { document: DecisionDocument }) {
  const [slides, setSlides] = useState(() => createCampaignSlides(document));
  const [page, setPage] = useState(0);
  const slide = slides[page];
  const complete = slides.every(({ title, body }) => title.trim() && body.trim());

  function edit(field: "title" | "body", value: string) {
    setSlides(
      slides.map((entry, index) => (index === page ? { ...entry, [field]: value } : entry)),
    );
  }

  return (
    <InstructionalDialog
      label="Montar apresentação"
      title="Apresentação para a equipe"
      icon={Presentation}
    >
      <p className="text-sm text-muted-foreground">
        Revise o texto de cada tela. A apresentação é salva como um arquivo HTML que abre no
        navegador.
      </p>
      <div
        className="flex flex-wrap items-center justify-between gap-2"
        role="group"
        aria-label="Navegação da apresentação"
      >
        <button
          className={control}
          type="button"
          disabled={page === 0}
          onClick={() => setPage(page - 1)}
        >
          <ArrowLeft size={16} aria-hidden /> Anterior
        </button>
        <p className="text-sm font-semibold" role="status">
          {page + 1} de {slides.length} · {slide.section}
        </p>
        <button
          className={control}
          type="button"
          disabled={page === slides.length - 1}
          onClick={() => setPage(page + 1)}
        >
          Próximo <ArrowRight size={16} aria-hidden />
        </button>
      </div>
      <div className="space-y-3 rounded-2xl border border-amber-300/40 border-t-[3px] bg-[#0b3026] p-4 text-emerald-50">
        <p className="text-xs font-semibold text-amber-200">VitalOS · {slide.section}</p>
        <h3 className="break-words font-serif text-2xl">{slide.title}</h3>
        <p className="whitespace-pre-wrap break-words text-sm">{slide.body}</p>
        {slide.source && (
          <a
            className="inline-flex min-h-11 items-center gap-2 text-sm text-amber-200 underline"
            href={slide.source}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink aria-hidden size={16} /> Consultar estudo
          </a>
        )}
      </div>
      <details className="rounded-xl border border-border p-3">
        <summary className="cursor-pointer font-semibold">Editar esta tela</summary>
        <label className="my-2 block text-sm">
          Título da tela
          <input
            className="mt-1 w-full rounded-lg border border-border bg-background p-2"
            value={slide.title}
            maxLength={120}
            onChange={(event) => edit("title", event.target.value)}
          />
        </label>
        <label className="block text-sm">
          Texto da tela
          <textarea
            className="mt-1 w-full rounded-lg border border-border bg-background p-2"
            rows={4}
            maxLength={1800}
            value={slide.body}
            onChange={(event) => edit("body", event.target.value)}
          />
        </label>
      </details>
      {complete ? (
        <a
          className={control + " bg-primary text-primary-foreground"}
          href={`data:text/html;charset=utf-8,${encodeURIComponent(campaignHtml(slides))}`}
          download="criativamente-apresentacao.html"
        >
          <Download aria-hidden size={16} /> Baixar apresentação
        </a>
      ) : (
        <p className="text-sm text-muted-foreground">
          Preencha o título e o texto de cada tela para baixar.
        </p>
      )}
    </InstructionalDialog>
  );
}

import { useState, type FormEvent } from "react";
import { Gift } from "lucide-react";
import { defineOffer, type InstitutionalOffer, type OfferCategory } from "../../engine/vitrine/vitrine-offer-engine";

const fields = "min-h-11 w-full rounded-lg border border-border bg-background p-2 text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";
const action = "inline-flex min-h-11 items-center gap-2 rounded-lg border border-primary/45 px-3 font-semibold text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";
const categories: Record<OfferCategory, { label: string; idea: string }> = {
  cultural: { label: "Cultural", idea: "Uma visita guiada em grupo pode criar espaço para convivência · Relacionamentos." },
  educacional: { label: "Educacional", idea: "Uma oficina prática pode dar espaço para desenvolver e aplicar uma habilidade · Realização." },
  entretenimento: { label: "Entretenimento", idea: "Uma atividade escolhida pelos participantes pode oferecer um momento agradável · Emoções positivas." },
  comunitario: { label: "Comunitário", idea: "Uma ação voluntária pode conectar a equipe a uma causa escolhida por ela · Significado e Relacionamentos." },
};
const source = "https://doi.org/10.1037/a0031578";

function SimulatedGift() {
  const [step, setStep] = useState<"offer" | "accept" | "done">("offer");
  return <div className="space-y-2 rounded-xl border border-primary/30 bg-card p-4">
    <h4 className="flex items-center gap-2 font-serif text-lg"><Gift aria-hidden="true" className="size-5 text-primary" /> Uma vaga cultural para compartilhar</h4>
    <p>Exemplo fictício de uma vaga extra oferecida pela organização. A pessoa convidada decide se quer participar.</p>
    <details><summary className="min-h-11 cursor-pointer py-3 font-semibold">Por que oferecer uma oportunidade?</summary>
      <p>Pesquisas sobre gastos em benefício de outras pessoas observaram efeitos emocionais em alguns contextos. Esta vaga é uma adaptação da ideia de generosidade voluntária. <a className="text-primary underline" href={source} target="_blank" rel="noreferrer">Consultar o estudo</a></p>
    </details>
    {step === "offer" && <button type="button" className={action} onClick={() => setStep("accept")}>Simular oferta a outra pessoa</button>}
    {step === "accept" && <>
      <p role="status">Convite fictício preparado para uma pessoa convidada de teste.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={action} onClick={() => setStep("done")}>Simular aceite da pessoa convidada</button>
        <button type="button" className={action} onClick={() => setStep("offer")}>Cancelar simulação</button>
      </div>
    </>}
    {step === "done" && <><p role="status">Aceite simulado. A vaga extra foi atribuída neste exercício.</p><button type="button" className={action} onClick={() => setStep("offer")}>Reiniciar exemplo</button></>}
  </div>;
}

export function BenefitOfferPilot({ disclosureId }: { disclosureId?: string }) {
  const [category, setCategory] = useState<OfferCategory>("cultural");
  const [preview, setPreview] = useState<{ offer: InstitutionalOffer; audience: string; delivery: string; period: string } | null>(null);
  const [error, setError] = useState("");

  function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const read = (key: string) => String(data.get(key) ?? "").trim();
    const accessMode = read("access") === "rotation" ? "rotation" : "collective";
    const result = defineOffer({ id: "beneficio-demo", category, provider: "institution", accessMode,
      title: read("title"), description: read("description"), mirroredPledge: read("pledge") });
    const audience = read("audience"), delivery = read("delivery"), period = read("period");
    if (!result.ok || !audience || !delivery || !period || !read("description")) {
      setError("Preencha a descrição, o público, o período, o responsável e a contrapartida coletiva.");
      return;
    }
    setError("");
    setPreview({ offer: result.offer, audience, delivery, period });
  }

  return <details className="rounded-xl border border-border bg-background p-3">
    <summary id={disclosureId} className="min-h-11 cursor-pointer rounded-md py-3 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">Ver benefícios na Vitrine do Bem Comum</summary>
    <div className="space-y-4">
      <SimulatedGift />
      <details className="rounded-xl border border-border p-3">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold text-primary">Cadastrar benefício · Simulação de gestão</summary>
        <p className="mb-3 text-muted-foreground">Prepare uma oferta fictícia e confira a ficha nesta visita.</p>
        <form onSubmit={saveDraft} onChange={() => { setPreview(null); setError(""); }} className="space-y-4">
          <fieldset className="grid gap-3 sm:grid-cols-2">
            <legend className="mb-2 font-semibold">Escolher o tipo</legend>
            <label className="grid gap-1">Categoria<select className={fields} value={category} onChange={(event) => setCategory(event.target.value as OfferCategory)}>
              {Object.entries(categories).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
            </select></label>
            <label className="grid gap-1">Forma de acesso<select name="access" className={fields}><option value="collective">Atividade coletiva</option><option value="rotation">Acesso individual por rodízio</option></select></label>
            <details className="rounded-lg border border-border px-3 sm:col-span-2"><summary className="min-h-11 cursor-pointer py-3 font-semibold">Ver ideia por dimensão de bem-estar</summary><p className="pb-3"><strong>Associação editorial</strong> · {categories[category].idea} Observe a adesão e pergunte às pessoas como foi a experiência.</p></details>
          </fieldset>
          <fieldset className="grid gap-3 sm:grid-cols-2">
            <legend className="mb-2 font-semibold">Definir a entrega</legend>
            <label className="grid gap-1">Nome do benefício<input name="title" maxLength={100} required className={fields} /></label>
            <label className="grid gap-1">Público elegível<input name="audience" maxLength={120} required className={fields} /></label>
            <label className="grid gap-1">Período de oferta<input name="period" maxLength={100} required className={fields} /></label>
            <label className="grid gap-1">Área responsável pela entrega<input name="delivery" maxLength={100} required className={fields} /></label>
            <label className="grid gap-1 sm:col-span-2">Como funciona<textarea name="description" maxLength={350} required className={fields} /></label>
            <label className="grid gap-1 sm:col-span-2">Contrapartida coletiva<textarea name="pledge" maxLength={240} required className={fields} /></label>
          </fieldset>
          <button type="submit" className={action}>Revisar e pré-visualizar benefício</button>
          {error && <p role="alert">{error}</p>}
        </form>
        {preview && <article aria-label="Prévia do benefício" className="mt-4 space-y-2 rounded-xl border border-primary/35 bg-card p-4 break-words">
          <p role="status" className="text-primary">Rascunho pronto nesta visita · Oferta fictícia</p>
          <h4 className="font-serif text-xl">{preview.offer.title}</h4>
          <p>{preview.offer.description}</p>
          <dl className="grid gap-2 sm:grid-cols-2 [&_dt]:font-semibold">
            <div><dt>Como participar</dt><dd>{preview.offer.accessMode === "collective" ? "Atividade coletiva" : "Acesso por rodízio"} · {preview.audience}</dd></div>
            <div><dt>Período</dt><dd>{preview.period}</dd></div>
            <div><dt>Quem entrega</dt><dd>{preview.delivery}</dd></div>
            <div><dt>Contrapartida coletiva</dt><dd>{preview.offer.mirroredPledge}</dd></div>
          </dl>
        </article>}
      </details>
    </div>
  </details>;
}

import { useState } from "react";
import { HeartHandshake } from "lucide-react";
import { InstructionalDialog } from "@/components/ui/InstructionalDialog";
import { Button } from "@/components/ui/button";

export function PartnerNetworkSection() {
  const [company, setCompany] = useState(false);
  const [registered, setRegistered] = useState<FormData | null>(null);
  return (
    <section id="rede-vitalos" aria-labelledby="partner-network-title" className="px-4 py-12">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 rounded-3xl border-t-4 border-[#bf9042] bg-[#102e24] p-6 sm:p-10">
        <header className="max-w-2xl space-y-3 text-white">
          <p className="font-semibold text-[#f2cd87]">Rede de Especialistas VitalOS</p>
          <h2 id="partner-network-title" className="font-serif text-3xl sm:text-4xl">
            Leve sua experiência a outras organizações
          </h2>
          <p>
            Profissionais e consultorias podem apresentar serviços e produtos. Nossa equipe faz a
            curadoria de cada oferta antes da publicação.
          </p>
        </header>
        <InstructionalDialog
          label="Quero ser parceiro"
          title="Apresente sua atuação"
          eyebrow="Interesse em parceria"
          icon={HeartHandshake}
          triggerClassName="inline-flex items-center gap-2 rounded-xl bg-[#f2cd87] px-5 py-3 font-semibold text-[#102e24]"
        >
          {registered ? (
            <p role="status">
              Interesse de {String(registered.get("Perfil"))} registrado nesta janela para{" "}
              {String(registered.get("Área de atuação"))}. Na operação real, a equipe entraria em
              contato para revisar seu perfil e cada oferta. Nada foi enviado.
            </p>
          ) : (
            <form
              className="grid gap-4 [&_input]:min-h-11 [&_label]:grid [&_label]:gap-1 [&_input]:rounded-lg [&_input]:border [&_input]:px-3 [&_select]:min-h-11 [&_select]:rounded-lg [&_select]:border"
              onSubmit={(e) => {
                e.preventDefault();
                setRegistered(new FormData(e.currentTarget));
              }}
            >
              <p>
                Ensaio local. Use apenas dados fictícios. Exemplo de oferta: oficina de liderança
                com roteiro de escuta. A equipe avaliará o escopo e as qualificações necessárias.
              </p>
              <label>
                Perfil
                <select
                  name="Perfil"
                  value={company ? "PJ" : "PF"}
                  onChange={(e) => setCompany(e.target.value === "PJ")}
                >
                  <option value="PF">Profissional autônomo (pessoa física)</option>
                  <option value="PJ">Empresa ou consultoria (pessoa jurídica)</option>
                </select>
              </label>
              <div key={String(company)} className="grid gap-4">
                {[
                  ...(company
                    ? ["Nome da empresa", "Representante da empresa"]
                    : ["Nome profissional", "Formação ou experiência"]),
                  "Apresentação curta",
                  "Área de atuação",
                  "Exemplos de serviços ou produtos",
                ].map((label) => (
                  <label key={label}>
                    {label}
                    <input name={label} required maxLength={240} pattern=".*\S.*" />
                  </label>
                ))}
              </div>
              <label>
                Modalidade
                <select name="Modalidade">
                  <option>Online</option>
                  <option>Presencial</option>
                  <option>Híbrida</option>
                </select>
              </label>
              <label>
                E-mail para contato
                <input name="Contato" type="email" required placeholder="exemplo@empresa.invalid" />
              </label>
              <Button>Registrar interesse no ensaio</Button>
            </form>
          )}
        </InstructionalDialog>
      </div>
    </section>
  );
}

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { InstructionalDialog } from "@/components/ui/InstructionalDialog";
import { advance, stages, submit, type Actor, type Ticket } from "./network-requests";
import type { PartnerOffer } from "./partner-network-demo";

export function NetworkDesk({
  role,

  tickets,
  update,
  scope,
  ids,
}: {
  role: Actor;

  tickets: Ticket[];
  update: (value: Ticket[]) => void;
  scope?: string;
  ids?: string[];
}) {
  const [message, setMessage] = useState("");
  const management = role === "Gestão IFT";
  if (role === "Parceiro") return null;
  return (
    <div className="space-y-4">
      <InstructionalDialog
        label={management ? "Pedir reforço do IFT" : "Solicitar apoio à VitalOS"}
        title={management ? "Planeje a cobertura adicional" : "Revise o pedido à gestão"}
        eyebrow="Solicitação demonstrativa"
      >
        <p>
          A gestão esclarece o pedido, seleciona opções, confere disponibilidade, combina
          responsabilidades e formaliza com as partes.
        </p>
        <form
          className="grid gap-4 [&_label]:grid [&_label]:gap-1 [&_input]:min-h-11 [&_input]:rounded-lg [&_input]:border [&_input]:px-2"
          onChange={() => setMessage("")}
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const value = (name: string) => String(form.get(name) ?? "").trim();
            const next = submit(tickets, role, {
              origin: role,
              scope: scope ?? value("scope"),
              offers: ids ?? [],
              share: form.has("share"),
              ...(management
                ? {
                    capacity: value("capacity"),
                    owner: value("owner"),
                    availability: value("availability"),
                  }
                : {}),
            });
            update(next);
            setMessage(
              next === tickets
                ? "Confira os campos. Pedidos idênticos são registrados uma única vez."
                : "Pedido registrado neste ensaio. Acompanhe no histórico de pedidos.",
            );
          }}
        >
          {scope ? (
            <p>{scope}</p>
          ) : (
            <>
              <label>
                Escopo e motivo do reforço
                <input name="scope" required placeholder="Oficina presencial em Recife" />
              </label>
              <label>
                Capacidade interna
                <input name="capacity" required placeholder="Duas equipes já alocadas" />
              </label>
              <label>
                Responsável do IFT
                <input name="owner" required placeholder="Coordenação técnica" />
              </label>
              <label>
                Disponibilidade necessária
                <input name="availability" required placeholder="Terças em março" />
              </label>
            </>
          )}
          <label>
            <span>
              <input className="align-middle" type="checkbox" name="share" /> Autorizo compartilhar
              somente o escopo acima com possíveis parceiros.
            </span>
          </label>
          <p>
            Sem autorização, o pedido fica com a gestão. Contatos e resultados de avaliações ficam
            de fora.
          </p>
          <Button>Registrar pedido fictício</Button>
          <p role="status">{message}</p>
        </form>
      </InstructionalDialog>
    </div>
  );
}

export function History({
  role,
  offers,
  tickets,
  update,
}: {
  role: Actor;
  offers: readonly PartnerOffer[];
  tickets: Ticket[];
  update: (value: Ticket[]) => void;
}) {
  return (
    <section className="space-y-3" aria-label="Histórico de pedidos">
      {tickets.map((ticket, i) => {
        if (role !== ticket.origin && role !== "Gestão IFT") return null;
        const change = (available: boolean) =>
          update(
            tickets.map((t) =>
              t === ticket
                ? advance(
                    t,
                    role,
                    offers.map((o) => o.id),
                    available,
                  )
                : t,
            ),
          );
        return (
          <article key={i} className="space-y-2 rounded-xl border bg-card p-4 break-words">
            <h3 className="font-semibold">
              Pedido {i + 1} · {ticket.origin}
            </h3>
            <p>{ticket.scope}</p>
            {ticket.owner && (
              <p>
                {ticket.owner} · {ticket.capacity} · {ticket.availability}
              </p>
            )}
            <p>
              {ticket.share
                ? "Compartilhamento autorizado apenas para o escopo"
                : "Restrito à gestão"}
            </p>
            <p role="status">{ticket.history.join(" → ")}</p>
            {role === "Gestão IFT" && ticket.history.at(-1) !== stages.at(-1) && (
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => change(true)}>Confirmar próxima etapa</Button>
                <Button variant="outline" onClick={() => change(false)}>
                  Registrar indisponibilidade
                </Button>
              </div>
            )}
          </article>
        );
      })}
    </section>
  );
}

// Painel de convites de integrantes: lista com estado e as ações cancelar/reenviar.
// Apresentacional: quem monta injeta os dados e os handlers (server functions
// revokeMemberInviteLink / reissueMemberInviteLink). Não lê papel nem sessão; a
// autorização é do servidor (requireOrgAdmin). Estados: carregando, erro, vazio, lista.
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface MemberInviteRowView {
  token: string;
  email: string;
  roleLabel: string;
  usedAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
}

export type InviteStatus = "pending" | "accepted" | "revoked" | "expired";

export function inviteStatus(
  inv: Pick<MemberInviteRowView, "usedAt" | "revokedAt" | "expiresAt">,
  now = new Date(),
): InviteStatus {
  if (inv.usedAt) return "accepted";
  if (inv.revokedAt) return "revoked";
  if (inv.expiresAt && new Date(inv.expiresAt) < now) return "expired";
  return "pending";
}

const STATUS_LABEL: Record<InviteStatus, string> = {
  pending: "Aguardando aceite",
  accepted: "Aceito",
  revoked: "Cancelado",
  expired: "Expirado",
};

export function MemberInvitesPanel({
  invites,
  loading = false,
  error = null,
  busyToken = null,
  onRevoke,
  onReissue,
  now,
}: {
  invites: MemberInviteRowView[];
  loading?: boolean;
  error?: string | null;
  busyToken?: string | null;
  onRevoke: (token: string) => void;
  onReissue: (token: string) => void;
  now?: Date;
}) {
  const [confirming, setConfirming] = useState<string | null>(null);

  return (
    <section aria-labelledby="convites-titulo" className="space-y-3">
      <h2 id="convites-titulo" className="font-serif text-lg text-foreground">
        Convites de integrantes
      </h2>
      <p className="text-xs text-muted-foreground">
        Cancelar libera o assento na hora. Reenviar cancela o link anterior e gera um novo, sem
        ocupar dois assentos.
      </p>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {loading ? (
        <p role="status" className="text-sm text-muted-foreground">
          Carregando convites…
        </p>
      ) : invites.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum convite enviado ainda.</p>
      ) : (
        <ul className="divide-y divide-border/70 rounded-xl border border-border/70 bg-card">
          {invites.map((inv) => {
            const status = inviteStatus(inv, now);
            const busy = busyToken === inv.token;
            const actionable = status !== "accepted";
            return (
              <li key={inv.token} className="flex flex-wrap items-center gap-2 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-card-foreground">{inv.email}</p>
                  <p className="text-xs text-muted-foreground">{inv.roleLabel}</p>
                </div>
                <Badge variant={status === "pending" ? "default" : "secondary"}>
                  {STATUS_LABEL[status]}
                </Badge>
                {actionable && (
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="min-h-11"
                      disabled={busy}
                      onClick={() => onReissue(inv.token)}
                      aria-label={`Reenviar convite para ${inv.email}`}
                    >
                      Reenviar
                    </Button>
                    {status === "pending" &&
                      (confirming === inv.token ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          className="min-h-11"
                          disabled={busy}
                          onBlur={() => setConfirming((cur) => (cur === inv.token ? null : cur))}
                          onClick={() => {
                            setConfirming(null);
                            onRevoke(inv.token);
                          }}
                          aria-label={`Confirmar cancelamento do convite de ${inv.email}`}
                        >
                          Confirmar cancelamento
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="min-h-11"
                          disabled={busy}
                          onClick={() => setConfirming(inv.token)}
                          aria-label={`Cancelar convite de ${inv.email}`}
                        >
                          Cancelar
                        </Button>
                      ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

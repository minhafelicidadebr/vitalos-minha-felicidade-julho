// Contêiner do painel de convites: carrega a lista, cancela e reenvia pelas server functions
// (todas exigem requireOrgAdmin no servidor; a organização vem da sessão, nunca do cliente).
// Encaixe no /admin (a coordenar com o Lovable), uma linha:
//   <MemberInvitesAdmin getAccessToken={getAccessToken} roleLabels={roleLabels} />
// Depende da migration 20261128120000 (revoked_at, revoke/reissue): só ligar junto dela.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  adminListMemberInvites,
  reissueMemberInviteLink,
  revokeMemberInviteLink,
} from "@/lib/api/member-invite.functions";
import { MemberInvitesPanel, type MemberInviteRowView } from "./MemberInvitesPanel";

type Listed = { invites: Array<Omit<MemberInviteRowView, "roleLabel"> & { role: string }>; error?: string };
export interface MemberInvitesClient {
  list(accessToken: string): Promise<Listed>;
  revoke(accessToken: string, token: string): Promise<{ ok: true } | { ok: false; error: string }>;
  reissue(accessToken: string, token: string): Promise<{ ok: true; link: string } | { ok: false; error: string }>;
}

const defaultClient: MemberInvitesClient = {
  list: (accessToken) => adminListMemberInvites({ data: { accessToken } }) as Promise<Listed>,
  revoke: (accessToken, token) => revokeMemberInviteLink({ data: { accessToken, token } }),
  reissue: (accessToken, token) => reissueMemberInviteLink({ data: { accessToken, token } }),
};

const NO_LABELS: Record<string, string> = {};
const GENERIC_ERROR = "Não foi possível concluir agora. Confira a conexão e tente novamente.";
const SESSION_ERROR = "Sessão expirada. Entre novamente para gerenciar os convites.";

export function MemberInvitesAdmin({
  getAccessToken,
  roleLabels = NO_LABELS,
  client = defaultClient,
}: {
  getAccessToken: () => Promise<string | null>;
  roleLabels?: Record<string, string>;
  client?: MemberInvitesClient;
}) {
  const [raw, setRaw] = useState<Listed["invites"]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyToken, setBusyToken] = useState<string | null>(null);
  const [newLink, setNewLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const alive = useRef(true);
  // Referências estáveis: identidade de função/objeto vinda do chamador não pode refazer a carga.
  const tokenRef = useRef(getAccessToken);
  const clientRef = useRef(client);
  tokenRef.current = getAccessToken;
  clientRef.current = client;
  const rows = useMemo<MemberInviteRowView[]>(
    () => raw.map((i) => ({ ...i, roleLabel: roleLabels[i.role] ?? i.role })),
    [raw, roleLabels],
  );
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const accessToken = await tokenRef.current();
      if (!accessToken) {
        if (alive.current) setError(SESSION_ERROR);
        return;
      }
      const res = await clientRef.current.list(accessToken);
      if (!alive.current) return;
      if (res.error) {
        setError(res.error);
        return;
      }
      setError(null);
      setRaw(res.invites);
    } catch {
      if (alive.current) setError(GENERIC_ERROR);
    } finally {
      if (alive.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function act(token: string, run: (accessToken: string) => Promise<{ ok: boolean; error?: string; link?: string }>) {
    if (busyToken) return;
    setBusyToken(token);
    setError(null);
    setNewLink(null);
    setCopied(false);
    try {
      const accessToken = await tokenRef.current();
      if (!accessToken) {
        setError(SESSION_ERROR);
        return;
      }
      const res = await run(accessToken);
      if (!alive.current) return;
      if (!res.ok) {
        setError(res.error ?? GENERIC_ERROR);
        return;
      }
      if (res.link) setNewLink(res.link);
      await load();
    } catch {
      if (alive.current) setError(GENERIC_ERROR);
    } finally {
      if (alive.current) setBusyToken(null);
    }
  }

  async function copy() {
    if (!newLink) return;
    try {
      await navigator.clipboard.writeText(newLink);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-3">
      <MemberInvitesPanel
        invites={rows}
        loading={loading}
        error={error}
        busyToken={busyToken}
        onRevoke={(token) => void act(token, (t) => clientRef.current.revoke(t, token))}
        onReissue={(token) => void act(token, (t) => clientRef.current.reissue(t, token))}
      />
      {newLink && (
        <div role="status" className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm">
          <p className="font-medium text-foreground">Novo link gerado. O anterior deixou de valer.</p>
          <p className="mt-1 break-all font-mono text-xs text-muted-foreground">{newLink}</p>
          <button
            type="button"
            onClick={() => void copy()}
            className="mt-2 inline-flex min-h-11 items-center rounded-md border border-border px-3 text-sm font-medium text-foreground hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {copied ? "Link copiado" : "Copiar link"}
          </button>
        </div>
      )}
    </div>
  );
}

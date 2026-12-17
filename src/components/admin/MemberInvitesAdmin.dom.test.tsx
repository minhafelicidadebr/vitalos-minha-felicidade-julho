import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { MemberInvitesAdmin, type MemberInvitesClient } from "./MemberInvitesAdmin";

const FUTURE = "2099-01-01T00:00:00Z";
type Inv = { token: string; email: string; role: string; usedAt: string | null; expiresAt: string | null; revokedAt: string | null };

function fake(initial: Inv[]) {
  let invites = [...initial];
  const calls: string[] = [];
  const client: MemberInvitesClient = {
    async list() {
      calls.push("list");
      return { invites };
    },
    async revoke(_t, token) {
      calls.push(`revoke:${token}`);
      invites = invites.map((i) => (i.token === token ? { ...i, revokedAt: "t" } : i));
      return { ok: true };
    },
    async reissue(_t, token) {
      calls.push(`reissue:${token}`);
      const old = invites.find((i) => i.token === token)!;
      invites = [...invites.map((i) => (i.token === token ? { ...i, revokedAt: "t" } : i)), { ...old, token: "novo", revokedAt: null }];
      return { ok: true, link: "https://app.test/aceitar-convite/novo" };
    },
  };
  return { client, calls };
}
const pend: Inv = { token: "p", email: "p@x.test", role: "COLABORADOR", usedAt: null, expiresAt: FUTURE, revokedAt: null };
const token = async () => "tok-sessao-valida";

describe("MemberInvitesAdmin", () => {
  test("carrega com rótulo do papel, cancela com confirmação e recarrega a lista", async () => {
    const { client, calls } = fake([pend]);
    render(<MemberInvitesAdmin getAccessToken={token} roleLabels={{ COLABORADOR: "Colaborador" }} client={client} />);
    await screen.findByText("p@x.test");
    expect(screen.getByText("Colaborador")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar convite de p@x.test" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar cancelamento do convite de p@x.test" }));
    await waitFor(() => expect(screen.getByText("Cancelado")).toBeTruthy());
    expect(calls).toEqual(["list", "revoke:p", "list"]);
  });

  test("reenviar mostra o novo link e avisa que o anterior deixou de valer", async () => {
    const { client } = fake([pend]);
    render(<MemberInvitesAdmin getAccessToken={token} client={client} />);
    await screen.findByText("p@x.test");
    fireEvent.click(screen.getByRole("button", { name: "Reenviar convite para p@x.test" }));
    await screen.findByText("https://app.test/aceitar-convite/novo");
    expect(screen.getByText(/anterior deixou de valer/)).toBeTruthy();
  });

  test("sem sessão: mensagem de sessão expirada e nenhuma chamada ao servidor", async () => {
    const { client, calls } = fake([pend]);
    render(<MemberInvitesAdmin getAccessToken={async () => null} client={client} />);
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("Sessão expirada");
    expect(calls).toEqual([]);
  });

  test("erro do servidor na listagem aparece como alerta recuperável", async () => {
    const client: MemberInvitesClient = {
      list: async () => ({ invites: [], error: "Acesso restrito ao administrador." }),
      revoke: async () => ({ ok: false, error: "x" }),
      reissue: async () => ({ ok: false, error: "x" }),
    };
    render(<MemberInvitesAdmin getAccessToken={token} client={client} />);
    expect((await screen.findByRole("alert")).textContent).toContain("Acesso restrito");
  });

  test("falha ao cancelar mostra o erro e mantém a lista", async () => {
    const { client } = fake([pend]);
    client.revoke = async () => ({ ok: false, error: "Convite não encontrado." });
    render(<MemberInvitesAdmin getAccessToken={token} client={client} />);
    await screen.findByText("p@x.test");
    fireEvent.click(screen.getByRole("button", { name: "Cancelar convite de p@x.test" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar cancelamento do convite de p@x.test" }));
    expect((await screen.findByRole("alert")).textContent).toBe("Convite não encontrado.");
    expect(screen.getByText("p@x.test")).toBeTruthy();
  });
  test("props novas a cada render (objeto e função inline) não refazem a carga", async () => {
    const { client, calls } = fake([pend]);
    function Parent() {
      const [n, setN] = useState(0);
      return (
        <div>
          <button type="button" onClick={() => setN(n + 1)}>
            rerender {n}
          </button>
          <MemberInvitesAdmin getAccessToken={async () => "tok-sessao-valida"} roleLabels={{ COLABORADOR: "Colaborador" }} client={client} />
        </div>
      );
    }
    render(<Parent />);
    await screen.findByText("p@x.test");
    fireEvent.click(screen.getByRole("button", { name: /rerender/ }));
    fireEvent.click(screen.getByRole("button", { name: /rerender/ }));
    await new Promise((r) => setTimeout(r, 50));
    expect(calls).toEqual(["list"]);
  });
});

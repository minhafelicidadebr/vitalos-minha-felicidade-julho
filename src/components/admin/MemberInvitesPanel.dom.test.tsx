import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemberInvitesPanel, inviteStatus, type MemberInviteRowView } from "./MemberInvitesPanel";

const NOW = new Date("2026-11-28T12:00:00Z");
const base = { roleLabel: "Colaborador", usedAt: null, expiresAt: "2027-01-01T00:00:00Z", revokedAt: null };
const pend: MemberInviteRowView = { ...base, token: "p", email: "p@x.test" };
const noop = () => {};

describe("inviteStatus", () => {
  test("aceito vence cancelado, cancelado vence expirado", () => {
    expect(inviteStatus({ ...base, usedAt: "t", revokedAt: "t" }, NOW)).toBe("accepted");
    expect(inviteStatus({ ...base, revokedAt: "t", expiresAt: "2020-01-01T00:00:00Z" }, NOW)).toBe("revoked");
    expect(inviteStatus({ ...base, expiresAt: "2020-01-01T00:00:00Z" }, NOW)).toBe("expired");
    expect(inviteStatus(base, NOW)).toBe("pending");
  });
});

describe("MemberInvitesPanel", () => {
  test("estados: carregando, vazio e erro", () => {
    const { rerender } = render(<MemberInvitesPanel invites={[]} loading onRevoke={noop} onReissue={noop} />);
    expect(screen.getByRole("status").textContent).toContain("Carregando");
    rerender(<MemberInvitesPanel invites={[]} onRevoke={noop} onReissue={noop} />);
    expect(screen.getByText("Nenhum convite enviado ainda.")).toBeTruthy();
    rerender(<MemberInvitesPanel invites={[]} error="Falhou." onRevoke={noop} onReissue={noop} />);
    expect(screen.getByRole("alert").textContent).toBe("Falhou.");
  });

  test("cancelar exige confirmação em dois passos; reenviar é direto", () => {
    const calls: string[] = [];
    render(
      <MemberInvitesPanel
        invites={[pend]}
        now={NOW}
        onRevoke={(t) => calls.push(`r:${t}`)}
        onReissue={(t) => calls.push(`i:${t}`)}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Cancelar convite de p@x.test" }));
    expect(calls).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: "Confirmar cancelamento do convite de p@x.test" }));
    fireEvent.click(screen.getByRole("button", { name: "Reenviar convite para p@x.test" }));
    expect(calls).toEqual(["r:p", "i:p"]);
  });

  test("aceito não tem ações; cancelado só permite reenviar", () => {
    render(
      <MemberInvitesPanel
        now={NOW}
        invites={[
          { ...pend, token: "a", email: "a@x.test", usedAt: "t" },
          { ...pend, token: "c", email: "c@x.test", revokedAt: "t" },
        ]}
        onRevoke={noop}
        onReissue={noop}
      />,
    );
    expect(screen.queryByRole("button", { name: /a@x\.test/ })).toBeNull();
    expect(screen.getByRole("button", { name: "Reenviar convite para c@x.test" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Cancelar convite de c@x.test" })).toBeNull();
  });
});

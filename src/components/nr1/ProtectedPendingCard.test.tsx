import { describe, expect, mock, test } from "bun:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { openPending } from "@/engine/nr1/protected-pending-engine";
import { ProtectedPendingCard } from "./ProtectedPendingCard";

describe("pendência protegida · tela", () => {
  test("mostra só estado e orientação; encaminha pelo destino escolhido", async () => {
    const submit = mock(async () => ({ ok: true as const }));
    render(<ProtectedPendingCard pending={openPending("2027-T1")} onSubmit={submit} />);
    const text = document.body.textContent ?? "";
    expect(text).toMatch(/não indica se houve relato nem em qual grupo/);
    expect(text).not.toMatch(/Turno|Equipe|\d+ relato/);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "servico_saude_trabalho" } });
    fireEvent.click(screen.getByRole("button", { name: "Encaminhar" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toMatch(/Encaminhamento registrado/));
    expect(submit).toHaveBeenCalledWith("servico_saude_trabalho");
  });

  test("recusa vira texto neutro; encaminhada não oferece novo envio", async () => {
    render(<ProtectedPendingCard pending={{ ...openPending("2027-T1"), status: "encaminhada", destination: "escuta_coletiva" }} onSubmit={async () => ({ ok: false, reason: "x" })} />);
    expect(document.body.textContent).toMatch(/Encaminhada para: Escuta coletiva/);
    expect(screen.queryByRole("button", { name: "Encaminhar" })).toBeNull();
  });
});

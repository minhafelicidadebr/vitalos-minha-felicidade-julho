import { describe, expect, test } from "bun:test";
import { render, screen, within } from "@testing-library/react";
import { MeteMapCard } from "./MeteMapCard";

describe("MeteMapCard", () => {
  test("quatro passos em ordem, passo atual com aria-current e estado em texto", () => {
    render(<MeteMapCard role="rh" progress="open" />);
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items).toHaveLength(4);
    expect(items[0]!.textContent).toContain("Mensurar");
    expect(items[0]!.textContent).toContain("Concluído");
    expect(items[2]!.getAttribute("aria-current")).toBe("step");
    expect(items[2]!.textContent).toContain("Agora");
    expect(items[3]!.getAttribute("aria-current")).toBeNull();
  });

  test("a próxima tarefa vem antes da lista e aponta para o destino do papel", () => {
    const { container } = render(<MeteMapCard role="rh" progress="open" />);
    const next = screen.getByText(/Sua próxima tarefa · Transformar/);
    const list = container.querySelector("ol")!;
    expect(next.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const link = within(next.parentElement!).getByRole("link", {
      name: /Priorizar e registrar ações/,
    });
    expect(link.getAttribute("href")).toBe("/ivo-integral/acoes");
  });

  test("colaborador: Meu aprendizado é a entrada principal", () => {
    render(<MeteMapCard role="colaborador" progress="unknown" />);
    const link = screen.getAllByRole("link", { name: /Abrir Meu aprendizado/ })[0]!;
    expect(link.getAttribute("href")).toBe("/academia/ciencia");
  });

  test("progresso desconhecido não destaca passo nem mostra próxima tarefa", () => {
    render(<MeteMapCard role="lideranca" progress="unknown" />);
    expect(screen.queryByText(/Sua próxima tarefa/)).toBeNull();
    expect(document.querySelector("[aria-current]")).toBeNull();
  });

  test("passo que não é do papel não tem link e diz de quem é", () => {
    render(<MeteMapCard role="sst" progress="done" />);
    expect(screen.getByText("A síntese do ciclo é do RH e da liderança.")).toBeTruthy();
    expect(screen.queryByRole("link", { name: /síntese/i })).toBeNull();
  });
});

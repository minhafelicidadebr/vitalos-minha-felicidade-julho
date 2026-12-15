import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ThemeToggle } from "./ThemeToggle";

afterEach(() => {
  cleanup();
  localStorage.removeItem("vita.theme");
  document.documentElement.classList.remove("dark");
});

describe("ThemeToggle", () => {
  test("com duas instâncias montadas, o tema claro salvo sobrevive (nenhuma sobrescreve o padrão)", () => {
    localStorage.setItem("vita.theme", "light");
    render(
      <>
        <ThemeToggle />
        <ThemeToggle />
      </>,
    );
    expect(localStorage.getItem("vita.theme")).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  test("sem preferência salva, abre escuro e não grava nada sozinho", () => {
    render(<ThemeToggle />);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("vita.theme")).toBeNull();
  });

  test("escolher grava a preferência e troca a classe", () => {
    render(<ThemeToggle />);
    fireEvent.click(screen.getByRole("button", { name: /Alternar para tema claro/ }));
    expect(localStorage.getItem("vita.theme")).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});

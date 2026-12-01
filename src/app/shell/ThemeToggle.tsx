import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "vita.theme";

function readInitial(): "light" | "dark" {
  if (typeof window === "undefined") return "dark";
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === "light" || stored === "dark") return stored;
  // Default: dark (premium primary theme)
  return "dark";
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  useEffect(() => {
    setTheme(readInitial());
  }, []);

  // Só aplica a classe. Gravar aqui (como era antes) fazia cada instância montada — o cabeçalho
  // tem mais de uma — sobrescrever o tema salvo com o padrão "dark" ANTES de a outra instância
  // lê-lo, e o tema claro se perdia ao recarregar. A preferência só é gravada quando a pessoa escolhe.
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const next = theme === "dark" ? "light" : "dark";
  const choose = () => {
    setTheme(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  };
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={`Alternar para tema ${next === "dark" ? "escuro" : "claro"}`}
      onClick={choose}
    >
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}

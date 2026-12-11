import { createRoot } from "react-dom/client";
import "../../styles.css";
import { LojinhaExperienciasDemo } from "./LojinhaExperienciasDemo";

if (import.meta.env.DEV) {
  const root = document.getElementById("root");
  if (root) createRoot(root).render(<LojinhaExperienciasDemo />);
}

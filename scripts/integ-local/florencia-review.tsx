// Entrada exclusiva do ensaio em memória com dados sintéticos.
import { createRoot } from "react-dom/client";
import { CentralGuidance } from "../../src/features/central/CentralGuidance";
import type { CentralReady } from "../../src/features/central/CentralView";
import "../../src/styles.css";

const root = createRoot(document.querySelector("main")!);
Object.assign(window, {
  show(data: CentralReady, dashboard: boolean) {
    root.render(<CentralGuidance data={data} dashboard={dashboard} />);
  },
});

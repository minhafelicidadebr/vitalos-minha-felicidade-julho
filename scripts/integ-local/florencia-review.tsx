import { DashboardCycle } from "../../src/app/dashboards/DashboardCycle";
// Entrada exclusiva do ensaio em memória com dados sintéticos.
import { createRoot } from "react-dom/client";
import { CentralGuidance } from "../../src/features/central/CentralGuidance";
import type { CentralReady } from "../../src/features/central/CentralView";
import "../../src/styles.css";

const root = createRoot(document.querySelector("main")!);
Object.assign(window, {
  cycle(data: CentralReady) {
    const role = data.context.perspective;
    if (role === "rh" || role === "colaborador")
      root.render(<DashboardCycle role={role} data={data} />);
  },
  show(data: CentralReady, dashboard: boolean) {
    root.render(<CentralGuidance data={data} dashboard={dashboard} />);
  },
});

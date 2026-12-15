import { fibtReadiness } from "../../src/engine/billing/fibt-readiness";
import { PLAN_CATALOG } from "../../src/engine/billing/plan-engine";
const flag = (key: string) =>
  process.env[key] === "true" ? true : process.env[key] === "false" ? false : null;
console.table(
  Object.keys(PLAN_CATALOG).map((plan) => {
    const { checks, status } = fibtReadiness({
      plan,
      contracted: flag("IFT_CONTRACTED"),
      q2: flag("IFT_Q2"),
      pilotEnabled: flag("VITE_FIBT_PILOT_ENABLED"),
      verified: flag("IFT_VERIFIED"),
    });
    return { plan, ...checks, status };
  }),
);
console.log(
  "Simulação com parâmetros declarados. null indica informação pendente. A operação exige autorização do servidor.",
);

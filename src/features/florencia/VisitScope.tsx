import type { ReactNode } from "react";
import { useEffectiveRole } from "@/app/identity/useEffectiveRole";
import { usePack } from "@/engine/pack";
import { VisitProgress } from "./VisitProgress";

export function VisitScope({ children }: { children: ReactNode }) {
  const { packId } = usePack();
  const role = useEffectiveRole();
  if (packId !== "enterprise" || role.source !== "demo") return <>{children}</>;
  return <VisitProgress key={role.roleId}>{children}</VisitProgress>;
}

import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { DriverWorld } from "@/components/nr1/drivers/DriverWorld";
import { PainelModuleFrame } from "@/components/nr1/painel/PainelModuleFrame";
import { DRIVER_WORLD_COPY } from "@/domain/nr1/driver-world-content";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";

// Mundo do Driver dentro do Painel do Ciclo GRO (W4), no módulo "Trilhas de trabalho saudável".
export const Route = createFileRoute("/nr1_/painel_/drivers_/$driverId")({
  validateSearch: z.object({
    ciclo: z.string().regex(/^(20[0-9]{2}|2100)-T[1-4]$/).optional(),
    demo: z.union([z.literal(1), z.literal("1"), z.literal(true)]).optional().catch(undefined),
  }),
  head: ({ params }) => ({
    meta: [{ title: DRIVER_WORLD_COPY.pageTitle(NR1_CROSSWALK.drivers.find((d) => d.id === params.driverId)?.label ?? DRIVER_WORLD_COPY.naoEncontrado.title) }],
  }),
  component: DriverWorldRoute,
});

function DriverWorldRoute() {
  const { driverId } = Route.useParams();
  return <PainelModuleFrame moduleId="trilhas">{() => <DriverWorld driverId={driverId} />}</PainelModuleFrame>;
}

import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { DriversCatalog } from "@/components/nr1/drivers/DriversCatalog";
import { PainelModuleFrame } from "@/components/nr1/painel/PainelModuleFrame";
import { DRIVERS_CATALOGO_COPY } from "@/domain/nr1/drivers-catalogo-copy";

// Catálogo de drivers dentro do Painel do Ciclo GRO (W3), no módulo "Trilhas de trabalho saudável".
export const Route = createFileRoute("/nr1_/painel_/drivers")({
  validateSearch: z.object({
    ciclo: z.string().regex(/^(20[0-9]{2}|2100)-T[1-4]$/).optional(),
    demo: z.union([z.literal(1), z.literal("1"), z.literal(true)]).optional().catch(undefined),
  }),
  head: () => ({ meta: [{ title: DRIVERS_CATALOGO_COPY.pageTitle }] }),
  component: () => <PainelModuleFrame moduleId="trilhas">{() => <DriversCatalog />}</PainelModuleFrame>,
});

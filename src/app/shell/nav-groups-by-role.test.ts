import { describe, expect, test } from "bun:test";
import pack from "@/domain/packs/enterprise/enterprise.pack.json";
import { navForRole } from "@/engine/rbac/rbac";
import {
  CINE_TED_ANCHOR,
  NAV_GROUPS,
  itemsOfGroup,
  navGroupsForRole,
  navItemLabel,
  withSectionLinks,
} from "./nav-groups-by-role";

const ids = (groups: { items: string[] }[]) => groups.flatMap((g) => g.items).sort();

describe("menu por papel (alternativa C): só apresentação", () => {
  test("o Colaborador reorganiza os mesmos itens, sem perder nem duplicar nenhum", () => {
    expect(ids(navGroupsForRole("COLABORADOR"))).toEqual(ids(NAV_GROUPS));
    expect(new Set(ids(navGroupsForRole("COLABORADOR"))).size).toBe(ids(NAV_GROUPS).length);
  });

  test("rótulos do Colaborador seguem a Matriz IFT na língua da pessoa", () => {
    const visible = new Set(navForRole(pack as never, "COLABORADOR").map((i) => i.id));
    const shown = navGroupsForRole("COLABORADOR").filter((g) =>
      g.items.some((i) => visible.has(i)),
    );
    expect(shown.map((g) => g.label)).toEqual([
      "Meu bem-estar",
      "Agir",
      "Aprender",
      "Evoluir",
      "Confiança",
    ]);
    expect(navItemLabel("COLABORADOR", "expedition", "Prioridades e medidas")).toBe(
      "Desafios da equipe",
    );
    expect(navItemLabel("COLABORADOR", "ai", "FlorescerIA")).toBe("FlorêncIA");
  });

  test("os demais papéis mantêm o menu de gestão e os rótulos do pack", () => {
    for (const role of ["LIDER_EQUIPE", "CHRO", "RH_ADMIN", "C_LEVEL", "SST_PROFISSIONAL", null]) {
      expect(navGroupsForRole(role)).toBe(NAV_GROUPS);
      expect(navItemLabel(role, "expedition", "Prioridades e medidas")).toBe(
        "Prioridades e medidas",
      );
    }
  });

  test("o que o Colaborador vê continua decidido só pelo pack", () => {
    const visible = navForRole(pack as never, "COLABORADOR").map((i) => i.id);
    expect(visible).not.toContain("access");
    expect(visible).not.toContain("q3_demo");
    const shown = new Set(ids(navGroupsForRole("COLABORADOR")));
    // Nenhum item visível ao Colaborador some do menu por causa da reorganização.
    for (const id of visible) if (ids(NAV_GROUPS).includes(id)) expect(shown.has(id)).toBe(true);
  });

  test("Aprender e Evoluir abrem na ordem pedagógica; a gestão segue a ordem do pack", () => {
    const visible = navForRole(pack as never, "COLABORADOR");
    const [, , aprender, evoluir] = navGroupsForRole("COLABORADOR");
    expect(itemsOfGroup(aprender!, visible)[0]!.id).toBe("academy");
    expect(itemsOfGroup(evoluir!, visible).map((i) => i.id)).toEqual(["season", "diploma", "viat"]);
    const rhVisible = navForRole(pack as never, "CHRO");
    const comunidade = NAV_GROUPS.find((g) => g.id === "comunidade")!;
    expect(itemsOfGroup(comunidade, rhVisible).map((i) => i.id)).toEqual(
      rhVisible.filter((i) => comunidade.items.includes(i.id)).map((i) => i.id),
    );
  });

  test("Cine TED entra em Aprender logo após a Academia, por âncora, sem rota nova", () => {
    const visible = navForRole(pack as never, "COLABORADOR").map((i) => ({ ...i, to: "/" + i.id }));
    const [, , aprender] = navGroupsForRole("COLABORADOR");
    const items = withSectionLinks("COLABORADOR", aprender!.id, itemsOfGroup(aprender!, visible));
    expect(items.map((i) => i.id).slice(0, 2)).toEqual(["academy", "cine-ted"]);
    const cine = items[1]!;
    expect(cine).toMatchObject({ label: "Cine TED", to: "/academy", hash: CINE_TED_ANCHOR });
    // A gestão não ganha o atalho; sem Academia visível, ele não aparece.
    const comunidade = NAV_GROUPS.find((g) => g.id === "comunidade")!;
    const rh = navForRole(pack as never, "CHRO").map((i) => ({ ...i, to: "/" + i.id }));
    expect(
      withSectionLinks("CHRO", "comunidade", itemsOfGroup(comunidade, rh)).some(
        (i) => i.id === "cine-ted",
      ),
    ).toBe(false);
    const semAcademia = items.filter((i) => i.id !== "academy" && i.id !== "cine-ted");
    expect(
      withSectionLinks("COLABORADOR", aprender!.id, semAcademia).some((i) => i.id === "cine-ted"),
    ).toBe(false);
  });
});

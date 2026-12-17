/** @jsxImportSource react */
import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { Onda1RoleView } from "@/domain/nr1/q1-onda1-audience";
import { syntheticQ1FeedbackExamples } from "@/domain/survey/q1-synthetic-feedback";
import { loadOnda1RoleView } from "@/lib/nr1/onda1-role-view.server";
import { Q1FormativeFeedback } from "./Q1FormativeFeedback";
import { Q1Onda1Workspace } from "./Q1Onda1Workspace";
import { TOKEN, depsFor, newWorld } from "@/lib/nr1/q1-access.test-support";

afterEach(cleanup);

async function viewAs(role: string, scenario?: "base" | "diferenca" | "completo" | "varios"): Promise<Onda1RoleView> {
  const who = ({ COLABORADOR: "colab", LIDER_EQUIPE: "lider", RH_ADMIN: "rh", SST_PROFISSIONAL: "sst" } as Record<string, string>)[role]!;
  const out = await loadOnda1RoleView({ accessToken: TOKEN, scenario }, depsFor(newWorld(), who));
  if (!out.ok) throw new Error(out.error);
  return out.view;
}

const NOTICE = /Alguns recortes podem não ser exibidos para proteger o anonimato\. Para aprofundar, use a escuta coletiva\./;
const SEMAFORO = /verde|amarelo|vermelho|semáforo/i;

describe("E5 · devolutiva formativa por papel (fixtures sintéticas)", () => {
  const cases = [
    { role: "Trabalhador", inSentence: "o trabalhador", next: /indique, pelo canal de retorno/, part: /responder.*coleta|respondendo à coleta/ },
    { role: "Liderança", inSentence: "a liderança", next: /sem procurar quem respondeu/, part: /não vê respostas individuais/ },
    { role: "SST", inSentence: "o SST", next: /decida no inventário se ele é validado/, part: /validando ou recusando perigos/ },
  ];
  for (const c of cases)
    test(`${c.role} vê seu próximo passo e sua forma de participação`, () => {
      render(<Q1FormativeFeedback projection={syntheticQ1FeedbackExamples.available} />);
      fireEvent.click(screen.getByRole("radio", { name: c.role }));
      const steps = screen.getAllByRole("listitem");
      expect(steps.map((s) => within(s).getByRole("heading").textContent)).toEqual([
        "1. Onde estamos",
        "2. O que observamos",
        "3. Qual o próximo passo",
      ]);
      expect(steps[2]!.textContent).toMatch(c.next);
      expect(screen.getByRole("heading", { name: `Como ${c.inSentence} participa` })).toBeTruthy();
      expect(document.body.textContent).toMatch(c.part);
      expect(document.body.textContent).toMatch(/peça revisão pelo canal de retorno/);
      expect(document.body.textContent).not.toMatch(SEMAFORO);
    });

  test("grupo protegido (n = 4): nenhuma observação do grupo, próximo passo é a escuta", () => {
    render(<Q1FormativeFeedback projection={syntheticQ1FeedbackExamples.protected} defaultRole="trabalhador" />);
    expect(document.body.textContent).toMatch(/menos de 5 respostas/);
    expect(document.body.textContent).not.toContain("cobertura das pausas");
    expect(document.body.textContent).toMatch(/Participe da escuta coletiva/);
  });

  test("aguardando publicação: liderança não interpreta antes da publicação", () => {
    render(<Q1FormativeFeedback projection={syntheticQ1FeedbackExamples.pending} defaultRole="lideranca" />);
    expect(document.body.textContent).toMatch(/Não interprete resultados antes da publicação/);
  });
});

describe("E3/E4 · tela de rascunho: quatro estados", () => {
  test("carregando", () => {
    render(<Q1Onda1Workspace status="loading" view={null} />);
    expect(screen.getByRole("status").textContent).toMatch(/Montando/);
  });
  test("erro com nova tentativa", () => {
    let retried = 0;
    render(<Q1Onda1Workspace status="error" view={null} onRetry={() => retried++} />);
    fireEvent.click(within(screen.getByRole("alert")).getByRole("button", { name: "Tentar novamente" }));
    expect(retried).toBe(1);
  });
  test("recusado mostra a mensagem do servidor, sem dado algum", () => {
    render(<Q1Onda1Workspace status="denied" view={null} message="Entre com a sua conta para ver o rascunho do seu papel." />);
    expect(screen.getByRole("alert").textContent).toMatch(/Entre com a sua conta/);
    expect(document.body.textContent).not.toMatch(/Turno fictício/);
  });
  test("vazio", async () => {
    const v = await viewAs("SST_PROFISSIONAL");
    render(<Q1Onda1Workspace status="ready" view={{ ...v, inventory: { ...v.inventory!, groups: [] } }} />);
    expect(document.body.textContent).toMatch(/Nenhum grupo declarado/);
  });
});

describe("E5 · separação por papel na tela (visão montada no servidor)", () => {
  test("trabalhador: só a devolutiva do seu papel, sem seletor de papel, sem grupos nem adesão", async () => {
    render(<Q1Onda1Workspace status="ready" view={await viewAs("COLABORADOR")} />);
    const text = document.body.textContent ?? "";
    expect(screen.queryAllByRole("radio")).toHaveLength(0);
    expect(text).toMatch(/Visão do seu papel: Trabalhador/);
    expect(screen.getByRole("heading", { name: "Como o trabalhador participa" })).toBeTruthy();
    expect(text).not.toMatch(/Adesão por grupo|Inventário|Quadro de fatores|Triagem protegida|Turno fictício [AB]|Equipe fictícia|adesão/);
    expect(screen.queryByRole("table")).toBeNull();
  });

  test("liderança: com supressão, nenhum grupo tem leitura e o total fica indisponível (regra N); sem inventário nem triagem", async () => {
    render(<Q1Onda1Workspace status="ready" view={await viewAs("LIDER_EQUIPE")} />);
    const text = document.body.textContent ?? "";
    expect(text).toMatch(/Visão do seu papel: Liderança/);
    expect(text).not.toMatch(/representativ/i);
    for (const g of ["Turno fictício A", "Turno fictício B", "Equipe fictícia C"])
      expect(text).toContain(`${g}: Não há uma leitura disponível para este recorte.`);
    expect(text).not.toMatch(/\d+% de adesão|menos de 5 respostas ou|por diferença, um/);
    expect(text).toMatch(NOTICE);
    expect(text).toMatch(/Todos os grupos: A adesão geral não está disponível neste ciclo\./);
    expect(text).not.toMatch(/Inventário|Quadro de fatores|Triagem protegida|Critérios de avaliação/);
    expect(text).not.toMatch(SEMAFORO);
  });

  test("SST: inventário, 13 fatores conferidos, escuta, triagem sintética e critérios", async () => {
    render(<Q1Onda1Workspace status="ready" view={await viewAs("SST_PROFISSIONAL")} />);
    const text = document.body.textContent ?? "";
    expect(text).toMatch(/Visão do seu papel: SST/);
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("row")).toHaveLength(14);
    expect(text).toMatch(/Fatores conferidos com a listagem exemplificativa do guia do MTE/);
    expect(text).toMatch(/Más relacionamentos no local de trabalho/);
    expect(text).toMatch(/Escuta: Trabalho remoto e isolado/);
    expect(text).toMatch(/Perigo validado pelo SST/);
    expect(text).toMatch(/a leitura por grupo está retida para proteger o anonimato/);
    expect(text).not.toMatch(/Há relato a acolher/);
    expect(text).not.toMatch(/Turno fictício A: Há relato|Turno fictício B: Sem relato/);
    expect(text).toMatch(NOTICE);
    expect(screen.getByRole("heading", { name: /Triagem protegida/ }).closest("section")!.textContent).not.toMatch(/Equipe fictícia C/);
    expect(text).toMatch(/Na coleta real o recurso segue desligado/);
    expect(text).toMatch(/q1-criteria\.v1/);
    expect(text).not.toMatch(SEMAFORO);
  });

  test("SST · supressão por diferença: só C tem 'sim' e o total é retido", async () => {
    render(<Q1Onda1Workspace status="ready" view={await viewAs("SST_PROFISSIONAL", "diferenca")} />);
    const sen = screen.getByRole("heading", { name: /Triagem protegida/ }).closest("section")!;
    const text = sen.textContent ?? "";
    expect(text).not.toMatch(/Turno fictício A|Turno fictício B|Equipe fictícia C/);
    expect(text).toMatch(/Todos os grupos: Não há uma leitura disponível para este recorte/);
    expect(text).toMatch(NOTICE);
    expect(text).not.toMatch(/Há relato/);
  });
});

import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { LabRecognition } from "./DecisionLab";
import { createFlorescerGiftPdf } from "./florescer-pdf";
import { VitrineEditorial } from "./VitrineEditorial";
import { benefitRepertoire } from "./benefit-repertoire";

const ledgerKey = "vitalos:bem-estar-tv:florescer:preview:v1";

afterEach(cleanup);

test("o repertório abre um presente digital e encaminha um modelo ao cadastro", () => {
  expect(new Set(benefitRepertoire.map(({ id }) => id)).size).toBe(benefitRepertoire.length);
  render(<VitrineEditorial openCare={null} />);
  const repertoire = within(screen.getByRole("region", { name: "Presentes que viram gestos" }));
  fireEvent.change(repertoire.getByLabelText("Buscar no repertório"), { target: { value: "memorias" } });
  expect(repertoire.getByRole("status").textContent).toContain("1 ideia");
  fireEvent.click(repertoire.getByRole("button", { name: "Personalizar presente" }));
  const gift = within(screen.getByRole("dialog", { name: "Leve o aprendizado adiante" }));
  expect((gift.getByLabelText("Escreva do seu jeito") as HTMLTextAreaElement).value).toContain("Que lembrança");
  fireEvent.click(gift.getByRole("button", { name: "Fechar janela" }));
  fireEvent.click(repertoire.getByRole("button", { name: "Realizar na organização" }));
  const model = repertoire.getByRole("heading", { name: "Tempo Devolvido à Equipe" }).closest("article")!;
  fireEvent.click(within(model).getByRole("button", { name: "Usar como modelo" }));
  expect((screen.getByLabelText("Nome do benefício") as HTMLInputElement).value).toBe("Tempo Devolvido à Equipe");
});

test("Pra mim reúne presentes, modelos e a oferta vinculada ao desafio", () => {
  render(<VitrineEditorial openCare={null} />);
  fireEvent.click(screen.getByRole("button", { name: "Ver benefícios pra mim" }));
  const destination = within(screen.getByRole("region", { name: "Experiências pra mim" }));
  expect(destination.getByRole("heading", { name: "Meu Roteiro Cultural" })).toBeTruthy();
  expect(destination.getByRole("heading", { name: "Uma Pausa que Cabe no Dia" })).toBeTruthy();
  expect(destination.getByRole("heading", { name: "Uma visita ao museu" })).toBeTruthy();
  expect(destination.getByRole("button", { name: "Explorar desafio" })).toBeTruthy();
});

test("concluir o caso de voz abre o diploma, preserva o FT e permite escolher um gesto", () => {
  const previous = localStorage.getItem(ledgerKey);
  localStorage.removeItem(ledgerKey);
  try {
    render(<LabRecognition lens="q2" completedCount={4} />);
    expect(screen.queryByRole("button", { name: "Escolher um próximo gesto" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Registrar conclusão e liberar diploma" }));
    const record = localStorage.getItem(ledgerKey);
    expect(JSON.parse(record ?? "[]")).toHaveLength(1);

    fireEvent.change(screen.getByLabelText("Nome na amostra"), { target: { value: "Ana de Sá" } });
    expect(screen.getByText("Ana de Sá")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Escolher um próximo gesto" }));
    const dialog = within(screen.getByRole("dialog", { name: "Leve o aprendizado adiante" }));

    fireEvent.click(dialog.getByRole("button", { name: "Para um colega" }));
    const draft = dialog.getByLabelText("Escreva do seu jeito") as HTMLTextAreaElement;
    expect(draft.value).toContain("retomar a sugestão da equipe");
    fireEvent.change(draft, { target: { value: "Obrigado por voltar com a resposta." } });
    fireEvent.click(dialog.getByRole("button", { name: "Para a família" }));
    fireEvent.click(dialog.getByRole("checkbox", { name: "Prefiro um poema curto" }));
    expect(dialog.getByRole("heading", { name: "Poema para a família" })).toBeTruthy();
    fireEvent.click(dialog.getByRole("button", { name: "Para um colega" }));
    expect((dialog.getByLabelText("Escreva do seu jeito") as HTMLTextAreaElement).value).toBe(
      "Obrigado por voltar com a resposta.",
    );
    fireEvent.click(dialog.getByRole("button", { name: "Fechar janela" }));

    expect(localStorage.getItem(ledgerKey)).toBe(record);
    expect(record).not.toContain("Ana de Sá");
    expect(record).not.toContain("Obrigado");
    expect(
      screen.getByRole("link", { name: "Ver desafios e benefícios" }).getAttribute("href"),
    ).toBe("/vitrine?etapa=educar#vitrine-catalogo");
  } finally {
    if (previous === null) localStorage.removeItem(ledgerKey);
    else localStorage.setItem(ledgerKey, previous);
  }
});

test("gera um presente em PDF de uma página com quebras de linha", () => {
  const pdf = createFlorescerGiftPdf({
    title: "Poema para a família",
    destination: "Para a família",
    activity: "Q2 · Encaminhar a escuta e dar devolutiva",
    message:
      "O tempo vai depressa,\nmas cabe uma pausa no dia.\nQuando a gente para e escuta,\numa história vira companhia.",
  });
  expect(pdf.getNumberOfPages()).toBe(1);
  expect(pdf.output()).toStartWith("%PDF-");
});

test("a Lojinha combina missão e acesso e recupera o catálogo ao limpar", () => {
  render(
    <VitrineEditorial
      openCare={null}
      context={{ etapa: "educar" }}
      previewCatalogHref="?view=vitrine"
    />,
  );
  const catalog = within(screen.getByRole("region", { name: "Catálogo de demonstração" }));
  fireEvent.click(catalog.getByText("Filtrar também por etapa, missão e acesso"));
  fireEvent.change(catalog.getByLabelText("Forma de acesso"), { target: { value: "meta" } });
  expect(catalog.getByRole("status").textContent).toContain("2 ofertas encontradas");
  fireEvent.change(catalog.getByLabelText("Missão", { exact: true }), {
    target: { value: "ciencia-bem-estar-adolescentes" },
  });
  expect(catalog.getByRole("status").textContent).toContain("1 oferta encontrada");
  expect(
    catalog.getByRole("heading", { name: "Ciência do Bem-Estar para Adolescentes" }),
  ).toBeTruthy();
  fireEvent.click(catalog.getByRole("button", { name: "Limpar filtros" }));
  expect(catalog.getByRole("status").textContent).toContain("5 ofertas encontradas");
});

/** @jsxImportSource react */
import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { AcademyLearningCases, Q2LearningCase } from "./Q2LearningCase";
import { Q5SynthesisCase } from "./Q5SynthesisCase";
import { DemoAgirDraft } from "./LabRecommendation";
import { DecisionLab } from "./DecisionLab";

const reviewSelect = () =>
  screen.getByLabelText("Quando você revisaria a proposta?") as HTMLSelectElement;
const storage = () =>
  JSON.stringify(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)]));

test("retomada remonta no planejamento sem nova conclusão", () => {
  let completed = 0;
  render(
    <DecisionLab lens="q2" role="lideranca" onBack={() => {}} evidence={null} arenaEvidence={null}
      onComplete={() => { completed++; }} onDraft={() => {}} resumeReview="Na próxima revisão coletiva de prioridades" />,
  );
  expect(screen.getByText(/Etapa 4 de 4/)).toBeTruthy();
  expect(reviewSelect().value).toBe("Na próxima revisão coletiva de prioridades");
  expect(screen.getByRole("button", { name: "Revisar minuta no Agir" })).toBeTruthy();
  expect(completed).toBe(0);
});

test("sair e retomar restaura etapa, papel, origem, ponto de revisão e edições", () => {
  render(<AcademyLearningCases showDriverCatalog />);
  fireEvent.click(screen.getByRole("button", { name: "Começar prática" }));
  const role = () => (screen.getByLabelText("Perfil no laboratório") as HTMLSelectElement).value;
  const chosenRole = role();
  function respond(choice: RegExp, reason: number) {
    fireEvent.click(screen.getByRole("radio", { name: choice }));
    fireEvent.click(within(screen.getByRole("group", { name: "O que pesou na sua escolha?" })).getAllByRole("radio")[reason]);
    fireEvent.click(screen.getByRole("button", { name: "Ver devolutiva" }));
  }
  respond(/Cruzar a leitura agregada/, 0);
  fireEvent.click(screen.getByRole("button", { name: "Resolver outro caso" }));
  respond(/Examinar com SST e a equipe/, 1);
  fireEvent.click(screen.getByRole("button", { name: "Abrir Arena de Evidências" }));
  respond(/Acompanhar separadamente/, 1);
  fireEvent.click(screen.getByRole("button", { name: "Abrir Estúdio de Intervenções" }));
  const point = reviewSelect().options[2]!.value;
  fireEvent.change(reviewSelect(), { target: { value: point } });
  fireEvent.click(screen.getByRole("button", { name: "Conferir minuta" }));
  fireEvent.click(screen.getByRole("button", { name: "Ouvir a equipe e revisar a medida" }));
  fireEvent.click(screen.getByRole("button", { name: "Revisar minuta no Agir" }));
  fireEvent.change(screen.getByLabelText("Teste proposto"), { target: { value: "Teste sintético editado." } });
  fireEvent.click(screen.getByRole("button", { name: "Voltar à missão" }));
  fireEvent.click(screen.getByRole("button", { name: "Voltar à Academia" }));

  const before = storage();
  for (const entry of ["Retomar planejamento Q1", "Reabrir minha minuta · Q1"]) {
    fireEvent.click(screen.getByRole("button", { name: entry }));
    if (entry.startsWith("Reabrir")) fireEvent.click(screen.getByRole("button", { name: "Voltar à missão" }));
    expect(screen.getByText(/Etapa 4 de 4/)).toBeTruthy();
    expect(role()).toBe(chosenRole);
    expect(reviewSelect().value).toBe(point);
    fireEvent.click(screen.getByRole("button", { name: "Revisar minuta no Agir" }));
    expect(screen.getByDisplayValue("Teste sintético editado.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Voltar à missão" }));
    fireEvent.click(screen.getByRole("button", { name: "Voltar à Academia" }));
  }
  expect(storage()).toBe(before);

  fireEvent.click(screen.getByRole("button", { name: "Começar prática" }));
  expect(screen.getByText(/Etapa 1 de 4/)).toBeTruthy();
});

test("a minuta preserva a escolha voluntária como origem", () => {
  render(<DemoAgirDraft lens="q2" review="Na próxima reunião" onBack={() => {}} origin="self-selected" />);
  expect(screen.getByText(/Escolhido por você · Caso fictício/)).toBeTruthy();
});

afterEach(() => {
  cleanup();
  localStorage.removeItem("vitalos:academia:demo:practiced:v1");
  for (const role of ["rh", "lideranca", "colaborador"]) localStorage.removeItem("vitalos:academia:q2:review:v2:" + role);
});

test("a liderança pode rever uma escolha e aplicar o princípio em um caso novo", () => {
  render(<Q2LearningCase />);
  fireEvent.change(screen.getByRole("combobox", { name: "Praticar como" }), { target: { value: "lideranca" } });
  fireEvent.click(screen.getByRole("button", { name: "Começar o caso" }));
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Como você responde ao primeiro relato?" }));
  expect((screen.getByRole("button", { name: "Ver consequência" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByRole("radio", { name: /Pedir que a equipe aguarde/ }));
  fireEvent.click(screen.getByRole("button", { name: "Ver consequência" }));
  expect(screen.getByRole("status").textContent).toContain("Vale reconsiderar");
  fireEvent.click(screen.getByRole("button", { name: "Tentar outra resposta" }));
  fireEvent.click(screen.getByRole("radio", { name: /Confirmar a dúvida/ }));
  fireEvent.click(screen.getByRole("button", { name: "Ver consequência" }));
  expect(screen.getByRole("status").textContent).toContain("Escolha adequada ao caso");
  fireEvent.click(screen.getByRole("button", { name: "Ir para a prática" }));
  expect((screen.getByRole("button", { name: "Quero experimentar" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.change(screen.getByLabelText("O que vou experimentar?"), { target: { value: "Confirmar uma dúvida e indicar quem decide" } });
  fireEvent.change(screen.getByLabelText("Em que momento?"), { target: { value: "Na próxima reunião da equipe" } });
  expect(screen.getByText(/Seu roteiro:/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Quero experimentar" }));
  expect(screen.getByText(/Você escolheu:/)).toBeTruthy();
  fireEvent.click(screen.getByRole("radio", { name: /Dizer o que falta/ }));
  fireEvent.click(screen.getByRole("button", { name: "Ver consequência" }));
  expect(screen.getByText(/A devolutiva pode informar uma pendência/)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Ver fonte e aplicação no caso" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Revelar resposta" }));
  expect(screen.getAllByText(/A devolutiva pode informar uma pendência/)).toHaveLength(2);
  fireEvent.click(screen.getByRole("button", { name: "Lembrei com clareza" }));
  expect(screen.getByText(/Próxima revisão salva neste navegador/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Voltar ao início" }));
  expect(screen.getByRole("combobox", { name: "Praticar como" })).toBeTruthy();
  cleanup();
  render(<Q2LearningCase />);
  expect(screen.queryByText(/Próxima revisão em/)).toBeNull();
  fireEvent.change(screen.getByRole("combobox", { name: "Praticar como" }), { target: { value: "lideranca" } });
  expect(screen.getByText(/Próxima revisão em/)).toBeTruthy();
});


test("o seletor abre cada lente com seu cenário próprio", () => {
  render(<AcademyLearningCases />);
  for (const [label, title] of [
    ["Q1 · Demandas de trabalho", "Quando duas demandas disputam o mesmo tempo"],
    ["Q3 · Relações de trabalho", "Quando a tarefa muda de mãos"],
    ["Q4 · Forças em ação", "Uma força em ação"],
    ["Q2 · Escuta e devolutiva", "Escutar, responder e comunicar o que mudou"],
  ]) {
    const button = screen.getByRole("button", { name: label });
    fireEvent.click(button);
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("heading", { name: title })).toBeTruthy();
  }
});

test("retoma primeiro a revisão disponível, com o papel correto e foco restaurado", () => {
  const q4 = "vitalos:academia:q4:review:v2:colaborador";
  const q1 = "vitalos:academia:q1:review:v2:rh";
  const schedule = { repetition: 1, easiness: 2.5, intervalDays: 1, lapses: 0 };
  localStorage.setItem(q4, JSON.stringify({ dueAt: "2000-01-01T12:00:00Z", schedule }));
  localStorage.setItem(q1, JSON.stringify({ dueAt: "2090-01-01T12:00:00Z", schedule }));
  try {
    render(<AcademyLearningCases />);
    const panel = screen.getByRole("region", { name: "Minhas revisões" });
    const [due, upcoming] = within(panel).getAllByRole("button");
    expect(due.textContent).toContain("Q4 · Forças em ação · Colaborador");
    expect(upcoming.textContent).toContain("Agendada para");
    fireEvent.click(due);
    expect(screen.getByRole("heading", { name: "Cartão de revisão · Colaborador" })).toBeTruthy();
    expect(screen.getByText(/quer praticar uma força sem compartilhar seu perfil/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Voltar às revisões" }));
    expect(document.activeElement).toBe(due);
  } finally {
    localStorage.removeItem(q4);
    localStorage.removeItem(q1);
  }
});

test("marca Q2 só após a aplicação correta, abre Q3 e recupera o progresso", () => {
  const storageKey = "vitalos:academia:demo:practiced:v1";
  localStorage.removeItem(storageKey);
  try {
    render(<AcademyLearningCases />);
    expect(screen.getByText(/0 de 5 casos praticados/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Q2 · Escuta e devolutiva" }));
    fireEvent.click(screen.getByRole("button", { name: "Começar o caso" }));
    fireEvent.click(screen.getByRole("radio", { name: /Pactuar um retorno/ }));
    fireEvent.click(screen.getByRole("button", { name: "Ver consequência" }));
    fireEvent.click(screen.getByRole("button", { name: "Ir para a prática" }));
    fireEvent.click(screen.getByRole("button", { name: "Vou observar primeiro" }));
    fireEvent.click(screen.getByRole("radio", { name: /Uma lista de quem/ }));
    fireEvent.click(screen.getByRole("button", { name: "Ver consequência" }));
    expect(screen.getByText(/0 de 5 casos praticados/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Tentar outra resposta" }));
    fireEvent.click(screen.getByRole("radio", { name: /Uma forma de encaminhar/ }));
    fireEvent.click(screen.getByRole("button", { name: "Ver consequência" }));
    expect(screen.getByText(/1 de 5 casos praticados/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Seguir para Q3/ }));
    expect(screen.getByRole("heading", { name: "Quando a tarefa muda de mãos" })).toBeTruthy();
    cleanup();
    render(<AcademyLearningCases />);
    expect(screen.getByText(/1 de 5 casos praticados/)).toBeTruthy();
    expect(screen.getByRole("button", { name: /Q2 · Escuta e devolutiva.*Praticado/ })).toBeTruthy();
  } finally {
    localStorage.removeItem(storageKey);
  }
});

test("retoma a primeira fase pendente e preserva o papel ao trocar de caso", () => {
  const storageKey = "vitalos:academia:demo:practiced:v1";
  localStorage.setItem(storageKey, JSON.stringify(["q1", "q2"]));
  try {
    render(<AcademyLearningCases />);
    fireEvent.change(screen.getByRole("combobox", { name: "Praticar como" }), { target: { value: "colaborador" } });
    fireEvent.click(screen.getByRole("button", { name: "Retomar trilha" }));
    expect(screen.getByRole("heading", { name: "Quando a tarefa muda de mãos" })).toBeTruthy();
    expect((screen.getByRole("combobox", { name: "Praticar como" }) as HTMLSelectElement).value).toBe("colaborador");
    expect(document.activeElement).toBe(screen.getByRole("region", { name: "Caso selecionado" }));
  } finally {
    localStorage.removeItem(storageKey);
  }
});

test("busca pelo tema sem acentos, por autor e recupera todas as fichas ao limpar", () => {
  const {container} = render(<AcademyLearningCases />);
  container.querySelector("details")!.open = true;
  const search = screen.getByRole("searchbox", { name: "Buscar por tema, autor ou caso" });
  fireEvent.change(search, { target: { value: "seguranca psicologica" } });
  expect(screen.getByRole("button", { name: "Consultar fonte de Q2" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Consultar fonte de Q3" })).toBeNull();
  fireEvent.change(search, { target: { value: "Kern" } });
  expect(screen.getByRole("button", { name: "Consultar fonte de Q3" })).toBeTruthy();
  fireEvent.change(search, { target: { value: "termo inexistente" } });
  expect(screen.getByText(/Nenhuma ficha corresponde/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Limpar busca" }));
  expect(screen.getAllByRole("button", { name: /Consultar fonte de Q/ })).toHaveLength(4);
  expect(document.activeElement).toBe(search);
});

test("abre o exercício pela biblioteca e preserva o tema encontrado", () => {
  const {container} = render(<AcademyLearningCases />);
  container.querySelector("details")!.open = true;
  const search = screen.getByRole("searchbox", { name: "Buscar por tema, autor ou caso" });
  fireEvent.change(search, { target: { value: "Manual de classificação" } });
  expect(screen.getByRole("button", { name: "Consultar fonte de Q4" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Praticar Q4" }));
  const selected = screen.getByRole("region", { name: "Caso selecionado" });
  expect(within(selected).getByRole("heading", { name: "Uma força em ação" })).toBeTruthy();
  expect(document.activeElement).toBe(selected);
  expect((search as HTMLInputElement).value).toBe("Manual de classificação");
});

test("encontra a ficha da Arena Q2 pelo autor e expõe os limites", () => {
  const { container } = render(<AcademyLearningCases />);
  container.querySelector("details")!.open = true;
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Mowbray" } });
  fireEvent.change(screen.getByLabelText("Etapa da evidência"), { target: { value: "q1" } });
  expect(screen.getByText(/Nenhuma ficha corresponde/)).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Etapa da evidência"), { target: { value: "q2" } });
  fireEvent.click(screen.getByRole("button", { name: "Ver achados e limites" }));
  const source = screen.getByRole("dialog", { name: "O uso dos canais de escuta pela gestão" });
  expect(within(source).getByText(/dois casos qualitativos/)).toBeTruthy();
  expect(within(source).getByRole("link", { name: "Abrir artigo original" }).getAttribute("href")).toBe("https://doi.org/10.1111/1467-8551.12469");
});

test("o hero do Q1 inicia uma missão especificamente para SST", () => {
  render(<AcademyLearningCases recommendationAvailability="under-review" />);
  expect(screen.getByRole("heading", { name: "Conteúdo em revisão editorial" })).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Perfil da prática fictícia"), { target: { value: "sst" } });
  fireEvent.click(screen.getByRole("button", { name: "Começar prática" }));
  expect(screen.getByRole("radio", { name: /Observar a atividade nos horários críticos/ })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Por que recebi esta recomendação?" })).toBeNull();
});

test("acompanha a aplicação separadamente da data de revisão", () => {
  const reviewKey = "vitalos:academia:q2:review:v2:lideranca";
  const practiceKey = "vitalos:academia:demo:practice:v1:q2:lideranca";
  const originalReview = JSON.stringify({ dueAt: "2090-01-01T12:00:00Z", schedule: { repetition: 1, easiness: 2.5, intervalDays: 1, lapses: 0 } });
  localStorage.setItem(reviewKey, originalReview);
  try {
    render(<AcademyLearningCases />);
    const card = () => screen.getByRole("button", { name: /Q2 · Escuta e devolutiva · Liderança/ });
    fireEvent.change(screen.getByLabelText("Mostrar cartões"), { target: { value: "due" } });
    expect(screen.getByText(/Nenhum cartão disponível agora/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Mostrar cartões"), { target: { value: "scheduled" } });
    fireEvent.click(card());
    expect(screen.getByText("Aplique em outro cenário")).toBeTruthy();
    expect(screen.getByText(/Organizar a escuta e dar retorno à equipe/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Revelar resposta" }));
    expect(screen.getByText(/diga o que depende do RH e marque o próximo retorno/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Ver fonte e limites da revisão" }));
    const source = screen.getByRole("dialog", { name: "O uso dos canais de escuta pela gestão" });
    expect(within(source).getByText(/dois casos qualitativos/)).toBeTruthy();
    (source as HTMLDialogElement).close();
    fireEvent.click(screen.getByRole("radio", { name: "Quero ajustar antes de tentar de novo" }));
    expect(screen.getByText(/Mude um detalhe de cada vez/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("O que observei"), { target: { value: "Ainda há um impedimento" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar acompanhamento" }));
    expect(screen.getByText("Acompanhamento salvo neste navegador.")).toBeTruthy();
    expect(localStorage.getItem(reviewKey)).toBe(originalReview);
    fireEvent.click(screen.getByRole("button", { name: "Voltar às revisões" }));
    fireEvent.click(card());
    expect((screen.getByRole("radio", { name: "Quero ajustar antes de tentar de novo" }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText("O que observei") as HTMLSelectElement).value).toBe("Ainda há um impedimento");
    fireEvent.click(screen.getByRole("button", { name: "Retomar a prática" }));
    expect((screen.getByLabelText("Perfil no laboratório") as HTMLSelectElement).value).toBe("lideranca");
    expect(screen.getByRole("radio", { name: /Confirmar o que a equipe espera saber/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Voltar ao cartão de revisão" }));
    expect((screen.getByLabelText("O que observei") as HTMLSelectElement).value).toBe("Ainda há um impedimento");
  } finally {
    localStorage.removeItem(reviewKey);
    localStorage.removeItem(practiceKey);
  }
});

test("Q1 e Q2 preservam a prática geral quando a recomendação fica suspensa", () => {
  const { rerender } = render(<AcademyLearningCases recommendationAvailability="insufficient-reading" />);
  expect(screen.getByRole("heading", { name: "Leitura insuficiente para recomendar uma prática" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Praticar recomendação" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Q2 · Escuta e devolutiva" }));
  rerender(<AcademyLearningCases recommendationAvailability="source-unavailable" />);
  expect(screen.getByRole("heading", { name: "Referência da recomendação indisponível" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Abrir Laboratório de Decisões" }));
  expect(screen.getByRole("heading", { name: "A equipe foi ouvida. O que acontece agora?" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Por que recebi esta recomendação?" })).toBeNull();
});

test("a biblioteca preserva os 18 drivers e permite praticar quando a leitura é insuficiente", () => {
  render(<AcademyLearningCases showDriverCatalog recommendationAvailability="insufficient-reading" />);
  expect(screen.getByText("18 de 18 drivers")).toBeTruthy();
  expect(screen.getAllByText("Exercício sugerido")).toHaveLength(18);
  expect(screen.getAllByText("Hipótese para investigar")).toHaveLength(18);
  expect(screen.getAllByText(/a hipótese ainda aguarda revisão de evidência específica/i)).toHaveLength(15);
  fireEvent.change(screen.getByLabelText("Buscar driver"), { target: { value: "remuneracao" } });
  expect(screen.getByText("1 de 18 drivers")).toBeTruthy();
  expect(screen.getByText("Sem driver operacional específico")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Buscar driver"), { target: { value: "employee voice" } });
  const entry = screen.getByText("Voz dos trabalhadores").closest("details")!;
  entry.setAttribute("open", "");
  expect(within(entry).getByRole("link", { name: /Gestão e voz dos trabalhadores/ })).toBeTruthy();
  fireEvent.click(within(entry).getByRole("button", { name: "Praticar no caso fictício Q2" }));
  expect(screen.getByRole("heading", { name: "A equipe foi ouvida. O que acontece agora?" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Por que recebi esta recomendação?" })).toBeNull();
});

test("RH leva a prática Q1 ao Agir e retoma a missão", () => {
  render(<AcademyLearningCases showDriverCatalog />);
  fireEvent.click(screen.getByRole("button", { name: "Começar prática" }));

  function respond(choice: RegExp, reason: number) {
    fireEvent.click(screen.getByRole("radio", { name: choice }));
    fireEvent.click(within(screen.getByRole("group", { name: "O que pesou na sua escolha?" })).getAllByRole("radio")[reason]);
    fireEvent.click(screen.getByRole("button", { name: "Ver devolutiva" }));
  }

  respond(/Cruzar a leitura agregada/, 0);
  fireEvent.click(screen.getByRole("button", { name: "Resolver outro caso" }));
  respond(/Examinar com SST e a equipe/, 1);
  fireEvent.click(screen.getByRole("button", { name: "Abrir Arena de Evidências" }));
  respond(/Acompanhar separadamente/, 1);
  fireEvent.click(screen.getByRole("button", { name: "Abrir Estúdio de Intervenções" }));
  fireEvent.change(screen.getByLabelText("Quando você revisaria a proposta?"), { target: { value: "Após a primeira semana de teste da medida" } });
  fireEvent.click(screen.getByRole("button", { name: "Conferir minuta" }));
  fireEvent.click(screen.getByRole("button", { name: "Ouvir a equipe e revisar a medida" }));
  fireEvent.click(screen.getByRole("button", { name: "Revisar minuta no Agir" }));

  expect(screen.getByText(/Q1 · Demandas no trabalho/)).toBeTruthy();
  expect(screen.getByDisplayValue(/Comparar ajuste de prioridade/)).toBeTruthy();
  expect(screen.getByText("Preparar uma intervenção no Estúdio")).toBeTruthy();
  expect(screen.getByRole("link", { name: "Consultar orientação do MTE" })).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Quem acompanha?"), { target: { value: "Liderança da equipe" } });
  expect(screen.getByText(/Liderança da equipe acompanha/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Voltar à missão" }));
  fireEvent.click(screen.getByRole("button", { name: "Revisar minuta no Agir" }));
  expect(screen.getByRole("region", { name: "Agir · Revisar minuta fictícia" })).toBeTruthy();
  expect(screen.getByText(/Liderança da equipe acompanha/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Voltar à missão" }));
  fireEvent.click(screen.getByRole("button", { name: "Continuar para o Q2" }));
  expect(screen.getByText("Continuação da trilha · Caso fictício")).toBeTruthy();
});

test("a recomendação Q2 liga a fonte, a missão e a minuta fictícia", () => {
  render(<AcademyLearningCases />);
  fireEvent.click(screen.getByRole("button", { name: "Q2 · Escuta e devolutiva" }));
  expect((screen.getByLabelText("Perfil da prática fictícia") as HTMLSelectElement).value).toBe("lideranca");
  fireEvent.change(screen.getByLabelText("Perfil da prática fictícia"), { target: { value: "rh" } });
  fireEvent.click(screen.getByRole("button", { name: "Por que recebi esta recomendação?" }));
  const recommendation = screen.getByRole("dialog", { name: "Por que recebi esta recomendação?" });
  expect(within(recommendation).getByText(/FIB-T · Item 20/)).toBeTruthy();
  expect(within(recommendation).getByText(/FURTADO, C. A./)).toBeTruthy();
  expect(within(recommendation).getByRole("link", { name: "Consultar estudo original" }).getAttribute("href")).toBe("https://doi.org/10.1111/1467-8551.12469");
  (recommendation as HTMLDialogElement).close();
  fireEvent.click(screen.getByRole("button", { name: "Começar prática" }));
  expect(screen.getByRole("heading", { name: "A equipe foi ouvida. O que acontece agora?" })).toBeTruthy();
  const reason = (index: string) => within(screen.getByRole("group", { name: "O que pesou na sua escolha?" })).getAllByRole("radio")[Number(index)];
  const submit = () => fireEvent.click(screen.getByRole("button", { name: "Ver devolutiva" }));
  const choose = (name: RegExp) => fireEvent.click(screen.getByRole("radio", { name }));
  const justify = (value = "0") => fireEvent.click(reason(value));
  choose(/Propor um canal adicional/);
  expect((screen.getByRole("button", { name: "Ver devolutiva" }) as HTMLButtonElement).disabled).toBe(true);
  justify();
  submit();
  expect((screen.getByRole("button", { name: "Resolver outro caso" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Tentar outra decisão" }));
  choose(/Verificar onde o retorno/);
  justify();
  submit();
  expect(screen.getByRole("button", { name: "Ver evidência" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Resolver outro caso" }));
  choose(/Investigar a barreira/);
  justify("1");
  submit();
  expect((screen.getByRole("button", { name: "Abrir Arena de Evidências" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Tentar outra decisão" }));
  choose(/Investigar a barreira/);
  justify();
  submit();
  fireEvent.click(screen.getByRole("button", { name: "Abrir Arena de Evidências" }));
  choose(/No contexto estudado/);
  justify();
  submit();
  fireEvent.click(screen.getByRole("button", { name: "Abrir Estúdio de Intervenções" }));
  fireEvent.change(screen.getByLabelText("Quando você revisaria a proposta?"), { target: { value: "Após a primeira devolutiva combinada" } });
  fireEvent.click(screen.getByRole("button", { name: "Conferir minuta" }));
  expect(screen.getByText("Minuta da simulação pronta")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Encerrar com o registro de execução" }));
  expect(screen.getByText(/O registro confirma que a ação aconteceu/)).toBeTruthy();
  expect(screen.queryByText("Revisar o que aprendi")).toBeNull();
  expect(localStorage.getItem("vitalos:academia:demo:practiced:v1")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Ouvir a equipe e revisar a medida" }));
  fireEvent.click(screen.getByRole("button", { name: "Ouvir a equipe e revisar a medida" }));
  expect(JSON.parse(localStorage.getItem("vitalos:academia:demo:practiced:v1")!)).toEqual(["q2"]);
  fireEvent.click(screen.getByText("Revisar o que aprendi"));
  fireEvent.click(screen.getByRole("button", { name: "Revelar resposta" }));
  fireEvent.click(screen.getByRole("button", { name: "Lembrei com clareza" }));
  expect(screen.getByText("Próxima revisão salva neste navegador.")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Revisar minuta no Agir" }));
  expect(screen.getByRole("heading", { name: "Agir · Revisar minuta fictícia" })).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Quem acompanha?"), { target: { value: "RH" } });
  expect(screen.getByText(/RH acompanha\./)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Voltar à missão" }));
  expect(screen.getByText("Minuta da simulação pronta")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Revisar minuta no Agir" }));
  expect((screen.getByLabelText("Quem acompanha?") as HTMLSelectElement).value).toBe("RH");
  fireEvent.click(screen.getByRole("button", { name: "Voltar à missão" }));
  fireEvent.click(screen.getByRole("button", { name: "Continuar para o Q3" }));
  expect(screen.getByRole("heading", { name: "Quando a tarefa muda de mãos" })).toBeTruthy();
  expect(screen.getByText(/1 de 5 casos praticados/)).toBeTruthy();
  expect(screen.getByText("Próximo caso pendente")).toBeTruthy();
});

test("a ficha Q2 abre o laboratório com o perfil selecionado", () => {
  render(<AcademyLearningCases />);
  fireEvent.change(screen.getByRole("combobox", { name: "Praticar como" }), { target: { value: "colaborador" } });
  fireEvent.click(screen.getByText("Biblioteca de evidências"));
  fireEvent.click(screen.getByRole("button", { name: "Praticar com esta evidência · Q2" }));
  expect(screen.getByText("Q2 · Colaborador · Caso fictício")).toBeTruthy();
  expect(screen.getByRole("radio", { name: /Pedir clareza sobre o encaminhamento/ })).toBeTruthy();
});


test("Q1 liga a leitura agregada à ação, à NR-1 e aos limites da evidência", () => {
  render(<AcademyLearningCases />);
  fireEvent.click(screen.getByText("Biblioteca de evidências", { exact: true }));
  fireEvent.click(screen.getByRole("button", { name: "Praticar com esta evidência · Q1" }));
  expect(screen.getByRole("heading", { name: "Duas entregas, o mesmo prazo" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Por que recebi esta recomendação?" }));
  const recommendation = screen.getByRole("dialog", { name: "Por que recebi esta recomendação?" });
  expect(within(recommendation).getByText(/itens 1A, 1B, 2A, 2B, 3A, 3B/)).toBeTruthy();
  expect(within(recommendation).getByRole("link", { name: "Consultar orientação do MTE" })).toBeTruthy();
  (recommendation as HTMLDialogElement).close();

  const role = screen.getByLabelText("Perfil no laboratório");
  fireEvent.change(role, { target: { value: "lideranca" } });
  expect(screen.getByRole("radio", { name: /Reorganizar com a equipe/ })).toBeTruthy();
  fireEvent.change(role, { target: { value: "colaborador" } });
  expect(screen.getByRole("radio", { name: /Descrever as entregas/ })).toBeTruthy();
  fireEvent.change(role, { target: { value: "gestor" } });

  function respond(answer: RegExp, reason: string) {
    fireEvent.click(screen.getByRole("radio", { name: answer }));
    fireEvent.click(within(screen.getByRole("group", { name: "O que pesou na sua escolha?" })).getAllByRole("radio")[Number(reason)]);
    fireEvent.click(screen.getByRole("button", { name: "Ver devolutiva" }));
  }

  respond(/Rever metas concorrentes/, "0");
  expect(screen.getByRole("button", { name: "Como isso se conecta à NR-1?" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Resolver outro caso" }));
  respond(/Autorizar a revisão da escala/, "1");
  fireEvent.click(screen.getByRole("button", { name: "Abrir Arena de Evidências" }));
  expect(screen.getByRole("button", { name: "Ver estudo sobre demandas e apoio" })).toBeTruthy();
  respond(/Acompanhar separadamente/, "1");
  expect(screen.getByRole("status").textContent).toContain("as demandas crônicas");
  fireEvent.click(screen.getByRole("button", { name: "Abrir Estúdio de Intervenções" }));
  fireEvent.change(screen.getByLabelText("Quando você revisaria a proposta?"), { target: { value: "Após a primeira semana de teste da medida" } });
  fireEvent.click(screen.getByRole("button", { name: "Conferir minuta" }));
    expect(screen.getByText(/Revisão: Após a primeira semana de teste da medida/)).toBeTruthy();
  const key = "vitalos:academia:q1:review:v2:gestor";
  try {
    fireEvent.click(screen.getByRole("button", { name: "Encerrar com o registro de execução" }));
  expect(screen.getByText(/O registro confirma que a ação aconteceu/)).toBeTruthy();
  expect(screen.queryByText("Revisar o que aprendi")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Ouvir a equipe e revisar a medida" }));
  fireEvent.click(screen.getByText("Revisar o que aprendi"));
    expect(screen.getByRole("heading", { name: "Cartão de revisão · Gestão" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Revelar resposta" }));
    expect(screen.getByText(/Revise metas, capacidade e recursos/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Lembrei com clareza" }));
    expect(localStorage.getItem(key)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Continuar para o Q2" }));
    expect(screen.getByRole("heading", { name: "A equipe foi ouvida. O que acontece agora?" })).toBeTruthy();
    expect(screen.getByText("Q2 · Gestão · Caso fictício")).toBeTruthy();
    expect(screen.getByRole("radio", { name: /Definir com RH quem decide/ })).toBeTruthy();
    expect(screen.queryByText("Minuta da simulação pronta")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Voltar à Academia" }));
    expect(screen.getByRole("button", { name: /Demandas de trabalho · Gestão/ })).toBeTruthy();
  } finally {
    localStorage.removeItem(key);
  }
});


test("a matriz Q1 cobre a referência brasileira e separa temas já curados", () => {
  render(<AcademyLearningCases />);
  fireEvent.click(screen.getByRole("button", { name: "Q1 · Demandas de trabalho" }));
  fireEvent.click(screen.getByRole("button", { name: "Abrir Laboratório de Decisões" }));
  fireEvent.click(screen.getByText("Explorar temas do COPSOQ e da NR-1"));
  const select = screen.getByLabelText("Tema para investigar") as HTMLSelectElement;
  expect(select.options.length).toBe(11);
  expect(screen.getByText(/Itens 1A, 1B, 2A, 2B, 3A, 3B/)).toBeTruthy();
  expect(screen.getAllByRole("link", { name: "Consultar a fonte do estudo" })).toHaveLength(2);
  fireEvent.change(select, { target: { value: "offensive_behaviours" } });
  expect(screen.getByText(/Itens 20, 21, 22, 23/)).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Consultar a fonte do estudo" })).toBeNull();
});






test("a abertura muda o propósito da missão e a prática da Gestão entre Q1 e Q2", () => {
  render(<AcademyLearningCases />);
  for (const [phase, title, practice] of [
    ["Q1 · Demandas de trabalho", "Entender a pressão antes de agir", "Identifique que mudança em metas ou recursos depende da gestão."],
    ["Q2 · Escuta e devolutiva", "Fechar o ciclo da escuta", "Destrave pendências entre áreas e garanta condições para o retorno."],
  ]) {
    fireEvent.click(screen.getByRole("button", { name: phase }));
    fireEvent.click(screen.getByRole("button", { name: "Abrir Laboratório de Decisões" }));
    fireEvent.change(screen.getByLabelText("Perfil no laboratório"), { target: { value: "gestor" } });
    expect(screen.getByRole("heading", { name: title })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Por que isso importa?" }));
    const explanation = screen.getByRole("dialog", { name: "Por que isso importa?" });
    expect(within(explanation).getByText(practice)).toBeTruthy();
    expect(within(explanation).getByRole("button", { name: "Fechar explicação da missão" })).toBeTruthy();
    (explanation as HTMLDialogElement).close();
    fireEvent.click(screen.getByRole("button", { name: "Voltar à Academia" }));
  }
});


test("Q4 oferece observação voluntária e fonte durante a aplicação", () => {
  render(<Q2LearningCase lens="q4" initialRole="lideranca" />);
  fireEvent.click(screen.getByRole("button", { name: "Começar o caso" }));
  fireEvent.click(screen.getByRole("radio", { name: /Apresentar opções de comportamento/ }));
  fireEvent.click(screen.getByRole("button", { name: "Ver consequência" }));
  fireEvent.click(screen.getByRole("button", { name: "Ir para a prática" }));
  expect(screen.getByText(/Registre apenas ajustes na dinâmica da equipe/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Ver fonte e aplicação no caso" }));
  const source = screen.getByRole("dialog", { name: "Classificação das forças de caráter" });
  expect(within(source).getByRole("link", { name: "Consultar publicação original" })).toBeTruthy();
  (source as HTMLDialogElement).close();
  fireEvent.click(screen.getByRole("button", { name: "Vou observar primeiro" }));
  expect(screen.getByText(/Registre apenas ajustes na dinâmica da equipe/)).toBeTruthy();
});

function completeQ5Classification() {
  fireEvent.click(screen.getByRole("radio", { name: /publicou as duas devolutivas/ }));
  fireEvent.click(screen.getByRole("radio", { name: /teve dificuldade de encontrar/ }));
  fireEvent.click(screen.getByRole("radio", { name: /O efeito ainda não foi avaliado/ }));
  fireEvent.click(screen.getByRole("button", { name: "Conferir classificação" }));
  fireEvent.click(screen.getByRole("radio", { name: /^Ajustar/ }));
}

test("Q5 só conclui com revisão definida e diferencia efeito de execução", () => {
  let completions = 0;
  render(<Q5SynthesisCase onComplete={() => { completions++; }} />);
  completeQ5Classification();
  const finish = screen.getByRole("button", { name: "Montar síntese do ciclo" }) as HTMLButtonElement;
  expect(finish.disabled).toBe(true);
  fireEvent.change(screen.getByLabelText("Quando revisar a proposta?"), { target: { value: "Após a próxima devolutiva" } });
  fireEvent.click(finish);
  expect(completions).toBe(1);
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Síntese para revisão" }));
  expect(screen.getByText("Efeito:").parentElement?.textContent).toBe("Efeito: ainda não avaliado.");
  expect(screen.getByText("Quando:").parentElement?.textContent).toBe("Quando: Após a próxima devolutiva.");
  const transfer = screen.getByText("Aplicar a síntese em outro cenário").closest("details")!;
  transfer.open = true;
  fireEvent.click(within(transfer).getByRole("button", { name: "Ver o novo caso" }));
  fireEvent.click(within(transfer).getByRole("radio", { name: /reduziu os pedidos urgentes/ }));
  expect(within(transfer).getByText(/A mudança de volume também pode ter contribuído/)).toBeTruthy();
  fireEvent.click(within(transfer).getByRole("radio", { name: /houve menos pedidos urgentes/ }));
  expect(within(transfer).getByText(/acompanhe períodos comparáveis/)).toBeTruthy();
  expect(completions).toBe(1);
});

test("a síntese Q5 chega ao Q1 sem apagar o progresso da trilha", () => {
  const storageKey = "vitalos:academia:demo:practiced:v1";
  localStorage.setItem(storageKey, JSON.stringify(["q1", "q2"]));
  try {
    render(<AcademyLearningCases />);
    fireEvent.click(screen.getByRole("button", { name: /Q5 · Consolidar e decidir/ }));
    completeQ5Classification();
    fireEvent.change(screen.getByLabelText("Quando revisar a proposta?"), { target: { value: "Na próxima reunião de acompanhamento" } });
    fireEvent.click(screen.getByRole("button", { name: "Montar síntese do ciclo" }));
    expect(screen.getByRole("button", { name: "Retomar primeiro caso pendente" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Levar a proposta ao próximo Q1" }));
    const handoff = screen.getByRole("region", { name: "Da síntese Q5 à próxima escuta" });
    expect(within(handoff).getByText(/Mudar o local ou o formato da devolutiva/)).toBeTruthy();
    expect(within(handoff).getByText("Na próxima reunião de acompanhamento")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("region", { name: "Caso selecionado" }));
    expect(JSON.parse(localStorage.getItem(storageKey)!)).toEqual(["q1", "q2", "q5"]);
    fireEvent.click(screen.getByRole("button", { name: "Retomar trilha" }));
    expect(screen.getByRole("heading", { name: "Quando a tarefa muda de mãos" })).toBeTruthy();
  } finally {
    localStorage.removeItem(storageKey);
  }
});

test("Q3 e Q4 orientam a decisão por perfil e o Q5 apresenta os fatos para classificar", () => {
  render(<AcademyLearningCases />);
  fireEvent.click(screen.getByRole("button", { name: "Q3 · Relações de trabalho" }));
  fireEvent.change(screen.getByLabelText("Praticar como"), { target: { value: "colaborador" } });
  expect(screen.getByRole("heading", { name: "Coordenar relações no trabalho" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Por que isso importa?" }));
  const explanation = screen.getByRole("dialog", { name: "Por que isso importa?" });
  expect(within(explanation).getByText(/Confirme o próximo passo/)).toBeTruthy();
  (explanation as HTMLDialogElement).close();
  fireEvent.click(screen.getByRole("button", { name: "Q4 · Forças em ação" }));
  expect(screen.getByText(/Escolha uma força e imagine um comportamento/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /Q5 ·/ }));
  expect(screen.getByText("O que foi registrado")).toBeTruthy();
  expect(screen.getByText("O que falta avaliar")).toBeTruthy();
});

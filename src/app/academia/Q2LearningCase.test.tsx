/** @jsxImportSource react */
import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { AcademyLearningCases, Q2LearningCase } from "./Q2LearningCase";
import { Q5SynthesisCase } from "./Q5SynthesisCase";
import { DemoAgirDraft, LabRecommendation } from "./LabRecommendation";
import { BenefitOfferPilot } from "./BenefitOfferPilot";
import { DecisionLab } from "./DecisionLab";

test("a retomada de uma minuta preserva a revisão da missão sem conceder conclusão novamente", () => {
  let completed = 0;
  render(<DecisionLab lens="q2" role="lideranca" onBack={() => {}} evidence={null} arenaEvidence={null}
    onComplete={() => { completed++; }} onDraft={() => {}} resumeReview="Na próxima revisão coletiva de prioridades" />);
  expect(screen.getByText(/Etapa 4 de 4/)).toBeTruthy();
  expect((screen.getByLabelText("Quando você revisaria a proposta?") as HTMLSelectElement).value).toBe("Na próxima revisão coletiva de prioridades");
  expect(screen.getByRole("button", { name: "Revisar minuta no Agir" })).toBeTruthy();
  expect(completed).toBe(0);
});

test("a Sala de Ensaio permite rever a resposta e concluir os três turnos", () => {
  const { unmount } = render(<AcademyLearningCases showDriverCatalog />);
  fireEvent.click(screen.getByRole("button", { name: "Q2 · Escuta e devolutiva" }));
  fireEvent.click(screen.getByRole("button", { name: "Começar prática" }));
  screen.getByText(/Sala de Ensaio · Conversa de devolutiva/).closest("details")!.open = true;
  fireEvent.click(screen.getByRole("button", { name: /Mande a sugestão outra vez/ }));
  expect(screen.getByText(/Pedir outro envio aumenta/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Avançar na conversa" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: /Você consegue me contar/ }));
  fireEvent.click(screen.getByRole("button", { name: "Avançar na conversa" }));
  fireEvent.click(screen.getByRole("button", { name: /sem citar seu nome/ }));
  fireEvent.click(screen.getByRole("button", { name: "Avançar na conversa" }));
  fireEvent.click(screen.getByRole("button", { name: /Na sexta-feira eu atualizo/ }));
  fireEvent.click(screen.getByRole("button", { name: "Concluir ensaio" }));
  expect(screen.getByRole("heading", { name: "Você fechou a conversa de devolutiva" })).toBeTruthy();
  screen.getByText("Volte em outro caso").closest("details")!.open = true;
  const checkTransfer = screen.getByRole("button", { name: "Conferir a aplicação em outro caso" });
  expect(checkTransfer).toHaveProperty("disabled", true);
  fireEvent.click(screen.getByRole("radio", { name: /Encaminhar à coordenação/ }));
  fireEvent.click(screen.getByRole("radio", { name: /Toda sugestão precisa/ }));
  fireEvent.click(checkTransfer);
  expect(screen.getByText(/o repasse está sob a responsabilidade/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Agendar revisão em Meu aprendizado" })).toBeNull();
  fireEvent.click(screen.getByRole("radio", { name: /Abrir uma escuta acessível/ }));
  fireEvent.click(screen.getByRole("radio", { name: /Quem trabalha à noite tem uma barreira/ }));
  fireEvent.click(checkTransfer);
  expect(screen.getByText(/Você adaptou sua decisão/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Registrar conclusão e liberar diploma" })).toBeNull();
  const schedule = screen.getByRole("button", { name: "Agendar revisão em Meu aprendizado" });
  const key = "vitalos:academia:q2:review:v2:lideranca";
  fireEvent.click(schedule);
  const saved = localStorage.getItem(key)!;
  expect(Date.parse(JSON.parse(saved).dueAt)).toBeGreaterThan(Date.now());
  fireEvent.click(schedule);
  expect(localStorage.getItem(key)).toBe(saved);
  unmount();
  localStorage.setItem(key, JSON.stringify({ ...JSON.parse(saved), dueAt: new Date(Date.now() - 1000).toISOString() }));
  render(<AcademyLearningCases showDriverCatalog />);
  const reviews = within(screen.getByRole("region", { name: "Minhas revisões" }));
  fireEvent.click(screen.getByRole("link", { name: "Ver revisões disponíveis" }));
  expect(screen.getByLabelText("Mostrar cartões")).toHaveProperty("value", "due");
  fireEvent.click(reviews.getByRole("button", { name: /Escuta e devolutiva.*Liderança/ }));
  expect(screen.getByText(/O prazo de retorno chegou/)).toBeTruthy();
  expect(screen.getByText(/só o RH pode mudar o canal/)).toBeTruthy();
  expect(screen.queryByText(/Dê uma atualização coletiva sem identificar/)).toBeNull();
  const reveal = screen.getByRole("button", { name: "Revelar resposta" });
  const answer = document.getElementById(reveal.getAttribute("aria-controls")!);
  expect(answer?.hidden).toBe(true);
  fireEvent.click(reveal);
  expect(answer?.hidden).toBe(false);
  expect(reveal.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByText(/Dê uma atualização coletiva sem identificar/)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Ver fonte e limites da revisão" })).toBeTruthy();
  expect(localStorage.getItem("vitalos:bem-estar-tv:florescer:preview:v1")).toBeNull();
});

test("a minuta preserva a escolha voluntária como origem", () => {
  render(<DemoAgirDraft lens="q2" review="Na próxima reunião" onBack={() => {}} origin="self-selected" />);
  expect(screen.getByText(/Escolhido por você · Caso fictício/)).toBeTruthy();
});

test("recomendação e proposta distinguem leitura publicada, vínculo sintético e curadoria", () => {
  const { rerender } = render(<LabRecommendation lens="q2" role="rh" context={{ kind: "published-reading", reference: "leitura-q2" }} />);
  expect(screen.getByText("Prática aberta a partir de leitura publicada")).toBeTruthy();
  expect(screen.getByText(/Referência da leitura: leitura-q2.*cenário fictício/)).toBeTruthy();
  rerender(<LabRecommendation lens="q2" role="rh" context={{ kind: "institutional-editorial" }} />);
  expect(screen.getByText("Curadoria por perfil · Caso fictício")).toBeTruthy();
  expect(screen.queryByText(/leitura-q2/)).toBeNull();
  rerender(<DemoAgirDraft lens="q2" review="Na próxima reunião" onBack={() => {}} context={{ kind: "synthetic-reading", reference: "teste-q2" }} />);
  expect(screen.getByText(/vínculo sintético de teste/)).toBeTruthy();
  expect(screen.getByText("Referência da leitura: teste-q2")).toBeTruthy();
  expect(screen.queryByText(/leitura publicada/)).toBeNull();
  rerender(<DemoAgirDraft lens="q2" review="Na próxima reunião" onBack={() => {}} origin="self-selected" context={{ kind: "published-reading", reference: "leitura-q2" }} />);
  expect(screen.getByText(/Escolhido por você/)).toBeTruthy();
  expect(screen.queryByText(/leitura-q2/)).toBeNull();
});

afterEach(() => {
  cleanup();
  localStorage.removeItem("vitalos:bem-estar-tv:florescer:preview:v1");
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
  const guidedFilter = screen.getByRole("checkbox", { name: "Mostrar só drivers com prática guiada" });
  fireEvent.click(guidedFilter);
  expect(screen.getByText("3 de 18 drivers")).toBeTruthy();
  expect(screen.getAllByText("Como cada perfil aplica")).toHaveLength(3);
  fireEvent.click(guidedFilter);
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

test("chegar pela Bem-Estar TV abre o driver sem iniciar a prática", () => {
  render(<AcademyLearningCases showDriverCatalog initialDriver="operational-design" />);
  const summary = screen.getByText("Desenho operacional");
  expect(summary.closest("details")?.open).toBe(true);
  expect(document.activeElement).toBe(summary);
  expect(screen.getByText("1 de 18 drivers")).toBeTruthy();
  expect(screen.queryByRole("heading", { name: "Laboratório de Decisões" })).toBeNull();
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
  expect(screen.queryByRole("button", { name: "Registrar conclusão e liberar diploma" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Ouvir a equipe e revisar a medida" }));
  fireEvent.click(screen.getByRole("button", { name: "Registrar conclusão e liberar diploma" }));
  expect(screen.getByText(/\+10 FT de demonstração/)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Baixar Diplominha Florescer" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Registrar conclusão e liberar diploma" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Revisar minuta no Agir" }));

  expect(screen.getByText(/Q1 · Demandas no trabalho/)).toBeTruthy();
  expect(screen.getByText(/Comparar ajuste de prioridade/)).toBeTruthy();
  expect(screen.getByText("Preparar uma intervenção no Estúdio")).toBeTruthy();
  expect(screen.getByRole("link", { name: "Consultar orientação do MTE" })).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Quem acompanha?"), { target: { value: "Liderança da equipe" } });
  fireEvent.change(screen.getByLabelText("Quando revisar?"), { target: { value: "Na próxima revisão da distribuição das entregas" } });
  expect(screen.getByText(/Liderança da equipe acompanha/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Voltar à missão" }));
  fireEvent.click(screen.getByRole("button", { name: "Revisar minuta no Agir" }));
  expect(screen.getByRole("region", { name: "Agir · Revisar minuta fictícia" })).toBeTruthy();
  expect(screen.getByText(/Liderança da equipe acompanha/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Voltar à missão" }));
  fireEvent.click(screen.getByRole("button", { name: "Continuar para o Q2" }));
  expect(screen.getByText("Continuação da trilha · Caso fictício")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Voltar à Academia" }));
  fireEvent.click(screen.getByRole("button", { name: "Retomar planejamento Q1" }));
  expect(screen.getByText(/Etapa 4 de 4/)).toBeTruthy();
  expect((screen.getByLabelText("Quando você revisaria a proposta?") as HTMLSelectElement).value).toBe("Na próxima revisão da distribuição das entregas");
  fireEvent.click(screen.getByRole("button", { name: "Revisar minuta no Agir" }));
  expect((screen.getByLabelText("Quem acompanha?") as HTMLSelectElement).value).toBe("Liderança da equipe");
  expect((screen.getByLabelText("Quando revisar?") as HTMLSelectElement).value).toBe("Na próxima revisão da distribuição das entregas");
  fireEvent.click(screen.getByRole("button", { name: "Voltar à missão" }));
  fireEvent.click(screen.getByRole("button", { name: "Voltar à Academia" }));
  screen.getByText("Minhas conquistas · 10 FT").closest("details")!.open = true;
  fireEvent.click(screen.getByRole("button", { name: /Ver diploma/ }));
  const diploma = within(screen.getByRole("dialog", { name: "Conquista da Academia Viva" }));
  expect(diploma.getByRole("button", { name: "Baixar Diplominha Florescer" })).toBeTruthy();
  expect(diploma.queryByRole("button", { name: "Registrar conclusão e liberar diploma" })).toBeNull();
});

test("a Vitrine pré-visualiza uma oferta e simula um aceite independente de FT", () => {
  render(<BenefitOfferPilot />);
  for (const details of document.querySelectorAll("details")) details.open = true;
  const fields = {
    "Nome do benefício": "Visita guiada em grupo",
    "Público elegível": "Equipe fictícia",
    "Período de oferta": "Durante o piloto",
    "Área responsável pela entrega": "Comitê de cultura",
    "Como funciona": "Encontro com mediação cultural",
    "Contrapartida coletiva": "Oficina aberta para a equipe",
  };
  for (const [label, value] of Object.entries(fields)) fireEvent.change(screen.getByLabelText(label), { target: { value } });
  fireEvent.click(screen.getByRole("button", { name: "Revisar e pré-visualizar benefício" }));
  expect(within(screen.getByRole("article", { name: "Prévia do benefício" })).getByText("Visita guiada em grupo")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Simular oferta a outra pessoa" }));
  fireEvent.click(screen.getByRole("button", { name: "Simular aceite da pessoa convidada" }));
  expect(screen.getByText(/Aceite simulado/)).toBeTruthy();
  expect(localStorage.getItem("vitalos:bem-estar-tv:florescer:preview:v1")).toBeNull();
});

test("a recomendação Q2 liga a fonte, a missão e a minuta fictícia", () => {
  render(<AcademyLearningCases showDriverCatalog />);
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
  expect(screen.queryByRole("heading", { name: "O que mudou entre os casos?" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Tentar outra decisão" }));
  choose(/Investigar a barreira/);
  justify();
  submit();
  expect(screen.getByText(/quem administra o canal precisa participar/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Abrir Arena de Evidências" }));
  const comparison = screen.getByText("Mesa de Evidências · Escuta e devolutiva").closest("details")!;
  comparison.open = true;
  expect(within(comparison).getAllByRole("article")).toHaveLength(2);
  expect(within(comparison).getAllByText("Limites para este caso")).toHaveLength(2);
  expect(within(comparison).getAllByRole("link", { name: /Consultar estudo original/ })).toHaveLength(2);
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
  expect(screen.queryByRole("button", { name: "Registrar conclusão e liberar diploma" })).toBeNull();
  expect(localStorage.getItem("vitalos:academia:demo:practiced:v1")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Ouvir a equipe e revisar a medida" }));
  fireEvent.click(screen.getByRole("button", { name: "Ouvir a equipe e revisar a medida" }));
  expect(JSON.parse(localStorage.getItem("vitalos:academia:demo:practiced:v1")!)).toEqual(["q2"]);
  fireEvent.click(screen.getByRole("button", { name: "Registrar conclusão e liberar diploma" }));
  expect(screen.getByRole("button", { name: "Baixar Diplominha Florescer" })).toBeTruthy();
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
  expect(document.activeElement).toBe(screen.getByText("Sua decisão considera a informação central do caso."));
  expect(screen.getByText(/Observe a cobertura e os repasses/)).toBeTruthy();
  expect(screen.getByRole("region", { name: "O que mudou entre os casos?" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Abrir Arena de Evidências" }));
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: /^Arena de Evidências$/ }));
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
  const matrix = screen.getByText("Explorar temas do COPSOQ e da NR-1");
  fireEvent.click(matrix);
  const select = screen.getByLabelText("Tema para investigar") as HTMLSelectElement;
  expect(select.options.length).toBe(11);
  expect(screen.getByText(/Itens 1A, 1B, 2A, 2B, 3A, 3B/)).toBeTruthy();
  expect(screen.getAllByRole("link", { name: "Consultar a fonte do estudo" })).toHaveLength(2);
  const photos = new Set<string>();
  for (const option of Array.from(select.options)) {
    fireEvent.change(select, { target: { value: option.value } });
    const photo = matrix.closest("details")?.querySelector("img");
    expect(photo?.getAttribute("src")).toContain(option.value + ".jpg");
    expect(photo?.alt).toBe("");
    photos.add(photo!.src);
  }
  expect(photos.size).toBe(11);
  fireEvent.change(select, { target: { value: "influence_development" } });
  expect(screen.getByText(/Itens 4A, 4B, 5A, 5B/)).toBeTruthy();
  expect(screen.getByText("Limite neste caso")).toBeTruthy();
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

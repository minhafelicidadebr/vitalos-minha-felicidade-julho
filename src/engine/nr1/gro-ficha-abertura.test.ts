import { describe, expect, test } from "bun:test";
import { AVISO_INSTRUMENTO_DEMONSTRATIVO, avaliarFicha, type FichaAberturaGro } from "./gro-ficha-abertura";

function ficha(over: Partial<FichaAberturaGro> = {}): FichaAberturaGro {
  return {
    organizacao: "Organização Fictícia",
    estabelecimento: "Unidade Centro",
    decisaoDirecao: { texto: "A direção decide avaliar os riscos psicossociais da unidade.", aprovadoPor: "Diretoria", data: "2026-12-01" },
    escopo: "Todas as áreas da Unidade Centro",
    estrategiaConducao: "questionario",
    justificativaPorPorte: { porte: "médio", numeroTrabalhadores: 120, texto: "Grupos grandes permitem questionário com k = 5." },
    responsaveis: [
      { nome: "Pessoa A", papel: "Psicóloga do trabalho", qualificacao: "CRP ativo; formação em GRO", funcao: "aplicacao" },
      { nome: "Pessoa B", papel: "Engenheiro de segurança", qualificacao: "CREA ativo", funcao: "elaboracao" },
      { nome: "Pessoa C", papel: "Diretora", qualificacao: "", funcao: "aprovacao" },
    ],
    instrumento: { nome: "NCOPSII", versao: "curta", status: "validado_com_respaldo", fonteValidacao: "Publicação de validação brasileira" },
    data: "2026-12-02",
    ...over,
  };
}
const codigos = (f: FichaAberturaGro) => avaliarFicha(f).pendencias.map((p) => p.codigo);

describe("G1 · ficha de abertura — avaliarFicha", () => {
  test("ficha completa com instrumento validado abre a onda em modo avaliação, sem pendência", () => {
    const r = avaliarFicha(ficha());
    expect(r).toEqual({ podeAbrirOnda: true, modo: "avaliacao", avisosObrigatorios: [], pendencias: [] });
  });

  test("sem responsável de aplicação bloqueia (1.2)", () => {
    const r = avaliarFicha(ficha({ responsaveis: ficha().responsaveis.filter((x) => x.funcao !== "aplicacao") }));
    expect(r.podeAbrirOnda).toBe(false);
    expect(r.modo).toBeNull();
    expect(r.pendencias).toContainEqual(expect.objectContaining({ folha: "1.2", codigo: "sem_aplicador_qualificado", severidade: "bloqueia" }));
  });

  test("aplicador sem qualificação também bloqueia; qualificação só com espaços não conta", () => {
    const resp = ficha().responsaveis.map((x) => (x.funcao === "aplicacao" ? { ...x, qualificacao: "   " } : x));
    expect(codigos(ficha({ responsaveis: resp }))).toContain("sem_aplicador_qualificado");
    expect(avaliarFicha(ficha({ responsaveis: resp })).podeAbrirOnda).toBe(false);
  });

  test("sem elaboração ou aprovação gera aviso, não bloqueio", () => {
    const r = avaliarFicha(ficha({ responsaveis: ficha().responsaveis.filter((x) => x.funcao === "aplicacao") }));
    expect(r.podeAbrirOnda).toBe(true);
    expect(r.pendencias.map((p) => [p.codigo, p.severidade])).toEqual([
      ["sem_responsavel_elaboracao", "aviso"],
      ["sem_responsavel_aprovacao", "aviso"],
    ]);
  });

  test("instrumento demonstrativo abre só como ensaio educativo, com o aviso obrigatório do Guia 17.1.1", () => {
    const r = avaliarFicha(ficha({ instrumento: { nome: "Bateria VitalOS", versao: "41 itens", status: "demonstrativo" } }));
    expect(r.podeAbrirOnda).toBe(true);
    expect(r.modo).toBe("ensaio_educativo");
    expect(r.avisosObrigatorios).toEqual([AVISO_INSTRUMENTO_DEMONSTRATIVO]);
    expect(AVISO_INSTRUMENTO_DEMONSTRATIVO).toContain("não é diagnóstico validado (Guia 17.1.1)");
    expect(r.pendencias).toContainEqual(expect.objectContaining({ folha: "1.4", codigo: "instrumento_demonstrativo", severidade: "aviso" }));
  });

  test("questionário com menos de 5 trabalhadores bloqueia e sugere oficina ou observação (G8)", () => {
    for (const n of [1, 4]) {
      const r = avaliarFicha(ficha({ justificativaPorPorte: { porte: "micro", numeroTrabalhadores: n, texto: "Equipe pequena." } }));
      expect(r.podeAbrirOnda).toBe(false);
      const pend = r.pendencias.find((p) => p.codigo === "questionario_grupo_pequeno")!;
      expect(pend.folha).toBe("1.3");
      expect(pend.mensagem).toMatch(/oficina ou observação do trabalho \(G8\)/);
    }
  });

  test("borda: exatamente 5 trabalhadores com questionário não gera a pendência", () => {
    const r = avaliarFicha(ficha({ justificativaPorPorte: { porte: "micro", numeroTrabalhadores: 5, texto: "k = 5." } }));
    expect(r.podeAbrirOnda).toBe(true);
    expect(codigos(ficha({ justificativaPorPorte: { porte: "micro", numeroTrabalhadores: 5, texto: "k = 5." } }))).not.toContain("questionario_grupo_pequeno");
  });

  test("oficina com 3 trabalhadores e sem instrumento abre; combinada com 3 avisa", () => {
    const oficina = avaliarFicha(
      ficha({
        estrategiaConducao: "oficina",
        justificativaPorPorte: { porte: "micro", numeroTrabalhadores: 3, texto: "Equipe de 3: roda de conversa." },
        instrumento: { nome: "", versao: "", status: "nenhum" },
      }),
    );
    expect(oficina).toMatchObject({ podeAbrirOnda: true, modo: "avaliacao", pendencias: [] });
    const comb = avaliarFicha(ficha({ estrategiaConducao: "combinada", justificativaPorPorte: { porte: "micro", numeroTrabalhadores: 3, texto: "x" } }));
    expect(comb.podeAbrirOnda).toBe(true);
    expect(comb.pendencias).toContainEqual(expect.objectContaining({ codigo: "combinada_grupo_pequeno", severidade: "aviso" }));
  });

  test("questionário sem instrumento declarado bloqueia (1.4)", () => {
    expect(codigos(ficha({ instrumento: { nome: "", versao: "", status: "nenhum" } }))).toContain("instrumento_ausente");
    expect(avaliarFicha(ficha({ instrumento: { nome: "", versao: "", status: "nenhum" } })).podeAbrirOnda).toBe(false);
  });

  test("instrumento validado sem fonte bloqueia; sem nome ou versão bloqueia", () => {
    expect(codigos(ficha({ instrumento: { nome: "NCOPSII", versao: "curta", status: "validado_com_respaldo" } }))).toContain("validacao_sem_fonte");
    expect(codigos(ficha({ instrumento: { nome: "NCOPSII", versao: "", status: "validado_com_respaldo", fonteValidacao: "x" } }))).toContain(
      "instrumento_sem_identificacao",
    );
  });

  test("número de trabalhadores inválido bloqueia (zero, negativo, fracionário, NaN)", () => {
    for (const n of [0, -3, 2.5, Number.NaN])
      expect(codigos(ficha({ justificativaPorPorte: { porte: "x", numeroTrabalhadores: n, texto: "x" } }))).toContain("numero_trabalhadores_invalido");
  });

  test("justificativa por porte vazia é aviso (1.3)", () => {
    const r = avaliarFicha(ficha({ justificativaPorPorte: { porte: "", numeroTrabalhadores: 50, texto: "" } }));
    expect(r.podeAbrirOnda).toBe(true);
    expect(r.pendencias).toEqual([expect.objectContaining({ folha: "1.3", codigo: "justificativa_porte_ausente", severidade: "aviso" })]);
  });

  test("decisão da direção, escopo e datas (1.1)", () => {
    expect(codigos(ficha({ decisaoDirecao: { texto: "", aprovadoPor: "", data: "2026-12-01" } }))).toEqual(["decisao_direcao_incompleta"]);
    expect(codigos(ficha({ decisaoDirecao: { texto: "x", aprovadoPor: "y", data: "2026-02-30" } }))).toEqual(["decisao_direcao_data_invalida"]);
    expect(codigos(ficha({ escopo: " " }))).toEqual(["escopo_ausente"]);
    expect(codigos(ficha({ data: "02/12/2026" }))).toEqual(["data_ficha_invalida"]);
    expect(codigos(ficha({ organizacao: "" }))).toEqual(["organizacao_ausente"]);
  });

  test("toda pendência aponta uma folha 1.1–1.4 e tem mensagem em português", () => {
    const pior = ficha({
      organizacao: "",
      escopo: "",
      responsaveis: [],
      justificativaPorPorte: { porte: "", numeroTrabalhadores: 2, texto: "" },
      instrumento: { nome: "", versao: "", status: "nenhum" },
    });
    const r = avaliarFicha(pior);
    expect(r.podeAbrirOnda).toBe(false);
    for (const p of r.pendencias) {
      expect(["1.1", "1.2", "1.3", "1.4"]).toContain(p.folha);
      expect(p.mensagem.length).toBeGreaterThan(20);
      expect(p.mensagem).not.toMatch(/conforme NR/i);
    }
  });

  test("é pura: não altera a ficha recebida", () => {
    const f = ficha();
    const antes = JSON.stringify(f);
    avaliarFicha(f);
    expect(JSON.stringify(f)).toBe(antes);
  });
});

// G5 · Transparência — versão do inventário e do plano para trabalhadores, sindicato e Inspeção.
// Motor PURO, sem persistência e sem rota.
//
// Parte do inventário no formato Fig. 39 (G2) e dos planos PGR por grupo e produz um texto em
// linguagem simples: o que foi identificado, o que está em avaliação, o que vai ser feito, quem
// responde e como responder. Decisões D2 e D3 (DECISAO_ARVORE_GRO_Q1_ONDA1_2026-12-16.md): a
// organização aprova e assina, o RT assina a elaboração; os três públicos leem a mesma versão
// segura, sem dado de resposta.
//
// Privacidade, por construção:
//   • grupo cujo recorte ficou abaixo de k não aparece (nem nome, nem tema, nem medida);
//   • nenhum número sai: nem nº de expostos, nem pontuação da matriz, nem carga;
//   • todo texto livre passa pelo detector de dado pessoal (`hasPersonalData`) e é retido se acusar.
// Documento sem assinatura da organização sai marcado "RASCUNHO – não assinado".

import { hasPersonalData } from "./hazard-register-engine";
import type { InventarioFig39 } from "./inventory-fig39-engine";
import { HORIZON_LABEL, RISK_LABEL, type PgrPlan, type RiskLevel } from "./pgr-engine";

export type PublicoTransparencia = "trabalhadores" | "sindicato" | "inspecao";
export type PapelAssinatura = "organizacao" | "rt";

export interface AssinaturaVersao {
  papel: PapelAssinatura;
  nome: string;
  data: string;
}

export interface TransparenciaInput {
  inventario: InventarioFig39;
  planos?: Array<{ groupId: string; plan: PgrPlan }>;
  versao: string;
  dataEmissao: string;
  assinaturas: AssinaturaVersao[];
  publico: PublicoTransparencia;
  /** Como o trabalhador responde, pergunta ou pede revisão (ex.: CIPA, canal anônimo). */
  canalResposta: string;
}

export interface SecaoGrupoTransparencia {
  grupo: string;
  identificados: string[];
  emAvaliacao: string[];
  medidas: Array<{ acao: string; responsavel: string; prazo: string }>;
}

export type CodigoPendenciaTransparencia = "sem_assinatura_organizacao" | "sem_assinatura_rt" | "sem_canal_resposta";

export interface VersaoTransparencia {
  metadados: {
    versao: string;
    dataEmissao: string;
    publico: PublicoTransparencia;
    criteriaId: string;
    assinaturas: AssinaturaVersao[];
    situacao: "assinado" | "rascunho";
    /** Marca obrigatória quando falta a assinatura da organização. */
    marca: string | null;
  };
  titulo: string;
  estabelecimento: string;
  secoes: SecaoGrupoTransparencia[];
  avisoProtecao: string;
  canalResposta: string;
  pendencias: Array<{ codigo: CodigoPendenciaTransparencia; mensagem: string }>;
  /** Quantos trechos foram retidos por possível dado pessoal. */
  trechosRetidos: number;
}

export const MARCA_RASCUNHO = "RASCUNHO – não assinado";
export const TEXTO_RETIDO = "[trecho retido: pode conter dado pessoal]";
export const AVISO_PROTECAO =
  "Grupos com menos de 5 pessoas não aparecem neste documento, para proteger o anonimato. Nenhuma resposta individual é mostrada.";

const ORDEM: Record<RiskLevel, number> = { baixo: 0, moderado: 1, alto: 2, critico: 3 };
const nivelTexto = (n: RiskLevel) => ` Nível de atenção: ${RISK_LABEL[n].toLowerCase()}.`;
const dataIso = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
const assinaturaValida = (a: AssinaturaVersao) => a.nome.trim().length > 0 && dataIso(a.data);

export function buildVersaoTransparencia(input: TransparenciaInput): VersaoTransparencia {
  let retidos = 0;
  const seguro = (s: string) => {
    if (hasPersonalData(s)) {
      retidos++;
      return TEXTO_RETIDO;
    }
    return s;
  };

  const inv = input.inventario;
  const planoDe = new Map((input.planos ?? []).map((p) => [p.groupId, p.plan]));
  const ordemGrupos = [...new Set(inv.linhas.map((l) => l.groupId))];

  const secoes: SecaoGrupoTransparencia[] = [];
  for (const groupId of ordemGrupos) {
    const linhas = inv.linhas.filter((l) => l.groupId === groupId);
    // Recorte abaixo de k: o grupo inteiro fica fora do documento.
    if (linhas.some((l) => l.celulas.severidade.estado === "protegido")) continue;
    const plan = planoDe.get(groupId);
    // Um mesmo perigo validado pode cobrir várias dimensões: aparece uma vez, com o maior nível.
    const identificados = new Map<string, RiskLevel | null>();
    const emAvaliacao: string[] = [];
    const medidas = new Map<string, { acao: string; responsavel: string; prazo: string }>();

    for (const l of linhas) {
      const risco = l.origemClassificacao && plan ? plan.risks.find((r) => r.driverId === l.origemClassificacao!.driverId) : undefined;
      const relevante = risco !== undefined && risco.riskLevel !== "baixo";
      if (l.celulas.perigo.estado === "preenchido") {
        const perigo = seguro(l.celulas.perigo.valor);
        const atual = identificados.get(perigo) ?? null;
        const novo = risco?.riskLevel ?? null;
        identificados.set(perigo, atual === null || (novo !== null && ORDEM[novo] > ORDEM[atual]) ? novo : atual);
      } else if (relevante) emAvaliacao.push(`${seguro(l.dimensao)}: em avaliação pelo SST.${nivelTexto(risco.riskLevel)}`);
      if (relevante || l.celulas.perigo.estado === "preenchido")
        for (const m of risco?.measures ?? [])
          if (!medidas.has(m.action))
            medidas.set(m.action, { acao: seguro(m.action), responsavel: seguro(m.responsible), prazo: HORIZON_LABEL[m.horizon] });
    }
    if (identificados.size + emAvaliacao.length + medidas.size === 0) continue;
    secoes.push({
      grupo: seguro(linhas[0]!.grupo),
      identificados: [...identificados].map(([perigo, nivel]) => `${perigo}${nivel ? nivelTexto(nivel) : ""}`),
      emAvaliacao,
      medidas: [...medidas.values()],
    });
  }

  const pendencias: VersaoTransparencia["pendencias"] = [];
  const org = input.assinaturas.some((a) => a.papel === "organizacao" && assinaturaValida(a));
  const rt = input.assinaturas.some((a) => a.papel === "rt" && assinaturaValida(a));
  if (!org)
    pendencias.push({ codigo: "sem_assinatura_organizacao", mensagem: "Falta a assinatura datada da organização; o documento circula como rascunho." });
  if (!rt) pendencias.push({ codigo: "sem_assinatura_rt", mensagem: "Falta a assinatura datada do responsável técnico pela elaboração." });
  const canal = input.canalResposta.trim();
  if (!canal) pendencias.push({ codigo: "sem_canal_resposta", mensagem: "Descreva como os trabalhadores podem responder ou pedir revisão." });

  return {
    metadados: {
      versao: input.versao,
      dataEmissao: input.dataEmissao,
      publico: input.publico,
      criteriaId: inv.criteriaId,
      assinaturas: input.assinaturas.filter(assinaturaValida).map((a) => ({ ...a, nome: seguro(a.nome) })),
      situacao: org ? "assinado" : "rascunho",
      marca: org ? null : MARCA_RASCUNHO,
    },
    titulo: "Riscos psicossociais: o que avaliamos e o que vamos fazer",
    estabelecimento: seguro(inv.identificacao.estabelecimento),
    secoes,
    avisoProtecao: AVISO_PROTECAO,
    canalResposta: canal ? seguro(canal) : "Canal de resposta ainda não definido.",
    pendencias,
    trechosRetidos: retidos,
  };
}

const PUBLICO_LABEL: Record<PublicoTransparencia, string> = {
  trabalhadores: "Trabalhadores",
  sindicato: "Sindicato",
  inspecao: "Inspeção do Trabalho",
};

/** Texto simples (markdown leve) pronto para leitura. */
export function versaoTransparenciaParaTexto(v: VersaoTransparencia): string {
  const out: string[] = [];
  if (v.metadados.marca) out.push(`**${v.metadados.marca}**`, "");
  out.push(`# ${v.titulo}`, "");
  out.push(`${v.estabelecimento} · versão ${v.metadados.versao} · emitida em ${v.metadados.dataEmissao} · para ${PUBLICO_LABEL[v.metadados.publico]}`, "");
  if (v.secoes.length === 0) out.push("Nenhum ponto de atenção para mostrar nesta versão.", "");
  for (const s of v.secoes) {
    out.push(`## ${s.grupo}`, "");
    if (s.identificados.length) out.push("O que foi identificado:", ...s.identificados.map((t) => `- ${t}`), "");
    if (s.emAvaliacao.length) out.push("O que ainda está em avaliação:", ...s.emAvaliacao.map((t) => `- ${t}`), "");
    if (s.medidas.length) out.push("O que vai ser feito:", ...s.medidas.map((m) => `- ${m.acao} (responsável: ${m.responsavel}; prazo: ${m.prazo.toLowerCase()})`), "");
  }
  out.push(v.avisoProtecao, "");
  out.push(`Como responder ou pedir revisão: ${v.canalResposta}`, "");
  out.push(
    v.metadados.assinaturas.length
      ? `Assinaturas: ${v.metadados.assinaturas.map((a) => `${a.papel === "organizacao" ? "organização" : "responsável técnico"} ${a.nome} em ${a.data}`).join("; ")}.`
      : "Assinaturas: nenhuma.",
  );
  out.push("");
  return out.join("\n");
}

// Narrações gravadas dos drivers (voz humana já existente, Instituto Felicidade para Todos), ligadas
// aos 12 drivers VitalOS. Decisão da fundadora em 17/12/2026: reaproveitar os áudios do app Felicidade
// para Todos 2027 em vez de gravar de novo. Nenhum áudio é gerado ou editado aqui.
//
// A fala foi escrita para o app de origem: o que ela cita e a página da VitalOS não tem fica listado
// em DIFERENCAS_FALA_PAGINA e é mostrado junto da transcrição (nada é escondido nem regravado).
import { NARRACOES_PLAYBOOK } from "./driver-narracao.data";

export interface NarracaoGravada {
  /** Slug do driver no Playbook de origem (rota /playbook-nr1/drivers/<slug>). */
  slug: string;
  ordem: number;
  titulo: string;
  /** Caminho público do MP3. */
  arquivo: string;
  bytes: number;
  sha256: string;
  /** Segundos. */
  duracao: number;
  /** Silêncios detectados [início, fim] em segundos. */
  pausas: ReadonlyArray<readonly [number, number]>;
  /** Texto falado, nas 4 cenas oficiais (boas-vindas · evidência · estações · fechamento). */
  cenas: readonly string[];
}

export const NARRACAO_ORIGEM = "Instituto Felicidade para Todos · voz Kore (Gemini TTS)";

/**
 * Driver VitalOS → narração principal e as que aparecem em "Ouvir também". `clareza` não tem áudio:
 * a apresentação segue em texto, com "Narração em preparação". `carga ← workload_pressures` é a
 * recomendação provisória; a fundadora pode trocar.
 */
export const NARRACAO_DO_DRIVER: Readonly<Record<string, { principal: string; tambem: readonly string[] } | null>> = {
  lideranca: { principal: "management", tambem: [] },
  confianca: { principal: "trust", tambem: ["employee_voice"] },
  apoio: { principal: "support", tambem: [] },
  inclusao: { principal: "inclusion_belonging", tambem: [] },
  justica: { principal: "compensation", tambem: ["appreciation"] },
  autonomia: { principal: "autonomy", tambem: ["flexibility"] },
  proposito: { principal: "purpose", tambem: [] },
  aprendizagem: { principal: "learning", tambem: [] },
  realizacao: { principal: "achievement", tambem: [] },
  futuro: { principal: "job_security", tambem: [] },
  carga: { principal: "workload_pressures", tambem: ["stress", "energy"] },
  clareza: null,
};

const POR_SLUG = new Map(NARRACOES_PLAYBOOK.map((n) => [n.slug, n]));

export function narracaoPorSlug(slug: string): NarracaoGravada | undefined {
  return POR_SLUG.get(slug);
}

export function narracoesDoDriver(driverId: string): { principal: NarracaoGravada; tambem: NarracaoGravada[] } | null {
  const m = NARRACAO_DO_DRIVER[driverId];
  const principal = m ? POR_SLUG.get(m.principal) : undefined;
  if (!m || !principal) return null;
  return { principal, tambem: m.tambem.flatMap((s) => POR_SLUG.get(s) ?? []) };
}

/**
 * O que a fala gravada cita e a página da VitalOS não tem (ou chama de outro jeito). Mostrado junto
 * da transcrição para quem ouve não procurar algo que não existe aqui.
 */
export const DIFERENCAS_FALA_PAGINA: ReadonlyArray<{ fala: RegExp; nota: string }> = [
  { fala: /quiz (com|e) flashcards/i, nota: "A fala junta quiz e flashcards numa estação só; aqui as quatro estações são Práticas, Assistente, Quiz adaptativo e Flashcards." },
  { fala: /\bPDF\b/, nota: "A fala cita roteiro ou plano em PDF; nesta página não há exportação em PDF. A ação vai para o plano do GRO." },
  { fala: /simula[çc]/i, nota: "A fala cita simulações; nesta página não há simulador. As cenas e o quiz cumprem esse papel." },
  { fala: /gerador de roteiro|cria um roteiro|gera(r)? (um )?roteiro/i, nota: "A fala cita um gerador de roteiro; aqui não há esse gerador." },
  { fala: /protocolo SAGE|Quociente de Dec[êe]ncia/i, nota: "A fala cita o protocolo SAGE e o Quociente de Decência; esta página não traz esses exemplos." },
  { fala: /Work Wellbeing Playbook|Playbook 2\.0/i, nota: "A fala cita o Work Wellbeing Playbook 2.0; a VitalOS usa os temas dele como referência, e os estudos citados na fala não foram conferidos no registro de evidências da VitalOS." },
];

export function diferencasDaFala(n: NarracaoGravada): string[] {
  const texto = n.cenas.join(" ");
  return DIFERENCAS_FALA_PAGINA.filter((d) => d.fala.test(texto)).map((d) => d.nota);
}

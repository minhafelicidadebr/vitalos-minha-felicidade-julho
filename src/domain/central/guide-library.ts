// Central de Implementação · biblioteca de guias por perfil (loader tipado do manifesto).
// O manifesto descreve os guias; não contém texto normativo nem dado de pessoa.
import manifest from "./guide-library.json";
import type { GuideLens, GuidePerspective } from "@/domain/guide/guide-types";

export type GuideLibraryState = "disponivel" | "em_producao";

export interface GuideLibraryEntry {
  id: string;
  titulo: string;
  perfis: GuidePerspective[];
  etapas: GuideLens[];
  versao?: string;
  /** Data da versão, AAAA-MM-DD. */
  data?: string;
  paginas?: number;
  /** Caminho público do PDF (`/guias/<id>.pdf`, servido de public/guias/). */
  arquivo?: string;
  /** O PDF ainda não foi copiado para public/guias/: nenhum botão de download aparece. */
  pendente_arquivo?: boolean;
  /** SHA-256 do arquivo; obrigatório quando há `arquivo` sem pendência. */
  sha256?: string;
  /** Rota do guia web, quando o guia é uma página do app. */
  rota?: string;
  estado: GuideLibraryState;
}

export interface GuideLibraryManifest {
  version: string;
  note: string;
  entries: GuideLibraryEntry[];
}

export const GUIDE_LIBRARY = manifest as GuideLibraryManifest;

export function libraryEntries(): readonly GuideLibraryEntry[] {
  return GUIDE_LIBRARY.entries;
}

/** Filtro da biblioteca: etapa e perfil vazios não restringem. */
export function filterLibrary(
  filter: { etapa?: GuideLens | null; perfil?: GuidePerspective | null },
  entries: readonly GuideLibraryEntry[] = GUIDE_LIBRARY.entries,
): GuideLibraryEntry[] {
  return entries.filter(
    (e) => (!filter.etapa || e.etapas.includes(filter.etapa)) && (!filter.perfil || e.perfis.includes(filter.perfil)),
  );
}

/** Link de download do PDF, só para guia disponível com arquivo presente (sem pendência). */
export function guideDownloadHref(entry: GuideLibraryEntry): string | null {
  if (entry.estado !== "disponivel" || !entry.arquivo || entry.pendente_arquivo) return null;
  return entry.arquivo;
}

/** "10/12/2026" a partir de "2026-12-10"; sem data, null. */
export function formatLibraryDate(iso: string | undefined): string | null {
  if (!iso) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : null;
}

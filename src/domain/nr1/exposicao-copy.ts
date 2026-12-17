// Textos do selo de origem da exposição do Q1 (W3). Todo texto de origem sai daqui.
export const EXPOSICAO_COPY = {
  eyebrow: "Origem da exposição",
  demo: "Demonstração · persona do setor, dados fictícios",
  real: (ciclo: string, fechadoEm: string) => `Q1 publicado · coorte ${ciclo}, fechada em ${fechadoEm} · só recortes com 5 pessoas ou mais`,
  protegidas: (n: number) => (n === 1 ? "1 dimensão protegida (menos de 5 pessoas) ficou de fora" : `${n} dimensões protegidas (menos de 5 pessoas) ficaram de fora`),
  semMedicao: "Ainda não há Q1 publicado nesta organização: a ordem segue o registro da matriz, sem exposição medida.",
  protegida: "O Q1 mais recente não tem dimensão com 5 pessoas ou mais: nada da exposição pode ser mostrado.",
  matriz: (v: string) => `Matriz de intersecção v${v} · orientação de ação a partir de agregados, não diagnóstico de pessoas`,
  loading: "Lendo a exposição publicada…",
  focoFonte: (demo: boolean) => (demo ? "Pela exposição COPSOQ agregada da demonstração" : "Pela exposição COPSOQ agregada do Q1 publicado"),
} as const;

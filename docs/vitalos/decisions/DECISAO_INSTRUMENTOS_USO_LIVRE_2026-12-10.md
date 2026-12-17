# Decisão · Instrumentos de mensuração de uso livre · licença deixa de bloquear o desenvolvimento · 10/12/2026

> Status: **DECIDIDO** pela fundadora em 10/12/2026 (chat do projeto).
> Supera: `docs/DECISAO_T5_TRILHO_LICENCIAMENTO_COPSOQ_2026-07-20.md` (Opção B) e
> `docs/DILIGENCIA_LICENCIAMENTO_PROTOCOLO_PSICOSSOCIAL_2026-07-22.md` como condição de avanço.
> Escopo: todos os instrumentos de mensuração do VitalOS (COPSOQ, PERMA+V, VIA-T, FIB-T e futuros).

## 1. Pedido da fundadora

Retirar a necessidade de licença de todos os instrumentos de mensuração como ponto de bloqueio, porque
o questionário e a aplicação da pesquisa não são cobrados na proposta de serviço. Os questionários são
tratados como de uso livre para serem aplicados. Destravar os pontos de licença para seguir o
desenvolvimento.

## 2. Decisão

1. A licença de instrumento de mensuração **deixa de ser condição** para desenvolver, preparar ou aplicar
   qualquer instrumento no VitalOS.
2. Nenhum gate, flag, rótulo, teste ou documento de prontidão deve tratar "licença do instrumento" como
   pendência. Onde isso existia, aponta-se para esta decisão.
3. A **atribuição** dos instrumentos permanece: crédito aos autores, fonte e citação seguem exibidos como
   hoje. A decisão retira um bloqueio, não a atribuição.

## 3. Modelo comercial

| Item | Na proposta de serviço |
|---|---|
| Questionário (instrumento) | **Não cobrado** |
| Aplicação da pesquisa | **Não cobrada** |
| Análise dos dados | Cobrada |
| Plano de ação | Cobrado |
| Licença de uso da ferramenta VitalOS como centro de inteligência | Cobrada |

A "licença" que aparece na proposta é a licença de uso **da plataforma VitalOS**, não do instrumento.

## 4. O que esta decisão NÃO muda

A licença era um dos bloqueios da aplicação do COPSOQ, não o único. Continuam valendo, sem alteração:

- **Status metodológico da bateria servida.** A bateria de 41 itens é redação autoral estruturada nas
  dimensões do COPSOQ II (`validation_status: "demonstrativo"`), não o texto da COPSOQ II-Br curta
  (40 itens). A correspondência de itens, escala, reversões e cálculo continua pendente (D5 em
  `methodology-governance.json`; `Q1_COPSOQ_FORMA_ADOTADA_2026-11-20.md`). "Demonstrativo" aqui quer dizer
  "redação não validada", não "sem licença".
- **Proibição de alegar validade.** "COPSOQ II validado", "conformidade NR-1 garantida" e os demais
  `forbidden_claims` seguem proibidos.
- **Gates operacionais da coleta real** (produção, backup, restauração, RLS com JWT real, LGPD, release),
  a sentinela sintética (itens 20–23, desligada para coleta real) e a calibração da triagem (P-E1-1).
- **Cortes** 40/60/75 e 4/8/12, permissões, RLS e migrations.
- **Domínio B educativo:** interpretação para GRO/PGR por profissional legalmente habilitado.

## 5. Nota de risco

"Gratuito para o cliente" não equivale a "livre de direitos autorais". Instrumentos como o COPSOQ II-Br têm
condições de uso próprias (ex.: atribuição, não alteração dos itens, uso não comercial do instrumento em
si). A fundadora assume esta decisão e pode confirmá-la com assessoria jurídica a qualquer momento; a
confirmação não bloqueia o desenvolvimento.

## 6. O que fica superado

| Documento | Efeito |
|---|---|
| `docs/DECISAO_T5_TRILHO_LICENCIAMENTO_COPSOQ_2026-07-20.md` | Superado como condição de avanço. Conteúdo histórico preservado, com nota no topo |
| `docs/DILIGENCIA_LICENCIAMENTO_PROTOCOLO_PSICOSSOCIAL_2026-07-22.md` | Diligência deixa de bloquear. Pode servir de apoio a uma consulta jurídica opcional. Nota no topo |
| `TASK.md` (Onda T5) | Nota apontando para esta decisão |
| `docs/vitalos/piloto/PRONTIDAO_VITALOS_EMPRESARIAL.md`, `MATRIZ_PRONTIDAO_HOMOLOGACAO_2026-12-01.md`, `MANUAL_OPERACIONAL_IFT_2026-12-01.md`, `CANDIDATO_INTEGRADO_2026-12-02.md` | Licença sai da lista de pendências; ficam as pendências metodológica e operacional |
| `Q1_COPSOQ_FORMA_ADOTADA_2026-11-20.md`, `DECISOES_Q3_FUNDADOR_2026-11-19.md` (bloqueio 1 do PERMA), `DOSSIE_DECISOES_Q3_LINHAGEM_PILOTO_2026-11-19.md` (Q3-02), `MACRO_ONDA_Q1_Q3_ESG_2026-11-20.md`, `ivo-roadmap.md` (PI-11), `specs/ivo-integrated-slice.md` | Nota curta apontando para esta decisão; demais bloqueios desses documentos seguem |

Documentos de análise, apresentação e superprompts que citam licença (ex.: `ivo-methodology-dossier.md`,
`ivo-decision-package.md`, `SUPERPROMPT_*`, fichas da proposta ISG) são registros históricos e não foram
reescritos; onde conflitarem, vale esta decisão.

## 7. Pendente de decisão própria (não feito nesta mudança)

- O manifesto congelado do COPSOQ (`copsoq-instrument-manifest.json`) ainda tem o campo `licence`
  (`sem_licenca_de_versao_validada`) e `isValidatedLanguageAllowed()` exige licença registrada para
  permitir linguagem de "validado". Isso não bloqueia aplicação; só impede alegar validade. Mudar exige
  descongelamento formal do manifesto e toca um arquivo da regressão Q1–Q2 de referência, por isso ficou
  como proposta.

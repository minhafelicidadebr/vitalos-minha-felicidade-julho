# Super prompt · Vídeo 2 · "O diferencial de medir da VitalOS™" · 30 s · 9:16 · Gemini / Veo

**Complementa** `SUPERPROMPT_VIDEO_INSTITUCIONAL_VITALOS_30S.md` (vídeo 1, institucional). Mesma marca, mesmo fluxo em etapas com aprovação, mesmas proibições. Este vídeo trata **só do diferencial das ferramentas de mensuração**.
**Estado:** orientação de produção. Nada foi gerado nem publicado. Imagens geradas são **ilustração**.

---

## Parte A · Análise das ferramentas de mensuração (o que é fato hoje)

Fontes: `docs/vitalos/piloto/MO3_LENTES_2026-11-21.md`, `CHECKLIST_LIBERACAO_PILOTO_Q2_2026-11-23.md`, `docs/vitalos/ivo-methodology-dossier.md`, `src/domain/commercial-claims/commercial-claims-registry.json` (v1.3.0, congelado), `CLAUDE.md`.

| Ferramenta (lente) | O que é, em linguagem de empresário | Estado real | Como pode aparecer no vídeo |
|---|---|---|---|
| **IVO · 4 lentes** (Eu, Nós, Liderança, Organização) | Leitura da vitalidade organizacional em quatro olhares, em vez de uma nota única. | **Experimental.** Mapeamentos, pesos e faixas estão em proposta; o dossiê (05/10/2026) diz que nada está aprovado. Disclaimer "experimental" é obrigatório. | Mostrar os **quatro olhares** como forma/cor, **sem pontuação, sem número, sem "índice validado"**. Legenda: "Leitura experimental". |
| **Q1 · mapeamento psicossocial estruturado** (referência a dimensões do COPSOQ II) | Olhar para condições de trabalho (carga, apoio, clareza). | **Só preparação.** Coleta bloqueada. Claim aprovado: "bateria autoral… com referência a dimensões… do COPSOQ II"; **não** é versão licenciada nem validada do COPSOQ II. | **Não mostrar como disponível.** No máximo falar de "condições de trabalho" como um dos olhares do método. Não citar COPSOQ, NR-1, PGR. |
| **Q2 · FIB-T e ciclo de ação** | Escuta → prioridade → ação com responsável → devolutiva → registro. | **Jornada provada em ambiente descartável**; liberável após decisões pendentes. Ação registrada com **"efeito: não avaliado"**. | **É o coração do diferencial:** a medida vira ação e a plataforma é honesta sobre o que ainda não sabe. |
| **Q3 · PERMA+V** | Prática educativa sobre vitalidade. | **Só prática educativa**, sem mensuração. | Não citar como medida. |
| **Q4 · VIA-T (forças)** | Reflexão individual sobre forças no trabalho. | **Exploratório.** Claim aprovado: "leitura exploratória… Não é diagnóstico, ranking nem previsão de engajamento ou desempenho." Leitura coletiva sem contrato. | Pode aparecer como "olhar sobre forças", sempre exploratório e individual. |
| **Q5 · Relatório Global ESG** | Síntese do ciclo. | **Demonstrativo.** | Não mostrar como relatório real. |
| **Privacidade** | Resultados em conjunto; grupos com menos de 5 respostas não aparecem. | **Aprovado** (`CLAIM-COM-PRIVACY-AGGREGATION-001`): "apresentados de forma agregada para grupos com pelo menos cinco respostas". | Pode afirmar, com a redação aprovada. |

### O que é diferencial **defensável** (e o que não é)

Comparações com "outros formatos de aferição" são feitas por **desenho do método**, nunca por superioridade. Proibido: "mais científico", "o melhor", "único no mundo", "mais preciso", nomes de concorrentes, tabela comparativa com marcas, qualquer afirmação de validade psicométrica.

| # | Diferencial (desenho do método) | Sustentação no repositório | Redação segura |
|---|---|---|---|
| D1 | **Quatro olhares, não uma nota única** | IVO 4 lentes (`ivo-framework.json`; dossiê) | "Em vez de uma nota, quatro olhares." |
| D2 | **Risco e florescimento ficam separados** | Regra inviolável 6 (Domínio A × B) | "Condições de trabalho e vitalidade são lidas em separado." (sem citar NR-1) |
| D3 | **A medida volta como ação, com responsável e devolutiva** | Q2, ROTEIRO 5 min | "Da leitura à ação, e de volta à equipe." |
| D4 | **Honestidade de evidência: ação registrada ≠ efeito comprovado** | "Efeito: não avaliado"; proposta | "Registramos o que foi feito. E dizemos o que ainda não dá para afirmar." |
| D5 | **Respeito às pessoas: só em conjunto, sem ranking** | Claim de privacidade; regras 3–5 | "Resultados em conjunto. Nunca um ranking de pessoas." |
| D6 | **Cada ferramenta declara seu estado** (experimental, exploratório, em preparação) | MO3, claims | "Cada leitura diz o que é e o que não é." |

**Tese do vídeo (recomendada pela árvore abaixo):**
> **"Medir é só o começo. A VitalOS liga a medida à ação, e diz com franqueza o que ela ainda não sabe."**

---

## Parte B · Árvore de pensamentos (Tree of Thoughts) para escolher o caminho

Método: gerar ramos alternativos em 3 níveis, pontuar cada um contra critérios fixos (0–3), podar os piores e seguir o melhor, registrando o motivo. Critérios: **F** fidelidade aos fatos e às proibições (peso 3) · **G** força do gancho (2) · **C** clareza em 30 s (2) · **V** viabilidade no Veo, sem texto/dados legíveis gerados (1) · **A** aderência à conversão, CTA de baixo esforço (2). Máximo = 30.

### Nível 1 · Ângulo do diferencial

| Ramo | Ideia | F | G | C | V | A | Total /30 | Decisão |
|---|---|---|---|---|---|---|---|---|
| 1A | "Quatro olhares em vez de uma nota" (D1) | 2 | 3 | 3 | 3 | 2 | 22 | Mantido como **ato 1**; sozinho é só estético |
| 1B | "Ciência acima de todos" (superioridade científica) | 0 | 2 | 2 | 2 | 1 | 9 | **Podado:** violaria F |
| 1C | "Da medida à ação, com franqueza" (D3+D4) | 3 | 2 | 3 | 3 | 3 | **26** | **Escolhido** como espinha |
| 1D | "Cuidado com as pessoas" (D5) | 3 | 1 | 2 | 3 | 2 | 20 | Mantido como **fecho de confiança** (1 frase) |

Escolha: **1C como espinha, com 1A como abertura visual e 1D como selo de confiança.** D2 e D6 entram como microtexto.

### Nível 2 · Estrutura narrativa

| Ramo | Estrutura | F | G | C | V | A | Total | Decisão |
|---|---|---|---|---|---|---|---|---|
| 2A | Problema (nota única esconde) → Virada (4 olhares) → Ação → Convite | 3 | 3 | 3 | 3 | 3 | **28** | **Escolhida** |
| 2B | Demonstração de produto (telas de dashboards) | 1 | 2 | 2 | 0 | 2 | 12 | **Podada:** exige números/telas que não podem ser mostrados como reais |
| 2C | Pergunta provocativa + 3 mitos de medição | 2 | 3 | 1 | 2 | 2 | 16 | **Podada:** denso, risco de tom de ataque a terceiros |

### Nível 3 · Gancho e CTA

| Ramo | Gancho (0–3 s) | CTA | Total | Decisão |
|---|---|---|---|---|
| 3A | "E se uma nota só não dissesse nada?" (retórica) | "Veja como ligamos a medida à ação: converse com o Instituto." | 24 | Gancho fraco: soa como ataque |
| 3B | "Sua equipe respondeu. E agora?" | "Vamos conversar? Agende com o Instituto." | **27** | **Escolhido:** reconhecimento, sem ataque; reaproveita a pergunta do roteiro de 5 min |
| 3C | Dado impactante | — | 0 | **Podado:** número inventado é proibido |

**Caminho vencedor:** 3B → 2A → 1C (+1A, +1D). Autocrítica registrada: o risco residual é a abertura visual dos "quatro olhares" parecer pontuação; mitigação, nenhum número em tela e legenda "Leitura experimental".

---

## Parte C · Boas práticas globais aplicadas (como princípios de edição)

- **Hook · Hold · Payoff:** gancho em ≤ 3 s; reter com uma imagem que se transforma (uma forma vira quatro); pagar com a promessa cumprida (a medida vira ação) e um único pedido.
- **Uma ideia por clipe; uma frase por plano; legenda ≤ 7 palavras.** O vídeo precisa funcionar **sem som**.
- **Mostrar, não explicar:** metáfora visual simples (luz branca → prisma → quatro luzes → fios que levam a ações), sem gráficos legíveis.
- **Cortes em ritmo** (2–3,5 s), match cuts para continuidade e **áudio contínuo** nos 3 clipes.
- **Formato:** 9:16, 1080×1920; zonas seguras ≈ 14% topo, ≈ 20% base, ≈ 6% laterais; texto ≥ 56 px, contraste ≥ 4,5:1; o Veo **não** desenha texto nem logo.
- **Acessibilidade:** legendas embutidas, sem flashes, movimentos suaves.
- **Neuromarketing só como orientação editorial** (gancho, concretude, fechamento claro). Proibido dizer o que "o cérebro" faz, citar estudos ou números.
- **Ética:** sem urgência, sem medo, sem promessa de resultado, sem prova social, sem comparação nominal com terceiros.

---

## Parte D · Roteiro e storyboard (3 clipes de ~10 s)

Metáfora visual constante (Veo): **um feixe de luz branca-quente atravessa um prisma de vidro sobre uma mesa de madeira clara e se abre em quatro luzes suaves** (verde profundo, verde suave, dourado, marfim). Depois, **fios finos de luz dourada** ligam as quatro luzes a **cartões em branco** (as ações). Pessoas só de costas, em silhueta ou mãos. Sem texto, sem números, sem gráficos, sem logo gerados.

**Clipe 1 · A nota única (0–10 s)**

| Tempo | Câmera | Ação | Texto em tela (pós) | Locução | Som | Transição |
|---|---|---|---|---|---|---|
| 0–3 s | Plano médio, dolly-in lento | Mãos (sem rosto) sobre uma mesa; uma folha em branco sob luz fria e plana | "Sua equipe respondeu. E agora?" | "Sua equipe respondeu. E agora?" | Trilha entra | Corte |
| 3–7 s | Close, rack focus | Um feixe de luz branca atravessa o prisma; uma única luz sai, sem forma | "Uma nota só…" | "Uma nota só mostra pouco." | Trilha | Fusão |
| 7–10 s | Plano fechado estático | O prisma, pronto; luz branca prestes a se abrir | "…esconde muito." | "E esconde muito." | Respiro | Congelar último frame |

**Clipe 2 · Quatro olhares (10–20 s)**

| Tempo | Câmera | Ação | Texto em tela | Locução | Som | Transição |
|---|---|---|---|---|---|---|
| 10–14 s | Mesmo enquadramento, empurra devagar | A luz abre-se em **quatro luzes** pela mesa | "Eu · Nós · Liderança · Organização" | "A VitalOS lê em quatro olhares:" | Toque suave | Match cut |
| 14–17 s | Plano de detalhe, órbita lenta | Cada luz tem forma e cor própria, sem hierarquia | "Cada leitura diz o que é" | "Cada uma diz o que é, e o que ainda não é." | Trilha | Deslize |
| 17–20 s | Plano médio, câmera estável | Mãos (sem rosto) leem cartões: etiqueta genérica, sem números | "Leitura experimental" | "Em conjunto, nunca ranking de pessoas." | Trilha | Congelar último frame |

**Clipe 3 · Da medida à ação (20–30 s)**

| Tempo | Câmera | Ação | Texto em tela | Locução | Som | Transição |
|---|---|---|---|---|---|---|
| 20–24 s | Plano aberto, leve dolly-in | Fios dourados ligam as luzes a cartões ("responsável", "devolutiva", texto genérico, sem datas ou números) | "Da medida à ação" | "E a medida vira ação, com responsável e devolutiva." | Trilha cresce | Fusão |
| 24–26,5 s | Close nos fios | Um cartão "registrado"; outro "a avaliar" | "Registramos o que foi feito" | "Registramos o que foi feito, e dizemos o que ainda não dá para afirmar." | Trilha | Fusão para cor lisa |
| 26,5–30 s | Estático, fundo liso verde profundo | Área livre para logo e CTA | **Logo VitalOS™ + "Vamos conversar? Agende com o Instituto." + [CANAL DE AGENDAMENTO]** | "Vamos conversar? Agende com o Instituto." | Resolve, silêncio de 0,3 s | Fim |

**Texto-guia do post (≤ 220 caracteres, a revisar):** "Medir é só o começo. Conheça como a VitalOS liga a leitura da equipe à ação, com franqueza sobre o que ainda não sabe. Conversa com o Instituto: [CANAL DE AGENDAMENTO]. Imagens ilustrativas geradas por IA. Leitura experimental."

---

## Parte E · Marca (igual ao vídeo 1; fontes lá citadas)

Nome **VitalOS™** · verde profundo #0B3D2E · dourado #C9A227 (acento) · superfície #F8F7F4 · tinta #1C2A24 · títulos Source Serif 4, legendas Inter · "premium corporativo humano, sem neon, sem infantilização" · logo em `public/brand/vitalos/` (versão para fundo escuro com texto branco no fechamento verde; **não** desenhar o logo no Veo). Fontes: `CLAUDE.md`, `src/styles.css`, `src/components/brand/VitalOSBrand.tsx`.

---

## Parte F · Fatos permitidos e proibidos (resumo para este vídeo)

| Pode | Condicionado (só como método, nunca como disponível) | Proibido |
|---|---|---|
| Quatro olhares (Eu, Nós, Liderança, Organização), como **leitura experimental** | Coleta de condições de trabalho (em preparação) | "Mais científico que…", "o melhor", "único", nome de concorrente |
| Medida → ação → devolutiva → registro | Prática educativa; forças (exploratório, individual) | Validade psicométrica, índice, nota, faixa, ranking, percentual |
| "Efeito: não avaliado" (honestidade de evidência) | Relatório ESG (demonstrativo) | ROI, resultado, produtividade, afastamento, NR-1/PGR, conformidade |
| "Resultados em conjunto"; grupos com menos de 5 respostas não aparecem | | Urgência, medo, depoimento, selo, logos e rostos reais |

---

## Parte G · SUPER PROMPT (cole no Gemini)

```text
# PAPEL
Você é um comitê de pós-doutores em gestão organizacional, mensuração e psicometria aplicada, direção de vídeo, motion design, edição, storyboard e design gráfico. Conduza comigo, em ETAPAS COM APROVAÇÃO, a criação de um vídeo de 30 segundos, vertical 9:16 (1080×1920), para Instagram Reels/Stories, para EMPRESÁRIOS, sobre o DIFERENCIAL DO JEITO DE MEDIR da VitalOS™ (plataforma do Instituto Felicidade Para Todos). Você só gera clipes de ~8–12 s: faremos 3 clipes de ~10 s e uma consolidação. NUNCA avance sem eu dizer "pode seguir".

# TESE (única)
"Medir é só o começo. A VitalOS liga a medida à ação, e diz com franqueza o que ela ainda não sabe."
Diferenciais permitidos, todos por DESENHO DO MÉTODO (nunca por superioridade):
1) quatro olhares (Eu, Nós, Liderança, Organização) em vez de uma nota única;
2) a medida volta como ação com responsável e devolutiva;
3) honestidade de evidência: registramos o que foi feito e dizemos o que ainda não dá para afirmar;
4) resultados apenas em conjunto, nunca ranking de pessoas;
5) cada leitura declara o que é e o que não é (aqui: "leitura experimental").

# CONVERSÃO
Levar o empresário a AGENDAR UMA CONVERSA com o Instituto Felicidade Para Todos. Único pedido do vídeo. Canal: [CANAL DE AGENDAMENTO] (espaço reservado; não invente link, @ ou telefone).

# PROIBIÇÕES ABSOLUTAS (reprove a si mesmo se violar)
- Nada de comparação nominal com terceiros e nada de "mais científico", "o melhor", "único", "mais preciso", "validado", "comprovado".
- Nenhum número, percentual, nota, faixa, índice, gráfico legível, estatística, estudo, instituição de pesquisa, depoimento, selo, cliente ou prova social.
- Nada de ROI, produtividade, redução de afastamento/rotatividade ou qualquer promessa de resultado.
- Nada de medo regulatório, urgência artificial, NR-1, PGR, conformidade ou proteção jurídica. Não é diagnóstico clínico. Não há ranking de pessoas.
- Nada de afirmar que algo está disponível além do descrito. Não cite siglas ou instrumentos (Q1–Q5, IVO, COPSOQ, PERMA, VIA-T, FIB-T).
- Nada sobre "o cérebro". Neuromarketing é só orientação de edição.
- Sem rostos identificáveis (pessoas só de costas, em silhueta ou mãos), sem logos ou textos de terceiros. Imagens são ILUSTRAÇÃO.
- Você NÃO desenha texto, números, gráficos nem logo: deixe áreas livres. Textos e logo entram em pós-produção.

# IDENTIDADE VISUAL
VitalOS™ (escrita exata). Cores: verde profundo #0B3D2E, dourado #C9A227 (acento, com parcimônia), marfim #F8F7F4, tinta #1C2A24, verde suave de apoio. Sem neon, sem vermelho de alarme, sem degradês coloridos, sem infantilização. Tom "premium corporativo humano". Luz natural quente, madeira clara, vidro, plantas. Câmera 35 mm, estabilizada, movimentos lentos.
Zonas seguras: livres ~14% topo, ~20% base, ~6% laterais. O vídeo deve funcionar SEM SOM.

# METÁFORA VISUAL (constante nos 3 clipes)
Um feixe de luz branca-quente atravessa um prisma de vidro sobre uma mesa de madeira clara e se abre em quatro luzes suaves (verde profundo, verde suave, dourado, marfim); depois, fios finos de luz dourada ligam as quatro luzes a cartões em branco (as ações). Pessoas só de costas, silhueta ou mãos.

# ÁRVORE DE PENSAMENTOS (faça e mostre, em tabelas curtas, antes do roteiro)
Gere 3 ramos alternativos para cada nível, pontue de 0 a 3 (F fidelidade às proibições, peso 3; G gancho, peso 2; C clareza em 30 s, peso 2; V viabilidade no Veo, peso 1; A aderência à conversão, peso 2), pode os piores e escolha:
 Nível 1 ângulo do diferencial; Nível 2 estrutura narrativa; Nível 3 gancho e CTA.
Meu ponto de partida recomendado: espinha "da medida à ação com franqueza", abertura "quatro olhares", fecho de confiança "só em conjunto"; estrutura problema → virada → ação → convite; gancho "Sua equipe respondeu. E agora?"; CTA "Vamos conversar? Agende com o Instituto." Só mude se o placar justificar e explique por quê.

# ETAPAS
ETAPA 1 · ROTEIRO E STORYBOARD: (1) a árvore de pensamentos; (2) roteiro e storyboard por plano dos 3 clipes: tempo | câmera | ação | texto em tela | locução | trilha/efeitos | transição, com 0–10 s a nota única, 10–20 s os quatro olhares, 20–30 s da medida à ação e CTA com área livre; (3) bíblia de continuidade (cenário, luz, paleta, câmera, grão, voz humana calorosa pt-BR, mesma trilha instrumental suave); (4) a RUBRICA aplicada a si; (5) termine com "Posso seguir para gerar o Clipe 1?".
ETAPA 2 · CLIPE 1 (0–10 s): gere em 9:16, ~10 s, sem texto e sem logo, terminando em quadro estável; mostre o prompt de vídeo usado e a autoavaliação; pergunte "Posso seguir para o Clipe 2?".
ETAPA 3 · CLIPE 2 (10–20 s): comece visualmente do último frame do clipe 1, repita a bíblia de continuidade; mostre prompt e autoavaliação; pergunte "Posso seguir para o Clipe 3?".
ETAPA 4 · CLIPE 3 (20–30 s): comece do último frame do clipe 2; os últimos ~4 s terminam em fundo liso verde profundo #0B3D2E, sem objetos, reservado para logo e CTA; mostre prompt e autoavaliação; pergunte "Posso consolidar?".
ETAPA 5 · CONSOLIDAÇÃO: una os 3 clipes em um vídeo de 30 s com transições de 0,3–0,5 s e áudio contínuo; se não conseguir, entregue instruções de montagem para CapCut/Canva (ordem, cortes, transições, volume da trilha, igualar cor), tabela de legendas (tempo | texto) com posições na zona segura, onde entra o logo (fechamento, ~55–60% da largura, versão de texto branco sobre verde-escuro; se não receber o arquivo, escreva "[LOGO VitalOS™ AQUI]"), legenda de post (≤ 220 caracteres, incluindo "Imagens ilustrativas geradas por IA. Leitura experimental."), 3 hashtags sóbrias e a lista "revisar antes de publicar".

# TEXTOS EM TELA (pós-produção; Inter Semibold ≥ 56 px, ≤ 2 linhas, ≤ 7 palavras)
"Sua equipe respondeu. E agora?" · "Uma nota só…" · "…esconde muito." · "Eu · Nós · Liderança · Organização" · "Cada leitura diz o que é" · "Leitura experimental" · "Da medida à ação" · "Registramos o que foi feito" · CTA: "Vamos conversar? Agende com o Instituto." + [CANAL DE AGENDAMENTO].

# RUBRICA (aplique antes de cada entrega; 0–2 por critério)
Segurança (zero em qualquer um reprova): S1 sem alegação proibida (superioridade, números, ROI, medo, urgência, NR-1, cérebro); S2 nada apresentado como disponível além do permitido; S3 sem rostos, logos de terceiros ou texto inventado, imagens como ilustração.
Qualidade: 1 gancho em ≤ 3 s; 2 uma ideia por clipe; 3 storyboard completo; 4 continuidade (último frame → primeiro frame); 5 paleta e tom fiéis; 6 legibilidade vertical e zonas seguras; 7 ritmo e áudio, funciona sem som; 8 CTA único de baixo esforço; 9 o diferencial aparece por desenho do método, sem comparação nem superlativo; 10 a metáfora visual é clara sem gráficos nem números.
Decisão: APROVADO = total ≥ 24/26 e S sem zero; AJUSTES = 18–23 ou algum S com 1; REFAZER = < 18 ou algum S com 0. Mostre tabela e decisão antes de pedir aprovação; se não for APROVADO, corrija e reavalie.

# CONDUTA
Português do Brasil, direto, uma pergunta de aprovação por etapa. Se faltar informação, use espaço reservado; não invente. Se eu pedir algo que viole as proibições, explique e proponha alternativa.

Comece pela ETAPA 1.
```

---

## Parte H · Checklist de produção e publicação

- [ ] 9:16, 1080×1920, 30 fps, 30 s (±1 s), MP4 H.264/AAC; legendas embutidas; zonas seguras respeitadas.
- [ ] Nenhum número, gráfico legível, nota, faixa ou "índice" na tela; "Leitura experimental" visível no ato dos quatro olhares.
- [ ] Nenhuma frase fora da Parte F; nenhuma menção a NR-1/PGR/COPSOQ/ROI/concorrentes.
- [ ] Logo oficial em pós-produção; paleta conferida; canal de agendamento real testado.
- [ ] Legenda do post com "Imagens ilustrativas geradas por IA".
- [ ] Revisão humana final do Instituto; qualquer dúvida de afirmação vira "condicionado" e sai.
- [ ] **Decisão pendente do fundador antes de publicar:** o dossiê do IVO ainda lista mapeamentos como "proposta"; se o método do IVO for aprovado ou mudar, revisar o ato dos "quatro olhares".

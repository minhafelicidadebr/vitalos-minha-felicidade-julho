# Super prompt · Vídeo institucional VitalOS™ de 30 s (9:16) para empresários · Gemini / Veo

**Para quem é:** o fundador do Instituto Felicidade Para Todos, que vai colar o bloco "SUPER PROMPT" no Gemini.
**O que produz:** um vídeo vertical de 30 s para Instagram Reels/Stories, em 3 clipes de ~10 s, com aprovação do usuário entre as etapas.
**Estado:** orientação de produção. Nada foi gerado nem publicado. Imagens geradas por IA são **ilustração**, nunca registro de pessoas ou clientes reais.

> **Nome oficial da marca:** **VitalOS™** (grafia em `src/components/brand/VitalOSBrand.tsx`, `public/brand/vitalos/README.md`, `docs/brand/vitalos/BRAND-ASSET-MAP.md`). Nunca "Vítulos", "Vitalos" ou "Vital OS". O alt acessível do logo no app é "Programa VitalOS". A organização por trás é o **Instituto Felicidade Para Todos** (grafia de `INSTITUTE.name` em `src/features/landing/data/landing-copy.ts`; a proposta usa "para" minúsculo, ambas aparecem; **use a do app: "Felicidade Para Todos"**).

---

## Parte A · Decisões editoriais (leia antes de colar)

### A1. Comparação de estruturas narrativas

| | Estrutura 1 · Reconhecimento → contraste → solução → próximo passo | Estrutura 2 · Gancho 2 s → tensão → virada → resolução → CTA | Estrutura 3 · Pergunta → exemplo fictício → prova de método → convite |
|---|---|---|---|
| Ideia | Mostra uma cena familiar da gestão (escuta que não vira ação), contrasta com um fluxo organizado, apresenta a VitalOS e convida. | Abre com frase-choque, cria tensão, vira com a plataforma, resolve e chama. | Abre com uma pergunta ao empresário, mostra um caso fictício em 4 passos, termina com convite. |
| Força | Empatia sem alarme; encaixa em 3 clipes de uma ideia cada; CTA natural. | Retenção alta nos 3 primeiros segundos. | Fiel ao roteiro de 5 min da proposta; muito crível. |
| Risco | Contraste fraco se mal ilustrado. | A "tensão" tende a virar medo ou urgência, que são proibidos. | Denso demais para 30 s; exige texto longo na tela. |
| Aderência às restrições | Alta | Média: precisa de cuidado para a tensão ser curiosidade, não ameaça | Alta, mas pouco visual |

**Recomendada: Estrutura 1, com gancho em forma de pergunta nos 3 primeiros segundos** (empresta o melhor da 2 e da 3).
Justificativa: (i) cada clipe carrega **uma ideia** (reconhecer → organizar → convidar), o que casa com clipes de ~10 s; (ii) a tensão nasce do reconhecimento ("ouvimos as equipes… e depois?"), não de ameaça, multa ou perda; (iii) é a mesma pergunta que abre a conversa comercial real do Instituto (`docs/vitalos/proposta-isg/ROTEIRO_REUNIAO_5_MIN.md`: "depois de ouvir as equipes, como vocês sabem o que virou ação e o que ainda precisa de decisão?"); (iv) o CTA final é de baixo esforço.

### A2. Neuromarketing como orientação editorial (e só isso)

Usado como **princípios de edição**, sem dizer que "o cérebro" faz isto ou aquilo e sem citar estudos:
- **Gancho em ≤ 3 s** com uma pergunta concreta e um movimento visual claro.
- **Uma ideia por clipe**; uma frase por plano; no máximo ~7 palavras por legenda em tela.
- **Contraste simples** (antes: pontas soltas; depois: fluxo organizado), mostrado com imagem, não explicado.
- **Concretude**: objetos e cenas reconhecíveis (sala de reunião, post-its, quadro, tablet) em vez de abstrações.
- **Fechamento claro**: um único pedido (agendar uma conversa), em linguagem de convite.
- **Ritmo**: planos de 2–3,5 s, cortes alinhados à trilha, respiro de 0,5 s antes do CTA.

**Proibido no vídeo e na legenda do post:** alegações sobre mecanismos cerebrais ("ativa", "o cérebro decide"), medo regulatório ("multa", "fiscalização", "você está em risco"), urgência artificial ("vagas limitadas", "só hoje"), promessa de ROI ou de resultado, números inventados, depoimentos, prova social inventada, selos ou logos de terceiros.

### A3. Proposta de valor (somente o que as fontes sustentam)

Para o empresário: **a VitalOS organiza o caminho entre ouvir as equipes e agir**: escuta, prioridade, ação com responsável e devolutiva, com registro. O **Instituto** traz método, facilitação e acompanhamento; a **plataforma** organiza os fluxos disponíveis e guarda os registros.
Frase-mãe (cabe em tela): **"Ouvir a equipe é o começo. A VitalOS ajuda a organizar o que vem depois."**

### A4. Conversão desejada (CTA)

**Agendar uma conversa de cerca de uma hora com o Instituto** para desenhar um primeiro passo numa unidade da empresa (fórmula da proposta: "uma sessão de cerca de uma hora para desenhar a implantação").
Texto de CTA em tela: **"Vamos conversar? Agende com o Instituto."** + canal.
**[PREENCHER ANTES DE PUBLICAR: link/QR/@ do canal de agendamento do Instituto.]** Não inventar URL: o Gemini deve deixar um espaço reservado e o usuário insere em pós-produção.

---

## Parte B · Especificação de marca (extraída do app, com fontes)

| Item | Valor | Fonte no repositório |
|---|---|---|
| Nome | **VitalOS™** (primeira menção com ™; depois "VitalOS") | `VitalOSBrand.tsx`, `BRAND-ASSET-MAP.md` |
| Logo horizontal sobre **fundo claro** (texto verde-escuro) | `public/brand/vitalos/vitalos-logo-horizontal-on-light.png` (1200×299) | `public/brand/vitalos/README.md` |
| Logo horizontal sobre **fundo escuro** (texto branco) | `public/brand/vitalos/vitalos-logo-horizontal-on-dark.png` (1200×299) | idem |
| Símbolo (sem texto, dourado/verde, serve nos dois fundos) | `vitalos-mark-512.png` / `vitalos-mark-256.png`; original `docs/brand/vitalos/source/simbolo-vitalos-original.png` | idem |
| Regra de uso | Nomenclatura é pela **superfície**: `on-dark` = usar sobre fundo escuro; `on-light` = sobre fundo claro. Nunca recolorir, redesenhar, esticar, ampliar versão pequena nem gerar o logo por IA. | `public/brand/vitalos/README.md` |
| Verde profundo (primário, tema claro) | `oklch(0.32 0.062 155)` ≈ **#0B3D2E** | `src/styles.css` (`--primary`); `CLAUDE.md` |
| Dourado (acento) | `oklch(0.74 0.135 85)` ≈ **#C9A227** | `src/styles.css` (`--accent`); `CLAUDE.md` |
| Superfície clara | `oklch(0.974 0.004 95)` ≈ **#F8F7F4** | `src/styles.css` (`--background`); `CLAUDE.md` |
| Tinta (texto) | `oklch(0.235 0.018 165)` ≈ **#1C2A24** | `src/styles.css` (`--foreground`); `CLAUDE.md` |
| Verde suave de apoio | `oklch(0.93 0.018 150)` | `--secondary` |
| Tema escuro | fundo `oklch(0.17 0.015 165)`, texto `oklch(0.95 0.008 95)`, **dourado vira o primário** `oklch(0.74 0.135 85)` | `src/styles.css` (bloco `.dark`) |
| Tipografia | Títulos: serifada (**Source Serif 4**); texto: **Inter** | `src/styles.css` (`--font-serif`, `--font-sans`) |
| Tom | "Premium corporativo humano. Sem neon. Sem infantilização." | `CLAUDE.md` |

Observação sobre os hex: os valores `#0B3D2E`, `#C9A227`, `#F8F7F4`, `#1C2A24` são os declarados em `CLAUDE.md`; o app define as cores em oklch, e os hex são a aproximação a usar em CapCut/Canva. Se quiser conferência exata, use o conta-gotas sobre o PNG do logo oficial.
Vermelho (`--destructive`) **não entra** no vídeo: nada de alarme.

**Como o logo aparece no vídeo**
- **Clipe 3, fechamento (~26–30 s):** logo horizontal centralizado, largura ≈ 55–60% da tela, dentro da zona segura, espaço de respiro ≥ altura do símbolo em todos os lados; versão **on-dark** se o fundo for verde-escuro, **on-light** se for superfície clara.
- **Opcional, discreto:** símbolo no canto superior (fora da faixa de UI do Instagram) a partir do clipe 2, ≤ 8% da largura. Nunca sobre cena movimentada sem placa de fundo.
- **O Gemini/Veo não deve desenhar o logo nem texto longo** (a geração de texto em vídeo é instável). Peça-lhe que **deixe a área livre**. Logo, legendas e CTA entram em **pós-produção**, com os arquivos oficiais.

---

## Parte C · Fatos permitidos e proibidos

Maturidade conforme `docs/vitalos/piloto/MO3_LENTES_2026-11-21.md`, `CHECKLIST_LIBERACAO_PILOTO_Q2_2026-11-23.md` e `src/lib/proposal/isg-content.server.ts`. **O piloto não está pronto para operação.**

| Pode afirmar (fato ou método) | Só como "o Instituto conduz" ou "em preparação", nunca como disponível na plataforma | **Proibido** |
|---|---|---|
| A VitalOS é uma plataforma do Instituto Felicidade Para Todos. | Q1 (COPSOQ curta): **só preparação** (comunicados, controles, revisão técnica). Coleta bloqueada. | Qualquer promessa de resultado, ROI, queda de afastamento/rotatividade, produtividade. |
| O fluxo "escuta → prioridade → ação com responsável → devolutiva" existe como método. | Q3 (PERMA+V): **só prática educativa**, sem mensuração. | "Conformidade com a NR-1", "adequação automática", "proteção jurídica", "sua empresa está em risco". |
| O Instituto traz método, facilitação e acompanhamento. | Q4 (forças): reflexão **individual**; leitura coletiva sem contrato (fora). | Diagnóstico clínico, ranking ou score de pessoas, dados individuais na tela. |
| Dados só em conjunto; grupos pequenos (menos de 5) não aparecem (k ≥ 5). | Q5 (relatório): **síntese demonstrativa**, não relatório real. | Números do Instituto sem fonte (ex.: "+110 mil", "recorde mundial"): a landing os mantém ocultos; **não usar no vídeo**. |
| Ação registrada ≠ efeito comprovado ("efeito: não avaliado" é a linha de honestidade da plataforma). | Q2 (ação e devolutiva): jornada provada em ambiente descartável; **operação depende de liberação**. | Citar outros clientes, a ISG ou terceiros com logo/selo/depoimento. |
| Exemplo **fictício** pode ser usado se identificado como tal. | | Estudos/Gallup/Oxford em tela (exigem claim registrado e contexto; fora de 30 s). |
| Convite para uma conversa de ~1 hora. | | Urgência: "vagas", "prazo", "oferta". Rostos reais identificáveis. Logos de terceiros. |

Regra de redação: **verbos de convite e organização** ("organizar", "registrar", "devolver", "conversar"), nunca de garantia ("garantir", "comprovar", "eliminar", "reduzir").

---

## Parte D · Rubrica de autoavaliação (o Gemini aplica antes de cada entrega)

Cada critério de 0 a 2. **Aprovado** = total ≥ 18/22 **e** nenhum critério de segurança (S1–S3) com 0. **Ajustes** = 14–17 ou S1–S3 com 1. **Refazer** = < 14 ou algum S com 0. O Gemini mostra a tabela e a decisão antes de pedir a aprovação.

| # | Critério | Banca imaginária |
|---|---|---|
| S1 | Nenhuma alegação proibida (ROI, medo, urgência, cérebro, número ou depoimento inventado, conformidade NR-1) | Gestão / compliance |
| S2 | Nada apresentado como disponível que seja demonstração ou condicionado | Gestão |
| S3 | Sem rostos identificáveis, logos de terceiros ou texto inventado; imagens tratadas como ilustração | Direção de vídeo |
| 1 | Gancho claro em ≤ 3 s | Direção / neuromarketing editorial |
| 2 | Uma ideia por clipe, frase por plano curta | Roteiro |
| 3 | Storyboard completo (tempo, câmera, ação, texto, locução, som, transição) | Storyboard |
| 4 | Continuidade (personagem, cenário, luz, paleta, câmera, último → primeiro frame) | Edição |
| 5 | Paleta e tom fiéis à Parte B ("premium corporativo humano", sem neon) | Design gráfico |
| 6 | Legibilidade vertical: texto grande, contraste, zonas seguras | Motion design |
| 7 | Ritmo e áudio (cortes na batida, voz inteligível, sem som também funciona) | Edição / motion |
| 8 | CTA único, de baixo esforço, com espaço reservado para o canal | Conversão |

---

## Parte E · Roteiro e storyboard de referência (o Gemini deve propor e o usuário aprovar)

Locução: voz humana calorosa, ritmo calmo, português do Brasil, sem tom de locutor publicitário. Trilha: instrumental suave (piano e cordas leves), cresce levemente no clipe 3, **mesma trilha nos três clipes** (veja Parte F).
Mundo visual (constante): ambiente de trabalho acolhedor, luz natural quente, madeira clara e plantas, verde profundo e dourado discretos nos objetos; **pessoas só de costas, em silhueta, mãos ou desfocadas** (sem rostos identificáveis). Imagens são ilustração.

### Clipe 1 · Reconhecimento (0–10 s)

| Tempo | Câmera | Ação | Texto em tela | Locução | Som | Transição |
|---|---|---|---|---|---|---|
| 0–3 s | Plano médio, dolly-in lento | Mesa de reunião; post-its e papéis em pontas soltas ao fundo; pessoas em silhueta ao redor | "Ouvir a equipe e depois?" | "Vocês ouvem as equipes. E depois?" | Trilha entra, nota suave | Corte seco |
| 3–6,5 s | Close nos post-its, leve rack focus | Post-its de cores diferentes, nenhum com responsável | "Cada ideia, sem dono" | "Quem faz o quê… e quem devolve?" | Trilha | Fusão curta |
| 6,5–10 s | Plano aberto, câmera estática | Gestor (de costas) olha o quadro cheio; respira | "Faltou o caminho" | "Falta o caminho entre ouvir e agir." | Respiro | Congelar último frame (referência do clipe 2) |

### Clipe 2 · Organização (10–20 s)

| Tempo | Câmera | Ação | Texto em tela | Locução | Som | Transição |
|---|---|---|---|---|---|---|
| 10–13 s | Mesmo enquadramento do último frame do clipe 1, empurra devagar | Os post-its se alinham em um fluxo em 4 colunas, em verde e dourado | "Escuta → prioridade → ação → devolutiva" | "A VitalOS organiza esse caminho:" | Trilha continua, toque suave | Match cut no quadro |
| 13–16,5 s | Tablet em mãos (sem rosto), plano de detalhe | Cartão de ação com "responsável" e "prazo" (texto genérico, sem números reais) | "Cada ação, com responsável" | "da escuta à ação com responsável," | Trilha | Deslize lateral |
| 16,5–20 s | Plano médio, luz mais quente | A equipe em silhueta recebe a devolutiva; sensação de alívio | "Devolutiva para a equipe" | "e devolutiva para quem falou." | Trilha | Congelar último frame |

### Clipe 3 · Convite (20–30 s)

| Tempo | Câmera | Ação | Texto em tela | Locução | Som | Transição |
|---|---|---|---|---|---|---|
| 20–23,5 s | Plano médio, dois adultos em silhueta apertam as mãos (sem rosto) | Mesa limpa, luz natural | "Método do Instituto. Plataforma VitalOS™." | "O Instituto traz o método. A VitalOS guarda o registro." | Trilha cresce | Fusão |
| 23,5–26 s | Plano aberto, câmera estável | Janela com luz suave; respiro | "Dados só em conjunto" | "Sempre com respeito às pessoas." | Trilha | Fusão para cor lisa (fundo do fechamento) |
| 26–30 s | Estático, **área livre** para logo e CTA (cor lisa verde profundo) | Fundo liso verde profundo com leve grão; sem objetos | **Logo VitalOS™ + "Vamos conversar? Agende com o Instituto." + [canal]** | "Vamos conversar? Agende com o Instituto." | Trilha resolve, silêncio final de 0,3 s | Fim |

Observação: "Dados só em conjunto" refere-se a agregação e k ≥ 5, descritos no app; mantenha a frase simples e **sem** detalhar "k-anonimato".

### Regras de formato vertical 9:16 (1080×1920)

- **Zonas seguras Instagram** (referência prática, confira no app): deixe livres ≈ 14% no topo (≈ 270 px) e ≈ 20% embaixo (≈ 380 px), e ≈ 6% laterais. Textos e logo dentro do retângulo central. O CTA fica **acima** da faixa inferior.
- Legenda embutida (o vídeo precisa funcionar **sem som**): fonte sem serifa grossa (Inter Semibold) para legenda; serifada (Source Serif 4) apenas no título do CTA. Tamanho ≥ 56 px, contraste ≥ 4,5:1 (texto superfície clara `#F8F7F4` sobre verde `#0B3D2E`; dourado `#C9A227` só para destaque, nunca para texto pequeno sobre fundo claro).
- Máximo 2 linhas por legenda, ≤ 7 palavras.

---

## Parte F · O SUPER PROMPT (cole tudo abaixo no Gemini)

> **Instrução ao usuário:** cole o bloco inteiro. Anexe os dois PNGs do logo e, se quiser, uma imagem de referência de luz/paleta (nunca fotos de pessoas reais). Se o Gemini não aceitar anexos, siga a seção "Se você não conseguir anexar o logo" no final do bloco.

```text
# PAPEL
Você é, ao mesmo tempo, um comitê de pós-doutores em gestão organizacional, direção de vídeo, motion design, edição, storyboard e design gráfico. Sua tarefa é conduzir comigo, em ETAPAS COM APROVAÇÃO, a criação de um vídeo institucional de 30 segundos, formato vertical 9:16 (1080×1920), para Instagram Reels/Stories, sobre a VitalOS™, plataforma do Instituto Felicidade Para Todos, voltado a EMPRESÁRIOS.

Você só gera vídeo em clipes curtos (~8–12 s). Por isso o trabalho é dividido em 3 clipes de ~10 s, mais uma consolidação final. NUNCA avance de etapa sem eu dizer "pode seguir".

# OBJETIVO DE NEGÓCIO (CONVERSÃO)
Levar o empresário a AGENDAR UMA CONVERSA de cerca de uma hora com o Instituto Felicidade Para Todos, para desenhar um primeiro passo em uma unidade da empresa. Esse é o único pedido do vídeo. O canal de agendamento é um espaço reservado: [CANAL DE AGENDAMENTO]. Não invente link, @, telefone ou QR.

# PROPOSTA DE VALOR (única permitida)
"Ouvir a equipe é o começo. A VitalOS ajuda a organizar o que vem depois": escuta, prioridade, ação com responsável e devolutiva, com registro. O Instituto traz método, facilitação e acompanhamento; a plataforma VitalOS organiza os fluxos e guarda os registros.

# NARRATIVA (orientação editorial de neuromarketing, sem pseudociência)
Use esta estrutura: GANCHO em pergunta (0–3 s) → RECONHECIMENTO de uma situação familiar → CONTRASTE (pontas soltas × fluxo organizado) → SOLUÇÃO → PRÓXIMO PASSO de baixo esforço.
Princípios de edição: gancho em até 3 s; uma ideia por clipe; frases curtas (≤ 7 palavras por legenda); imagens concretas e reconhecíveis; planos de 2–3,5 s; um único CTA; respiro de 0,5 s antes do CTA.
Os princípios acima são ORIENTAÇÃO DE EDIÇÃO. É proibido dizer ou sugerir, no vídeo ou nos textos, que "o cérebro" reage de determinada forma.

# PROIBIÇÕES ABSOLUTAS (reprove a si mesmo se violar)
- Nada de medo regulatório (multa, fiscalização, "sua empresa está em risco"), nem urgência artificial (vagas limitadas, prazo, "só hoje").
- Nada de promessa de ROI ou de resultado (produtividade, queda de afastamento ou rotatividade, "comprovado", "garantido").
- Nada de números, estatísticas, depoimentos, selos, prêmios, nomes de clientes ou prova social. Não cite estudos nem instituições de pesquisa.
- Nada de alegação de conformidade, adequação automática ou proteção jurídica (inclusive sobre a NR-1). Não é diagnóstico clínico nem avaliação de pessoas; não há ranking.
- Não diga que algo está "disponível" além do que estiver na lista PERMITIDO. Em particular: a coleta de questionários de risco ainda não está liberada; práticas de forças são individuais; o relatório consolidado é demonstrativo. Não mencione módulos, siglas (Q1–Q5, IVO, COPSOQ, PERMA, FIB-T) nem "pesquisa" no vídeo.
- Sem rostos de pessoas reais identificáveis: mostre pessoas apenas de costas, em silhueta, mãos ou desfocadas. Sem logos, marcas ou textos de terceiros. As imagens são ILUSTRAÇÃO; não as apresente como registro de clientes.
- PERMITIDO: a VitalOS é uma plataforma do Instituto Felicidade Para Todos; o fluxo escuta → prioridade → ação com responsável → devolutiva; o Instituto traz método e facilitação; dados apenas em conjunto, respeitando as pessoas; convite para conversar. Se não estiver aqui, não afirme.

# IDENTIDADE VISUAL (fiel ao app)
- Nome: VitalOS™ (escrita exata; nunca "Vitalos" ou "Vital OS"). Instituto: "Instituto Felicidade Para Todos".
- Cores: verde profundo #0B3D2E (primário), dourado #C9A227 (acento, com parcimônia), superfície quente #F8F7F4, tinta #1C2A24 para texto sobre fundo claro; verde suave de apoio. Sem neon, sem vermelho de alarme, sem degradês coloridos, sem infantilização. Tom: "premium corporativo humano".
- Tipografia (aplicada em pós-produção): legendas em Inter Semibold; título do CTA em Source Serif 4.
- Luz natural quente, madeira clara, plantas, objetos em verde e dourado discretos. Estética sóbria, cinematográfica, calma.
- O logo e todo texto em tela NÃO devem ser desenhados por você: deixe as áreas livres. Eles entram na pós-produção com os arquivos oficiais (logo horizontal sobre fundo claro e sobre fundo escuro, símbolo dourado/verde). Não recolora, não redesenhe, não distorça o logo.
- Zonas seguras (9:16): deixe livres ~14% no topo e ~20% embaixo e ~6% nas laterais; elementos importantes no retângulo central. Texto grande e de alto contraste; o vídeo deve funcionar SEM SOM.

# ETAPAS (siga na ordem; pare em cada checkpoint)

ETAPA 1 · ROTEIRO E STORYBOARD
1. Compare, em uma tabela curta, 3 estruturas narrativas: (a) reconhecimento → contraste → solução → próximo passo; (b) gancho 2 s → tensão → virada → resolução → CTA; (c) pergunta → exemplo fictício → prova de método → convite. Recomende a (a) com gancho em pergunta e justifique em até 4 linhas (a menos que você tenha um motivo forte, que deve explicar).
2. Entregue o roteiro completo e o storyboard dos 3 clipes em tabela por plano: tempo | enquadramento/movimento de câmera | ação | texto em tela | locução | trilha/efeitos | transição. Respeite 0–10 s (reconhecimento), 10–20 s (organização), 20–30 s (convite + CTA com área livre para logo).
3. Fixe a "BÍBLIA DE CONTINUIDADE": ambiente (sala de reunião acolhedora, quadro e post-its, tablet), pessoas (apenas silhuetas/de costas/mãos), luz (natural quente, mesma direção), paleta (conforme acima), câmera (lente 35 mm, estabilizada, movimentos lentos), grão e correção de cor, voz (humana calorosa, ritmo calmo, pt-BR) e trilha (instrumental suave, mesma trilha nos 3 clipes).
4. Aplique a RUBRICA abaixo ao seu próprio trabalho e mostre a tabela com notas e decisão (Aprovado / Ajustes / Refazer). Se não for "Aprovado", corrija antes de me mostrar.
5. Termine com: "Posso seguir para gerar o Clipe 1?" e aguarde.

ETAPA 2 · CLIPE 1 (0–10 s, reconhecimento)
1. Gere o clipe 1 em 9:16, ~10 s, com áudio ambiente suave e locução, SEM texto desenhado e SEM logo. Termine com um quadro estável (último frame) que servirá de início do clipe 2.
2. Mostre o prompt de vídeo exato que usou (incluindo a bíblia de continuidade).
3. Autoavaliação pela rubrica (tabela + decisão).
4. Pergunte: "Posso seguir para o Clipe 2?" e aguarde.

ETAPA 3 · CLIPE 2 (10–20 s, organização)
1. Gere o clipe 2 começando visualmente do último frame do clipe 1 (mesmo enquadramento, luz, cenário, objetos), repetindo a bíblia de continuidade. Mesma trilha e voz. Sem texto desenhado, sem logo.
2. Mostre o prompt, a autoavaliação e termine com: "Posso seguir para o Clipe 3?"

ETAPA 4 · CLIPE 3 (20–30 s, convite)
1. Gere o clipe 3 começando do último frame do clipe 2. Os últimos ~4 s terminam em fundo liso verde profundo #0B3D2E, com leve grão, SEM objetos nem texto, reservado para logo e CTA em pós-produção.
2. Mostre o prompt, a autoavaliação e termine com: "Posso consolidar os 3 clipes?"

ETAPA 5 · CONSOLIDAÇÃO
1. Se você conseguir unir os 3 clipes em um único vídeo de 30 s, 9:16, faça-o com transições curtas (corte ou fusão de 0,3–0,5 s), áudio contínuo (mesma trilha sem emendas audíveis) e entregue o arquivo.
2. Se não conseguir, entregue instruções de montagem para CapCut/Canva: ordem, pontos de corte, transições, volume da trilha, correção de cor para igualar os clipes, e uma tabela de LEGENDAS (tempo | texto) e do CTA com posições dentro da zona segura. Inclua onde colocar o logo (ver "LOGO" abaixo).
3. Entregue também: uma legenda de post (≤ 220 caracteres, sem alegações proibidas, com [CANAL DE AGENDAMENTO]), 3 hashtags sóbrias, e a lista "revisar antes de publicar".

# LOGO E TEXTOS (pós-produção)
- Fechamento (~26–30 s): logo horizontal centralizado, largura ≈ 55–60% da tela, dentro da zona segura, com respiro igual à altura do símbolo; use a versão de TEXTO BRANCO sobre fundo verde-escuro (versão para fundo escuro). Em fundo claro, use a versão de texto verde-escuro.
- Opcional: símbolo (dourado/verde) pequeno (≤ 8% da largura) fora da faixa de UI.
- CTA em tela: "Vamos conversar? Agende com o Instituto." + [CANAL DE AGENDAMENTO].
- Se você não conseguir receber o logo: NÃO tente desenhá-lo. Deixe a área livre e escreva "[LOGO VitalOS™ AQUI]". Eu aplico o arquivo oficial no CapCut/Canva.

# RUBRICA DE AUTOAVALIAÇÃO (aplique antes de cada entrega; 0–2 pontos por critério)
Segurança (reprovam se 0): S1 sem alegações proibidas; S2 nada apresentado como disponível além do permitido; S3 sem rostos identificáveis, logos de terceiros ou texto inventado, imagens como ilustração.
Qualidade: 1 gancho em ≤ 3 s; 2 uma ideia por clipe e frases curtas; 3 storyboard completo; 4 continuidade (personagem, cenário, luz, paleta, câmera, último frame → primeiro frame); 5 paleta e tom fiéis à identidade; 6 legibilidade vertical e zonas seguras; 7 ritmo e áudio, funciona sem som; 8 CTA único de baixo esforço.
Decisão: APROVADO = total ≥ 18/22 e S1–S3 sem zero; AJUSTES = 14–17 ou algum S com 1; REFAZER = < 14 ou algum S com 0. Mostre a tabela e a decisão antes de pedir minha aprovação. Se a decisão for AJUSTES ou REFAZER, corrija e reavalie antes de pedir "posso seguir?".

# REGRAS DE CONDUTA
- Responda em português do Brasil. Seja direto. Uma pergunta de aprovação por etapa.
- Se faltar algo (ex.: canal de agendamento), use o espaço reservado; não invente.
- Se eu pedir algo que viole as PROIBIÇÕES, explique o motivo e proponha uma alternativa segura.

Comece agora pela ETAPA 1.
```

---

## Parte G · Checklist de produção e publicação

**Formato e técnica**
- [ ] 9:16, 1080×1920, 30 fps, duração 30 s (±1 s), MP4 H.264, AAC, ≤ 100 MB.
- [ ] Os 3 clipes com continuidade visual (luz, paleta, objetos); correção de cor igualada.
- [ ] Transições de 0,3–0,5 s; trilha contínua, sem emendas audíveis; locução inteligível.
- [ ] Gancho nos 3 primeiros segundos; respiro antes do CTA.

**Texto, marca e acessibilidade**
- [ ] Legendas embutidas (Inter Semibold ≥ 56 px, ≤ 2 linhas, contraste ≥ 4,5:1); vídeo funciona sem som.
- [ ] Textos e logo dentro da zona segura (≈ 14% topo, ≈ 20% base, ≈ 6% laterais).
- [ ] Logo oficial aplicado em pós-produção (on-dark em fundo verde), sem recolorir, esticar ou redesenhar; "VitalOS™" escrito exatamente assim.
- [ ] Paleta conferida: verde #0B3D2E, dourado #C9A227 (acento), superfície #F8F7F4, tinta #1C2A24; sem neon nem vermelho de alarme.
- [ ] Texto alternativo/descrição do post escrito; evitar luzes piscantes e movimentos bruscos.

**Conteúdo (o que o fundador deve revisar antes de publicar)**
- [ ] Nenhuma frase fora da lista PERMITIDO da Parte C; nenhum número, depoimento ou selo.
- [ ] Nada sugere que a plataforma já opera coleta de risco, diagnóstico, conformidade NR-1 ou relatório real.
- [ ] Sem rostos identificáveis e sem logos de terceiros; descrição do post indica "imagens ilustrativas geradas por IA".
- [ ] CTA com canal de agendamento **real** inserido (substituir [CANAL DE AGENDAMENTO]); testar QR/link.
- [ ] Validação final humana do Instituto; em caso de dúvida sobre afirmações, tratar como "condicionado" e remover.

**Fora do escopo deste documento:** gerar ou publicar o vídeo; definir verba de mídia; usar nome, marca ou depoimento da ISG ou de qualquer cliente.

---

## Anexo · Fontes consultadas (somente leitura)

`CLAUDE.md` (paleta, tom, regras) · `src/styles.css` (oklch, fontes) · `src/design-system/tokens.ts` · `src/components/brand/VitalOSBrand.tsx` · `public/brand/vitalos/README.md` e PNGs · `docs/brand/vitalos/BRAND-ASSET-MAP.md` · `src/features/landing/data/landing-copy.ts` (nome do Instituto; números institucionais mantidos ocultos) · `src/lib/proposal/isg-content.server.ts` e `docs/vitalos/proposta-isg/ROTEIRO_REUNIAO_5_MIN.md` (linguagem e "o que não dizer") · `docs/vitalos/piloto/MO3_LENTES_2026-11-21.md` e `CHECKLIST_LIBERACAO_PILOTO_Q2_2026-11-23.md` (maturidade das lentes).
Não consultados: o Work Wellbeing Playbook (licença CC BY-NC-ND, regra do projeto) e `docs/SKILL_MESTRA_FABLE5.md` (voltada a desenvolvimento, não a texto de marketing); como o vídeo não toca NR-1 nem risco psicossocial além de proibições, a skill `nr1-copsoq-defensibility-guard` foi aplicada só como lista de proibições.

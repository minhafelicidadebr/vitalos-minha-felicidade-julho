---
name: video-storyboard-narrative-tokens
description: Use when writing a script, storyboard, narrative or motion-design plan for VitalOS / Instituto Felicidade Para Todos videos. Applies a tree-of-thoughts choice of narrative, brand fidelity and honesty rules, and a token-economy workflow (one JSON storyboard as single source, stills instead of full renders, scene-by-scene work).
---

# Storyboard, narrativa e economia de tokens (vídeo)

## 1. Narrativa (árvore de pensamentos curta)
- Gere **3 ramos** de estrutura e de gancho; pontue de 0 a 3: **F** fidelidade aos fatos (peso 3), **G** gancho em ≤ 3 s (2), **C** clareza em 30 s (2), **V** viabilidade na ferramenta (1), **A** conversão/CTA único (2). Pode os ramos < 60% e registre o motivo em 1 linha.
- Padrão: gancho (pergunta concreta) → reconhecimento → contraste → solução → **um** pedido de baixo esforço.
- Uma ideia por clipe/cena; frase ≤ 7 palavras; vídeo precisa funcionar sem som; planos de 2–3,5 s.
- Neuromarketing só como orientação editorial: **proibido** citar "o cérebro", estudos, números sem fonte, ROI, medo, urgência, prova social inventada, comparação nominal com terceiros.
- Fatos permitidos/condicionados da VitalOS: ver `docs/vitalos/marketing/SUPERPROMPT_VIDEO_DIFERENCIAL_MENSURACAO_VITALOS_30S.md` (Partes A e F). IVO sempre "experimental"; Q1/Q3/Q4/Q5 não são apresentados como disponíveis.
- Marca: VitalOS™; verde `#0B3D2E`, dourado `#C9A227`, marfim `#F8F7F4`, tinta `#1C2A24`; Source Serif 4 (títulos), Inter (legendas); logo oficial de `public/brand/vitalos/`; zonas seguras 9:16 (topo ≈14%, base ≈20%, laterais ≈6%).

## 2. Storyboard como fonte única (economiza tokens)
Mantenha **um** arquivo `storyboard.json` com `{cena, inicio_s, fim_s, camera, acao, texto_tela, locucao, som, transicao, status}`. Todas as ferramentas (render, legenda, prompts de IA) leem dele; não reescreva o roteiro em prosa a cada iteração.

## 3. Economia de tokens sem perder qualidade
- **Revisar com imagens pequenas:** renderizar `still` de 3–5 quadros-chave (e uma montagem pequena) em vez de assistir ao vídeo inteiro; só renderizar o MP4 completo quando os quadros estiverem aprovados.
- **Cena por cena:** alterar e re-renderizar só a cena afetada; manter os parâmetros de marca em um único módulo.
- **Cachear:** transcrições (`.json`), storyboard e medidas ficam em arquivo; não reler logs longos (usar `tail`/`grep`).
- **Não repetir contexto:** referenciar os arquivos de marca e fatos em vez de colá-los de novo.
- **Dividir trabalho:** passos mecânicos (cortar, legendar, exportar) são scripts; o raciocínio criativo fica só nas decisões (gancho, ordem, texto).
- **Checkpoints:** aprovar roteiro → storyboard → quadros-chave → render → publicação, nessa ordem, cada um com decisão explícita do fundador.

## 4. Rubrica antes de entregar (0–2 por item; segurança zero reprova)
S1 sem alegação proibida · S2 nada apresentado como disponível além do permitido · S3 sem rosto de terceiro/logo de terceiros, sintético sinalizado · gancho ≤ 3 s · uma ideia por cena · paleta e tom fiéis · legibilidade e zonas seguras · funciona sem som · CTA único com canal real.

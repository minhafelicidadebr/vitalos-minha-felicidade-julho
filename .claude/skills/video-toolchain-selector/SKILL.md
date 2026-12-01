---
name: video-toolchain-selector
description: Use when planning or producing any video, animation, motion graphic, avatar/talking-head or voice for the Instituto Felicidade Para Todos / VitalOS. Chooses the right free/open-source tool per stage (edit, motion, captions, avatar, voice, B-roll), checks hardware, license and consent BEFORE installing or generating anything.
---

# Seletor de ferramentas de vídeo (VitalOS / Instituto Felicidade Para Todos)

Estrelas e licenças abaixo foram lidas na API pública do GitHub em 2026-12-01. Reconsulte antes de decidir (`node stars.mjs owner/repo`); estrelas não provam qualidade nem licença comercial.

## Regras antes de qualquer coisa
1. **Hardware:** a máquina do fundador é Intel Iris Xe, 16 GB, **sem GPU NVIDIA**. Modelos generativos de avatar, voz clonada de alta qualidade e vídeo (Wan, LTX, InfiniteTalk, MuseTalk) **não rodam bem localmente**; usar nuvem gratuita (Colab, Hugging Face Spaces) só com autorização do fundador, pois sobe foto/voz a terceiros.
2. **Consentimento e identidade:** foto e voz **do próprio fundador** apenas, com autorização expressa. Nunca clonar voz/rosto de terceiros, de clientes ou de figuras públicas. Conteúdo sintético **sempre sinalizado** ("voz e imagem geradas por IA"). Nunca simular depoimento, cliente ou fala que a pessoa não deu.
3. **Licença:** o Instituto promove um produto comercial. Antes de instalar, ler a licença do código **e dos pesos**. Se `NOASSERTION`/sem licença/"non-commercial", tratar como **só teste**, nunca para peça publicada.
4. **Download/instalação** de terceiros exige pedido ao fundador (nome, origem, tamanho). Nada vai para o repositório do app; usar pasta isolada.
5. Conteúdo segue os super prompts em `docs/vitalos/marketing/` (marca, proibições, fatos permitidos).

## Árvore de decisão (qual ferramenta, em qual momento)
| Etapa | 1ª escolha | Alternativa | Observação |
|---|---|---|---|
| Transcrever / legenda | **whisper.cpp** (MIT, instalado, modelo `small`) | faster-whisper, WhisperX (alinhamento por palavra, Python) | revisar nomes próprios |
| Cortar silêncio/erros | **FFmpeg** (`silencedetect`) | auto-editor (Unlicense) | sempre revisar o corte |
| Montagem e motion com marca | **HyperFrames** (Apache-2.0, ~94k★, Node ≥ 22.19) | **Remotion** (~77k★; licença própria, paga para empresas com 4+ pessoas; ONG pode ser isenta, confirmar) | Hoje o Vídeo 2 está em Remotion; migrar só se a licença exigir |
| Explicação animada tipo aula | **Manim** (MIT, 3b1b ~97k★ / Community ~43k★) | Motion Canvas (MIT) | bom para diagramas e fórmulas |
| Acabamento humano (cor, áudio, ritmo) | **DaVinci Resolve** (gratuito, fora do GitHub) | Shotcut / Kdenlive (GPL) | onde está o nível "profissional" |
| Voz parecida com a do fundador | **Chatterbox** (MIT, ~28k★, multilíngue; **confirmar português no README**) | F5-TTS (MIT; checar modelo em português), CosyVoice (Apache) | GPU em nuvem; consentimento por escrito |
| Avatar a partir de uma foto | **MuseTalk** (MIT, ~7k★) ou **InfiniteTalk** (Apache, ~8,5k★) | Hallo2 (MIT, pesado) | evitar LivePortrait/SadTalker/Wav2Lip em peça publicada: licença/pesos restritivos |
| Cenas de apoio (B-roll) | Veo/Gemini (já no fluxo) | Wan2.2, LTX-Video (Apache), orquestrar com ComfyUI (GPL) | sempre "imagens ilustrativas" |
| Limpeza de imagem | rembg (MIT) | Real-ESRGAN (BSD, sem manutenção desde 2024) | |
Evitar: Demucs (arquivado), Coqui TTS/XTTS (empresa encerrada; pesos não comerciais).

## Fluxo-padrão
roteiro → storyboard (skill `video-storyboard-narrative-tokens`) → locução/voz → montagem → legenda → revisão do fundador → exportar 9:16 e 16:9 → **só então** publicar (nunca automático).

## Camadas do "look cinematográfico" (institucional, vendas, educativo)
O visual de estúdio vem de 5 camadas, nesta ordem de impacto: **luz e lente → composição e movimento de câmera → cor (grade) → som → ritmo de edição**. Ferramenta nenhuma substitui luz e áudio bons.
| Camada | Prática | Ferramentas (grátis) |
|---|---|---|
| Imagem real | 4K 24/30 fps, obturador ≈ 2× o fps, lente 35/50/85 mm equiv., luz de 3 pontos (chave suave a 45°, contraluz, preenchimento), fundo separado do sujeito | celular/câmera + kit de luz; sem software |
| Imagem gerada | prompts com lente, luz e movimento declarados; sempre rotulada como ilustração | Veo/Gemini; Wan2.2, LTX-Video (Apache) via ComfyUI, só em GPU na nuvem |
| Relight/profundidade | ajustar luz e paralaxe em imagens estáticas | IC-Light (Apache), Depth-Anything-V2 (Apache); RVM é GPL |
| Movimento | push-in lento, dolly, paralaxe, estabilização, câmera lenta por interpolação | HyperFrames/Remotion (câmera e zoom em código), Gyroflow (GPL), Practical-RIFE (MIT) |
| Cor | LUT/ACES, contraste suave, grão leve, pele natural | DaVinci Resolve; OpenColorIO (BSD) |
| Som | voz limpa, ambiente, trilha baixa, efeitos de transição, loudness −14 LUFS | FFmpeg `loudnorm`; DeepFilterNet (checar licença); Audacity; trilha só com licença clara (MusicGen/AudioCraft: código MIT, **confirmar licença dos pesos**) |
| VFX/3D | letreiros 3D, objetos, simulações | Blender |
Prioridade de investimento: 1) som, 2) luz, 3) roteiro/ritmo, 4) cor, 5) efeitos. Gerar vídeo de IA por último e só como apoio.

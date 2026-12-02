// Filme hiper-realista VitalOS™ · 60 s · montagem dos 8 planos gerados no Google Flow (Veo 3).
// 24 fps. Letterbox 2.39:1 no 16:9; reenquadramento por plano no 9:16.
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";

const inter = loadInter("normal", { weights: ["500", "600", "700"], subsets: ["latin"] }).fontFamily;
const serif = loadSerif("normal", { weights: ["600"], subsets: ["latin"] }).fontFamily;
const GREEN = "#0B3D2E", GOLD = "#C9A227", IVORY = "#F8F7F4", SOFT = "#9CC5B0";
const FPS = 24;

type Shot = { src: string; from: number; len: number; start?: number; rate?: number; fx: number; grade: string; stage?: string; stageFrom?: number; vo: string; vol?: number };
// fx = foco horizontal (0..1) para o recorte vertical. Cortes retemporizados para a locução.
export const SHOTS: Shot[] = [
  { src: "film/p1.mp4", from: 0, len: 168, fx: 0.6, grade: "saturate(0.78) contrast(1.06) brightness(0.94) hue-rotate(-6deg)", vo: "" },
  { src: "film/p2.mp4", from: 168, len: 190, fx: 0.66, grade: "saturate(0.8) contrast(1.06) brightness(0.95) hue-rotate(-6deg)", vo: "" },
  { src: "film/p3.mp4", from: 358, len: 223, rate: 0.85, fx: 0.62, grade: "saturate(0.98) contrast(1.04)", stage: "Mensurar", stageFrom: 12, vo: "" },
  { src: "film/p4.mp4", from: 581, len: 190, fx: 0.66, grade: "saturate(1) contrast(1.04)", stage: "Educar", stageFrom: 50, vo: "" },
  { src: "film/p5.mp4", from: 771, len: 168, fx: 0.5, grade: "saturate(1.02) contrast(1.04)", stage: "Transformar", stageFrom: 11, vo: "" },
  { src: "film/p6.mp4", from: 939, len: 190, fx: 0.52, grade: "saturate(1.05) contrast(1.05) brightness(1.02)", stage: "Evoluir", stageFrom: 11, vo: "" },
  // plano 7: os 3,5 s iniciais têm texto gravado pelo gerador — usamos só o trecho limpo, em câmera lenta leve
  { src: "film/p7.mp4", from: 1129, len: 102, start: 85, rate: 0.8, fx: 0.48, grade: "saturate(1.06) contrast(1.05) brightness(1.03)", vo: "" },
  { src: "film/p8.mp4", from: 1231, len: 168, fx: 0.42, grade: "saturate(1.05) contrast(1.05)", vo: "" },
];
export const END_FROM = 1296, TOTAL = 1440;

// Locução (voz gerada no Google AI Studio): trechos do arquivo único [a,b) em frames de 24 fps,
// posicionados no filme em "at". Mapeamento validado por taxa silábica uniforme (~4–5 síl/s).
const VO = [
  { at: 29, a: 0, b: 94 }, { at: 193, a: 94, b: 212 }, { at: 363, a: 212, b: 341 }, { at: 488, a: 341, b: 478 },
  { at: 625, a: 478, b: 624 }, { at: 778, a: 624, b: 766 }, { at: 946, a: 766, b: 881 }, { at: 1132, a: 881, b: 953 },
  { at: 1197, a: 953, b: 1037 }, { at: 1283, a: 1037, b: 1174 },
];
// Legendas sincronizadas à fala [início, fim, texto]; a última frase aparece no cartão final
const SUBS: [number, number, string][] = [
  [29, 119, "Cuidar dos riscos é onde tudo começa."],
  [197, 307, "Mas indicador guardado na gaveta não transforma ninguém."],
  [370, 485, "O VitalOS mensura a vitalidade da organização:"],
  [492, 620, "no eu, no nós, na liderança e na organização."],
  [631, 767, "Educa, para que líderes e equipes entendam o que os dados dizem."],
  [782, 915, "Transforma resultados em planos de ação, com responsáveis e prazos."],
  [950, 1054, "E acompanha a evolução, ciclo após ciclo."],
  [1138, 1196, "Da prevenção ao florescimento."],
  [1205, 1276, "Pessoas, equipes, organização."],
];
const DUCK: [number, number][] = [...SUBS.map(([x, y]) => [x, y] as [number, number]), [1289, 1414]];
// trilha abaixa sob a voz (ducking com rampas de 12 frames)
const musicVol = (f: number) => {
  let d = 0;
  for (const [s, e] of DUCK) d = Math.max(d, interpolate(f, [s - 14, s - 2, e + 4, e + 16], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return 0.95 - 0.55 * d;
};

const ease = Easing.bezier(0.22, 1, 0.36, 1);

const Clip: React.FC<{ s: Shot; portrait: boolean }> = ({ s, portrait }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  // empurrão lento (Ken Burns sutil) para dar continuidade de câmera entre cortes
  const z = interpolate(f, [0, s.len], [1.0, 1.035]);
  const style: React.CSSProperties = portrait
    ? { position: "absolute", height: H, width: (H * 16) / 9, left: W / 2 - ((H * 16) / 9) * s.fx, top: 0, objectFit: "cover" }
    : { position: "absolute", width: W, height: H, objectFit: "cover" };
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: portrait ? `${s.fx * 100}% 50%` : "50% 50%", filter: s.grade }}>
      <OffthreadVideo src={staticFile(s.src)} startFrom={s.start ?? 0} playbackRate={s.rate ?? 1} volume={s.vol ?? 0.3} style={style} />
    </AbsoluteFill>
  );
};

const Caption: React.FC<{ text: string; len: number; portrait: boolean; bar: number }> = ({ text, len, portrait, bar }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  if (!text) return null;
  const o = interpolate(f, [2, 10, len - 10, len - 2], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y = interpolate(f, [2, 16], [10, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  return (
    <div style={{
      position: "absolute", left: portrait ? 70 : 0, right: portrait ? 70 : 0,
      top: portrait ? H * 0.70 : H - bar + bar * 0.5 - 26,
      textAlign: "center", fontFamily: inter, fontWeight: 500, fontSize: portrait ? 50 : 38, lineHeight: 1.3,
      color: IVORY, opacity: o, transform: `translateY(${y}px)`,
      textShadow: portrait ? "0 2px 18px rgba(0,0,0,.85), 0 0 4px rgba(0,0,0,.6)" : "none",
      maxWidth: portrait ? W - 140 : undefined,
    }}>{text}</div>
  );
};

const Stage: React.FC<{ label?: string; len: number; portrait: boolean; bar: number; at?: number }> = ({ label, len, portrait, bar, at = 0 }) => {
  const f = useCurrentFrame() - at;
  len -= at;
  const { height: H } = useVideoConfig();
  if (!label) return null;
  const o = interpolate(f, [4, 16, len - 10, len], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const w = interpolate(f, [4, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  return (
    <div style={{ position: "absolute", left: portrait ? 70 : 96, top: portrait ? H * 0.12 : bar * 0.5 - 16, opacity: o, display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ width: 46 * w, height: 2, background: GOLD }} />
      <div style={{ fontFamily: inter, fontWeight: 700, fontSize: portrait ? 32 : 26, letterSpacing: "0.32em", color: GOLD, textTransform: "uppercase", textShadow: portrait ? "0 2px 14px rgba(0,0,0,.95), 0 0 3px rgba(0,0,0,.8)" : "none" }}>{label}</div>
    </div>
  );
};

const EndCard: React.FC<{ portrait: boolean }> = ({ portrait }) => {
  const f = useCurrentFrame();
  const { width: W } = useVideoConfig();
  const bg = interpolate(f, [0, 30], [0, 1], { extrapolateRight: "clamp", easing: ease });
  const a = (d: number) => interpolate(f, [d, d + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const shine = interpolate(f, [40, 80], [-30, 130], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(201,162,39,${0.14 * bg}) 0%, rgba(11,61,46,${bg}) 55%, rgba(6,32,24,${bg}) 100%)`, alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: portrait ? 44 : 30, width: portrait ? W - 140 : W * 0.62, textAlign: "center" }}>
        <div style={{ position: "relative", opacity: a(14), transform: `translateY(${(1 - a(14)) * 16}px)` }}>
          <Img src={staticFile("vitalos-logo-horizontal-on-dark.png")} style={{ height: portrait ? 120 : 96 }} />
          <div style={{ marginTop: 18, fontFamily: inter, fontWeight: 700, fontSize: portrait ? 26 : 20, letterSpacing: "0.22em", textTransform: "uppercase", color: GOLD }}>Desenvolvimento da Vitalidade Organizacional</div>
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${shine - 12}%, rgba(255,240,200,.55) ${shine}%, transparent ${shine + 12}%)`, mixBlendMode: "screen", pointerEvents: "none" }} />
        </div>
        <div style={{ fontFamily: serif, fontWeight: 600, fontSize: portrait ? 54 : 44, lineHeight: 1.22, color: IVORY, opacity: a(30), transform: `translateY(${(1 - a(30)) * 14}px)` }}>
          Transformar indicadores de bem-estar em vetor de desenvolvimento humano, socioambiental e organizacional.
        </div>
        <div style={{ width: 90 * a(48), height: 2, background: GOLD }} />
        <div style={{ fontFamily: inter, fontWeight: 600, fontSize: portrait ? 34 : 26, color: SOFT, opacity: a(54) }}>Instituto Felicidade Para Todos</div>
        <div style={{ fontFamily: inter, fontWeight: 600, fontSize: portrait ? 34 : 24, color: GOLD, border: `2px dashed ${GOLD}`, borderRadius: 999, padding: "10px 30px", opacity: a(64) }}>[CANAL DE AGENDAMENTO]</div>
      </div>
      <div style={{ position: "absolute", bottom: portrait ? 130 : 40, fontFamily: inter, fontWeight: 500, fontSize: portrait ? 24 : 18, color: SOFT, opacity: 0.8 * a(70) }}>Imagens geradas por IA. Pessoas fictícias.</div>
    </AbsoluteFill>
  );
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "overlay", opacity: 0.16 }}>
      <svg width="100%" height="100%">
        <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 24} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="100%" height="100%" filter="url(#g)" />
      </svg>
    </AbsoluteFill>
  );
};

export const FilmVitalos: React.FC = () => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const portrait = H > W;
  const bar = portrait ? 0 : Math.round((H - W / 2.39) / 2); // 2.39:1
  const fadeIn = interpolate(f, [0, 18], [1, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SHOTS.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={s.len}>
          <Clip s={s} portrait={portrait} />
        </Sequence>
      ))}
      {/* vinheta cinematográfica */}
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,.42) 100%)" }} />
      {portrait && <AbsoluteFill style={{ pointerEvents: "none", background: "linear-gradient(180deg, rgba(0,0,0,.35) 0%, transparent 22%, transparent 58%, rgba(0,0,0,.55) 82%, rgba(0,0,0,.35) 100%)" }} />}
      <Grain />
      {/* letterbox 2.39:1 */}
      {!portrait && <>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: bar, background: "#000" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: bar, background: "#000" }} />
      </>}
      {SHOTS.map((s, i) => (
        <Sequence key={"t" + i} from={s.from} durationInFrames={s.len}>
          <Stage label={s.stage} len={s.len} portrait={portrait} bar={bar} at={s.stageFrom ?? 0} />
        </Sequence>
      ))}
      {SUBS.map(([a, b, t], i) => (
        <Sequence key={"s" + i} from={a - 6} durationInFrames={b - a + 18}>
          <Caption text={t} len={b - a + 18} portrait={portrait} bar={bar} />
        </Sequence>
      ))}
      <Sequence from={END_FROM} durationInFrames={TOTAL - END_FROM}>
        <EndCard portrait={portrait} />
      </Sequence>
      <AbsoluteFill style={{ background: "#000", opacity: fadeIn, pointerEvents: "none" }} />
      <Audio src={staticFile("musicfilm.wav")} volume={musicVol} />
      {VO.map((v, i) => (
        <Sequence key={"v" + i} from={v.at} durationInFrames={v.b - v.a}>
          <Audio src={staticFile("vo/voz.wav")} startFrom={v.a} endAt={v.b} volume={1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

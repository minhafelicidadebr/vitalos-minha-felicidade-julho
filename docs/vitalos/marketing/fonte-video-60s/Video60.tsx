import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";

const inter = loadInter("normal", { weights: ["600", "700"], subsets: ["latin"] }).fontFamily;
const serif = loadSerif("normal", { weights: ["600"], subsets: ["latin"] }).fontFamily;

// Marca (CLAUDE.md / src/styles.css do app)
const GREEN = "#0B3D2E", GOLD = "#C9A227", IVORY = "#F8F7F4", INK = "#1C2A24", SOFT = "#9CC5B0", MID = "#2F8A67";
const FPS = 30;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const T = (f: number, a: number, b: number) => interpolate(f / FPS, [a, b], [0, 1], { ...clamp, easing: ease });
const L = (f: number, a: number, b: number) => interpolate(f / FPS, [a, b], [0, 1], clamp);

// geometria: ponte horizontal (16:9) ou vertical (9:16)
const useGeo = () => {
  const { width: W, height: H } = useVideoConfig();
  const portrait = H > W;
  const UL = 0.36, UR = 0.64;
  const P = (u: number, v: number) =>
    portrait ? { x: W / 2 + v, y: H * 0.3 + u * H * 0.42 } : { x: u * W, y: H * 0.56 + v };
  return { W, H, portrait, UL, UR, P };
};

const PLANK_T = [18.4, 26.4, 34.4, 41.2];

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const { W, H, portrait, UL, UR, P } = useGeo();
  const a = P(UL, 0), b = P(UR, 0);
  const end = 1 - L(f, 46.8, 48.2) * 0.75; // escurece na etapa do registro
  const out = 1 - L(f, 52.6, 53.4);
  const push = 1 + 0.07 * L(f, 0, 47);
  const thread = T(f, 12.2, 17.6);
  const glow = 0.55 + 0.45 * Math.sin(f / 14);

  // silhueta do líder
  const walk = T(f, 41.6, 46.4);
  const u = f / FPS < 41.5 ? UL - 0.03 : interpolate(walk, [0, 1], [UL - 0.03, UR + 0.14]);
  const fig = P(u, 0);

  // notas (esquerda) convergindo
  const notes = Array.from({ length: 9 }, (_, i) => {
    const row = Math.floor(i / 3), col = i % 3;
    const home = P(0.1 + col * 0.07, -40 - row * 36);
    const target = P(0.2, -70);
    const p = T(f, 19, 25);
    return { x: interpolate(p, [0, 1], [home.x, target.x]), y: interpolate(p, [0, 1], [home.y, target.y]), p, c: [IVORY, SOFT, GOLD][i % 3] };
  });
  const cloud = L(f, 23, 25.5) * (1 - L(f, 26.2, 28));

  // quatro orbes
  const orbCols = [IVORY, SOFT, GOLD, MID];
  const orbs = orbCols.map((c, i) => {
    const x = portrait ? W * (0.16 + 0.68 * (i / 3)) : W * (0.28 + 0.44 * (i / 3));
    const y = portrait ? H * 0.66 : H * 0.3;
    const start = portrait ? P(0.2, -70) : P(0.2, -70);
    const p = T(f, 26.2 + i * 0.25, 29.2 + i * 0.25);
    return { c, x: interpolate(p, [0, 1], [start.x, x]), y: interpolate(p, [0, 1], [start.y, y]), p };
  });
  const orbOut = 1 - L(f, 33.4, 34.4);

  // cartão (etapa 3)
  const card = T(f, 34.6, 36.8) * (1 - L(f, 40.8, 41.6));
  const cp = portrait ? { x: W / 2 - 170, y: H * 0.66 } : { x: W * 0.69, y: H * 0.56 - 250 };

  // gap
  const gapRect = portrait
    ? { x: 0, y: a.y, w: W, h: b.y - a.y }
    : { x: a.x, y: a.y, w: b.x - a.x, h: H - a.y };
  const reveal = L(f, 4, 6.5);

  return (
    <div style={{ position: "absolute", inset: 0, scale: String(push), opacity: out }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <filter id="blur"><feGaussianBlur stdDeviation="10" /></filter>
          <filter id="blur2"><feGaussianBlur stdDeviation="4" /></filter>
          <linearGradient id="gapv" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#0B3D2E" stopOpacity="0" /><stop offset="60%" stopColor="#FFE9A8" stopOpacity="0.25" /><stop offset="100%" stopColor="#FFE9A8" stopOpacity="0.5" /></linearGradient>
          <linearGradient id="gaph" x1="0" x2="1" y1="0" y2="0"><stop offset="0%" stopColor="#FFE9A8" stopOpacity="0.45" /><stop offset="50%" stopColor="#0B3D2E" stopOpacity="0" /><stop offset="100%" stopColor="#FFE9A8" stopOpacity="0.45" /></linearGradient>
          <radialGradient id="og"><stop offset="0%" stopColor="#fff" stopOpacity="0.9" /><stop offset="100%" stopColor="#fff" stopOpacity="0" /></radialGradient>
        </defs>
        <g opacity={end}>
          {/* gap luminoso */}
          <rect x={gapRect.x} y={gapRect.y} width={gapRect.w} height={gapRect.h} fill={portrait ? "url(#gaph)" : "url(#gapv)"} opacity={(0.45 * glow + 0.25) * reveal} />
          {/* plataformas */}
          {portrait ? (
            <>
              <rect x={0} y={0} width={W} height={a.y} fill="#071F18" />
              <rect x={0} y={b.y} width={W} height={H - b.y} fill="#071F18" />
              <line x1={0} x2={W} y1={a.y} y2={a.y} stroke={GOLD} strokeOpacity={0.5} strokeWidth={3} />
              <line x1={0} x2={W} y1={b.y} y2={b.y} stroke={GOLD} strokeOpacity={0.5} strokeWidth={3} />
            </>
          ) : (
            <>
              <rect x={0} y={P(0, 0).y} width={a.x} height={H} fill="#071F18" />
              <rect x={b.x} y={P(0, 0).y} width={W - b.x} height={H} fill="#071F18" />
              <line x1={0} x2={a.x} y1={P(0, 0).y} y2={P(0, 0).y} stroke={GOLD} strokeOpacity={0.5} strokeWidth={3} />
              <line x1={b.x} x2={W} y1={P(0, 0).y} y2={P(0, 0).y} stroke={GOLD} strokeOpacity={0.5} strokeWidth={3} />
            </>
          )}
          {/* direita: cartões em branco */}
          {[0, 1, 2].map((i) => {
            const q = P(0.72 + i * 0.07, -26);
            return <rect key={i} x={q.x - 22} y={q.y - 28} width={44} height={28} rx={5} fill="none" stroke={SOFT} strokeOpacity={0.35} strokeDasharray="5 5" strokeWidth={2} />;
          })}
          {/* nota que vacila na borda (plano 4) */}
          {f / FPS > 7.8 && f / FPS < 13 && (
            <g opacity={L(f, 7.8, 8.6) * (1 - L(f, 12, 13))} transform={`translate(${P(UL - 0.01, -90).x} ${P(UL - 0.01, -90).y + Math.sin(f / 7) * 8}) rotate(${Math.sin(f / 9) * 14})`}>
              <rect x={-16} y={-12} width={32} height={24} rx={4} fill={GOLD} />
            </g>
          )}
          {/* fio e tábuas */}
          <line x1={a.x} y1={a.y} x2={interpolate(thread, [0, 1], [a.x, b.x])} y2={interpolate(thread, [0, 1], [a.y, b.y])} stroke={GOLD} strokeWidth={3} filter="url(#blur2)" />
          <line x1={a.x} y1={a.y} x2={interpolate(thread, [0, 1], [a.x, b.x])} y2={interpolate(thread, [0, 1], [a.y, b.y])} stroke="#FFF1C2" strokeWidth={2} />
          {PLANK_T.map((t0, i) => {
            const p = T(f, t0, t0 + 1.6);
            const s0 = i / 4, s1 = (i + 1) / 4;
            const p0 = { x: a.x + (b.x - a.x) * s0, y: a.y + (b.y - a.y) * s0 };
            const p1 = { x: a.x + (b.x - a.x) * s1, y: a.y + (b.y - a.y) * s1 };
            const th = 4 + 22 * p;
            const w = portrait ? th : Math.abs(p1.x - p0.x) - 6;
            const h = portrait ? Math.abs(p1.y - p0.y) - 6 : th;
            const cx = (p0.x + p1.x) / 2, cy = (p0.y + p1.y) / 2;
            return (
              <g key={i} opacity={p}>
                <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={5} fill={GOLD} filter="url(#blur)" opacity={0.7} />
                <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={5} fill={GOLD} />
              </g>
            );
          })}
          {/* notas e nuvem */}
          {notes.map((n, i) => (
            <rect key={i} x={n.x - 16 * (1 - n.p * 0.6)} y={n.y - 12 * (1 - n.p * 0.6)} width={32 * (1 - n.p * 0.6)} height={24 * (1 - n.p * 0.6)} rx={4} fill={n.c} opacity={0.9 * L(f, 0.8, 2.4) * (1 - cloud)} />
          ))}
          <circle cx={P(0.2, -70).x} cy={P(0.2, -70).y} r={90} fill="url(#og)" opacity={cloud * 0.8} />
          {/* orbes */}
          {orbs.map((o, i) => (
            <g key={i} opacity={o.p * orbOut}>
              <circle cx={o.x} cy={o.y} r={70} fill={o.c} opacity={0.35} filter="url(#blur)" />
              <circle cx={o.x} cy={o.y} r={portrait ? 22 : 24} fill={o.c} />
            </g>
          ))}
          {/* silhueta */}
          <g opacity={L(f, 0.5, 2) * (f / FPS < 41.5 ? (f / FPS < 4.5 ? 1 : 1) : 1)}>
            <circle cx={fig.x} cy={fig.y - 78} r={13} fill="#04100B" stroke={GOLD} strokeOpacity={0.6} strokeWidth={1.5} />
            <rect x={fig.x - 15} y={fig.y - 62} width={30} height={62} rx={12} fill="#04100B" stroke={GOLD} strokeOpacity={0.5} strokeWidth={1.5} />
          </g>
        </g>
      </svg>
      {/* cartão da etapa 3 */}
      <div style={{ position: "absolute", left: cp.x, top: cp.y, width: 340, padding: "18px 22px", borderRadius: 18, background: IVORY, color: INK, opacity: card, translate: `0 ${(1 - card) * 24}px`, boxShadow: "0 18px 50px rgba(0,0,0,.35)" }}>
        <div style={{ fontFamily: inter, fontWeight: 700, fontSize: 28 }}>Responsável</div>
        <div style={{ height: 8, borderRadius: 4, background: "#DAD8CF", margin: "10px 0 16px", width: "70%" }} />
        <div style={{ fontFamily: inter, fontWeight: 700, fontSize: 28 }}>Prazo</div>
        <div style={{ height: 8, borderRadius: 4, background: "#DAD8CF", margin: "10px 0 0", width: "45%" }} />
      </div>
    </div>
  );
};

const Labels: React.FC = () => {
  const f = useCurrentFrame();
  const { W, H, portrait } = useGeo();
  const names = ["Eu", "Nós", "Liderança", "Organização"];
  const o = L(f, 29, 30.4) * (1 - L(f, 33.4, 34.4));
  return (
    <>
      {names.map((n, i) => {
        const x = portrait ? W * (0.16 + 0.68 * (i / 3)) : W * (0.28 + 0.44 * (i / 3));
        const y = portrait ? H * 0.66 : H * 0.3;
        return <div key={n} style={{ position: "absolute", left: x - 150, width: 300, top: y + 52, textAlign: "center", fontFamily: inter, fontWeight: 700, fontSize: portrait ? 38 : 34, color: IVORY, opacity: o }}>{n}</div>;
      })}
    </>
  );
};

const Caption: React.FC<{ title: string; sub?: string; from: number; to: number; big?: boolean }> = ({ title, sub, from, to, big }) => {
  const f = useCurrentFrame();
  const { W, H, portrait } = useGeo();
  const o = T(f, from, from + 0.5) * (1 - L(f, to - 0.4, to));
  const ts = portrait ? (big ? 84 : 72) : big ? 76 : 62;
  return (
    <div style={{ position: "absolute", left: portrait ? 65 : W * 0.1, right: portrait ? 65 : W * 0.1, top: portrait ? 300 : undefined, bottom: portrait ? undefined : H * 0.14, textAlign: "center", opacity: o, translate: `0 ${(1 - o) * 20}px` }}>
      <div style={{ fontFamily: serif, fontWeight: 600, fontSize: ts, lineHeight: 1.12, color: IVORY, textShadow: "0 4px 30px rgba(0,0,0,.55)" }}>{title}</div>
      {sub && <div style={{ fontFamily: inter, fontWeight: 600, fontSize: portrait ? 40 : 34, color: SOFT, marginTop: 14, textShadow: "0 2px 18px rgba(0,0,0,.6)" }}>{sub}</div>}
    </div>
  );
};

const Tag: React.FC = () => {
  const f = useCurrentFrame();
  const { W, H, portrait } = useGeo();
  const o = T(f, 27, 28) * (1 - L(f, 33.4, 34.4));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: portrait ? H * 0.8 : H * 0.12, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ fontFamily: inter, fontWeight: 700, fontSize: portrait ? 36 : 30, color: GREEN, background: GOLD, borderRadius: 999, padding: "12px 30px" }}>Leitura experimental</div>
    </div>
  );
};

const Ledger: React.FC = () => {
  const f = useCurrentFrame();
  const { W, H, portrait } = useGeo();
  const o = T(f, 47.2, 48.6) * (1 - L(f, 52.4, 53.2));
  const cw = portrait ? 520 : 440, ch = portrait ? 190 : 200;
  const base = portrait ? { x: W / 2 - cw / 2, y: H * 0.38 } : { x: W / 2 - cw - 20, y: H * 0.3 };
  const second = portrait ? { x: base.x, y: base.y + ch + 30 } : { x: base.x + cw + 40, y: base.y };
  return (
    <>
      <div style={{ position: "absolute", left: base.x, top: base.y, width: cw, height: ch, borderRadius: 22, background: IVORY, color: INK, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontWeight: 700, fontSize: 44, opacity: o, translate: `0 ${(1 - o) * 30}px` }}>Registrado</div>
      <div style={{ position: "absolute", left: second.x, top: second.y, width: cw, height: ch, borderRadius: 22, border: `4px dashed ${GOLD}`, color: IVORY, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontWeight: 700, fontSize: 44, opacity: o * 0.95, translate: `0 ${(1 - o) * 30}px` }}>A avaliar</div>
    </>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const { W, H, portrait } = useGeo();
  const bg = L(f, 52.6, 53.6);
  const a = T(f, 53.6, 54.8), b = T(f, 55.4, 56.6), c = T(f, 57, 58);
  const s1 = portrait ? 66 : 58;
  return (
    <AbsoluteFill style={{ opacity: bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, #145a43 0%, ${GREEN} 60%, #072a20 100%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: H * (portrait ? 0.28 : 0.2), display: "flex", justifyContent: "center", opacity: a, scale: String(0.95 + 0.05 * a) }}>
        <Img src={staticFile("vitalos-logo-horizontal-on-dark.png")} style={{ width: portrait ? 640 : 620 }} />
      </div>
      <div style={{ position: "absolute", left: portrait ? 65 : W * 0.12, right: portrait ? 65 : W * 0.12, top: H * (portrait ? 0.4 : 0.42), textAlign: "center", fontFamily: serif, fontWeight: 600, fontSize: s1, lineHeight: 1.15, color: IVORY, opacity: b, translate: `0 ${(1 - b) * 20}px` }}>
        Qual seria o primeiro passo<br />na sua empresa?
        <div style={{ marginTop: 22, fontFamily: inter, fontWeight: 600, fontSize: portrait ? 42 : 36, color: SOFT }}>Agende uma conversa com o Instituto.</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: H * (portrait ? 0.62 : 0.7), display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: c }}>
        <div style={{ fontFamily: inter, fontWeight: 600, fontSize: portrait ? 40 : 34, color: GOLD, border: `3px dashed ${GOLD}`, borderRadius: 999, padding: "14px 34px" }}>[CANAL DE AGENDAMENTO]</div>
        <div style={{ fontFamily: inter, fontWeight: 600, fontSize: portrait ? 30 : 26, color: SOFT }}>Instituto Felicidade Para Todos</div>
      </div>
    </AbsoluteFill>
  );
};

const Grain: React.FC = () => {
  const { width: W, height: H } = useVideoConfig();
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.07, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch" /></filter>
      <rect width="100%" height="100%" filter="url(#n)" />
    </svg>
  );
};

const Scrim: React.FC = () => {
  const { portrait } = useGeo();
  return <AbsoluteFill style={{ background: portrait ? "linear-gradient(180deg, rgba(4,16,11,.7) 0%, rgba(4,16,11,0) 32%)" : "linear-gradient(0deg, rgba(4,16,11,.78) 0%, rgba(4,16,11,0) 38%)", pointerEvents: "none" }} />;
};

const Legal: React.FC = () => {
  const f = useCurrentFrame();
  const { H, portrait } = useGeo();
  return <div style={{ position: "absolute", left: 0, right: 0, top: portrait ? H * 0.8 + 90 : undefined, bottom: portrait ? undefined : H * 0.05, textAlign: "center", fontFamily: inter, fontWeight: 600, fontSize: 24, color: SOFT, opacity: 0.8 * L(f, 12, 13) }}>Imagens ilustrativas</div>;
};

export const Video60: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, #145a43 0%, ${GREEN} 55%, #072a20 100%)` }}>
    <Audio src={staticFile("music60.wav")} />
    <Scene />
    <Labels />
    <Tag />
    <Ledger />
    <Caption title="Sua equipe respondeu." from={0.2} to={2.4} />
    <Caption title="E agora?" from={2.9} to={4.0} big />
    <Caption title="Entre ouvir e agir, existe um vão." from={4.2} to={7.9} />
    <Caption title="Sem dono, sem prazo, sem volta." from={8.2} to={11.9} />
    <Caption title="Do ouvir ao agir." sub="VitalOS™ · Instituto Felicidade Para Todos" from={12.4} to={17.8} big />
    <Caption title="1 · Ouvir" sub="Só em conjunto. Nunca ranking de pessoas." from={18.3} to={25.8} />
    <Caption title="2 · Priorizar" sub="Eu · Nós · Liderança · Organização" from={26.3} to={33.8} />
    <Caption title="3 · Agir" sub="Responsável e prazo" from={34.3} to={40.8} />
    <Caption title="4 · Devolver" sub="De volta à equipe · Do ouvir ao agir." from={41.3} to={46.8} />
    <Caption title="Tudo registrado." sub="Efeito: ainda não avaliado." from={47.4} to={52.6} />
    <Scrim />
    <Legal />
    <EndCard />
    <Grain />
  </AbsoluteFill>
);

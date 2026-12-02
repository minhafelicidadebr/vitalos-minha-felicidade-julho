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
const inout = Easing.bezier(0.45, 0, 0.25, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const T = (s: number, a: number, b: number, e = ease) => interpolate(s, [a, b], [0, 1], { ...clamp, easing: e });
const Lin = (s: number, a: number, b: number) => interpolate(s, [a, b], [0, 1], clamp);
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

const PLANK_T = [18.4, 26.4, 34.4, 41.2];
const GAP = 0.9; // meia largura do vão (m)
const BZ0 = 7.6, PD = 0.46; // ponte: profundidade inicial e profundidade de cada tábua

// câmera: projeção pinhole sobre o piso, com dolly-in lento
const useCam = (s: number) => {
  const { width: W, height: H } = useVideoConfig();
  const portrait = H > W;
  const f = portrait ? W * 1.15 : W * 0.78;
  const hor = portrait ? H * 0.36 : H * 0.3;
  const cx = W / 2 + (portrait ? 0 : Math.sin(s / 9) * 10);
  const dolly = 2.6 * T(s, 0, 47, inout);
  const hc = 1.65 - 0.25 * T(s, 10, 18, inout); // grua desce levemente
  const side = portrait ? 2.5 : 3.3; // distância lateral de mesa e bancada
  const proj = (X: number, Y: number, Z: number) => {
    const z = Math.max(0.6, Z - dolly);
    return { x: cx + (f * X) / z, y: hor + (f * (hc - Y)) / z, s: f / z, z };
  };
  return { W, H, portrait, proj, hor, side };
};
const poly = (pts: { x: number; y: number }[]) => pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

// silhueta estilizada (sem rosto), altura h em px, base em (x,y)
const Figure: React.FC<{ x: number; y: number; h: number; o?: number; blur?: number; id: string; bob?: number }> = ({ x, y, h, o = 1, blur = 0, id, bob = 0 }) => {
  const k = h;
  const d = `M ${x - 0.13 * k} ${y - 0.8 * k} Q ${x} ${y - 0.86 * k} ${x + 0.13 * k} ${y - 0.8 * k} L ${x + 0.11 * k} ${y - 0.42 * k} L ${x + 0.09 * k} ${y} L ${x - 0.09 * k} ${y} L ${x - 0.11 * k} ${y - 0.42 * k} Z`;
  return (
    <g opacity={o} filter={blur > 0.2 ? `url(#fb-${id})` : undefined} transform={`translate(0 ${bob})`}>
      {blur > 0.2 && (
        <defs><filter id={`fb-${id}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={blur} /></filter></defs>
      )}
      <ellipse cx={x} cy={y - 0.92 * k} rx={0.065 * k} ry={0.078 * k} fill="#040D09" stroke={GOLD} strokeOpacity={0.45} strokeWidth={1.2} />
      <path d={d} fill="#040D09" stroke={GOLD} strokeOpacity={0.35} strokeWidth={1.2} />
    </g>
  );
};

// partículas determinísticas na luz do vão
const DUST = Array.from({ length: 70 }, (_, i) => {
  const r = (n: number) => { const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };
  return { X: (r(1) - 0.5) * 2.4, Z: 4 + r(2) * 18, Y0: r(3) * 3.2, sp: 0.05 + r(4) * 0.12, ph: r(5) * 6.28, sz: 0.012 + r(6) * 0.02 };
});

const World: React.FC = () => {
  const fr = useCurrentFrame();
  const s = fr / FPS;
  const { W, H, portrait, proj, hor, side } = useCam(s);
  const reveal = T(s, 3.8, 7);
  const pulse = 0.85 + 0.15 * Math.sin(s * 1.6);
  const final = T(s, 41.2, 44) * (1 - Lin(s, 46.5, 48));

  // piso: grade de lajes
  const grid: React.ReactNode[] = [];
  for (let X = -13; X <= 13; X += 1.6) {
    if (Math.abs(X) < GAP) continue;
    const a = proj(X, 0, 2.2), b = proj(X, 0, 46);
    grid.push(<line key={"x" + X} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={SOFT} strokeOpacity={0.07} strokeWidth={1} />);
  }
  for (let Z = 3; Z <= 44; Z += 1.8) {
    for (const sgn of [-1, 1]) {
      const a = proj(sgn * GAP, 0, Z), b = proj(sgn * 14, 0, Z);
      grid.push(<line key={"z" + Z + sgn} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={SOFT} strokeOpacity={0.07 * Math.max(0.2, 1 - Z / 44)} strokeWidth={1} />);
    }
  }
  const gN = [proj(-GAP, 0, 3.2), proj(GAP, 0, 3.2), proj(GAP, 0, 46), proj(-GAP, 0, 46)];
  const thread = T(s, 12.2, 17.6);
  const tA = proj(-GAP - 0.25, 0.01, BZ0 + 2 * PD), tB = proj(mix(-GAP - 0.25, GAP + 0.25, thread), 0.01, BZ0 + 2 * PD);

  // janelas no fundo
  const wins = [-9, -5.5, -2, 2, 5.5, 9].map((X, i) => {
    const a = proj(X - 1.2, 7.5, 46), b = proj(X + 1.2, 0.2, 46);
    return <rect key={i} x={a.x} y={a.y} width={b.x - a.x} height={b.y - a.y} fill="url(#win)" opacity={0.5 + 0.15 * Math.sin(s * 0.5 + i)} filter="url(#b18)" />;
  });

  // mesa (esquerda) e bancada (direita), com tampo a 0,75 m
  const top = (X: number, Z: number, w: number, d: number) => [proj(X - w / 2, 0.75, Z - d / 2), proj(X + w / 2, 0.75, Z - d / 2), proj(X + w / 2, 0.75, Z + d / 2), proj(X - w / 2, 0.75, Z + d / 2)];
  const TX = -side, TZ = 9.2, CX = side, CZ = 9.2;
  const tableTop = top(TX, TZ, 2.6, 1.5), counterTop = top(CX, CZ, 2.6, 1.1);

  // notas na mesa → sobem e se fundem em nuvem (etapa 1)
  const conv = T(s, 19, 24.5, inout);
  const cloud = Lin(s, 22.5, 25) * (1 - Lin(s, 26.2, 27.4));
  const cloudP = proj(TX, 1.9, TZ);
  const notes = Array.from({ length: 10 }, (_, i) => {
    const X = TX - 1 + (i % 5) * 0.5, Z = TZ - 0.4 + Math.floor(i / 5) * 0.7;
    const p0 = proj(X, 0.76, Z);
    const x = mix(p0.x, cloudP.x, conv), y = mix(p0.y, cloudP.y, conv) - Math.sin(conv * Math.PI) * 30;
    return { x, y, w: Math.max(3, p0.s * 0.22 * (1 - 0.7 * conv)), c: [IVORY, SOFT, GOLD][i % 3] };
  });

  // quatro orbes (etapa 2): saem da nuvem e se alinham sobre o vão
  const orbCols = [IVORY, SOFT, GOLD, MID];
  const orbs = orbCols.map((c, i) => {
    const p = T(s, 26.4 + i * 0.22, 29.4 + i * 0.22, inout);
    const tgt = proj((i - 1.5) * (portrait ? 1.2 : 1.35), portrait ? 1.9 : 1.75, BZ0 + 1.2);
    const x = mix(cloudP.x, tgt.x, p), y = mix(cloudP.y, tgt.y, p) - Math.sin(p * Math.PI) * 60;
    return { c, x, y, p, r: tgt.s * 0.13 };
  });
  const orbOut = 1 - Lin(s, 33.6, 34.6);

  // líder: espera na borda e atravessa (etapa 4)
  const walk = T(s, 41.8, 46.4, inout);
  const LX = mix(-GAP - 0.45, GAP + 1.6, walk), LZ = BZ0 + 2 * PD;
  const lp = proj(LX, 0, LZ);
  const bob = walk > 0 && walk < 1 ? -Math.abs(Math.sin(s * 9)) * lp.s * 0.02 : 0;

  // grupo à esquerda (escuta) e à direita (recebe)
  const leftG = [[TX - 1.5, TZ + 0.9], [TX - 0.4, TZ + 1.1], [TX + 0.8, TZ + 1.0], [TX + 1.6, TZ - 0.4]];
  const rightG = [[CX - 0.6, CZ + 0.9], [CX + 0.6, CZ + 1.0], [CX + 1.4, CZ + 0.2]];
  const rightIn = T(s, 41.5, 44);

  // raios volumétricos a partir do vão
  const near = proj(0, 0, 3.5), far = proj(0, 0, 30);
  const rayH = (portrait ? H * 0.55 : H * 0.62) * reveal;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="floor" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#0E3A2C" /><stop offset="100%" stopColor="#03100B" /></linearGradient>
        <linearGradient id="wall" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#06231A" /><stop offset="100%" stopColor="#145A43" /></linearGradient>
        <linearGradient id="win" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#FFE6A6" stopOpacity="0.05" /><stop offset="100%" stopColor="#FFE6A6" stopOpacity="0.45" /></linearGradient>
        <linearGradient id="gapg" x1="0" x2="0" y1="1" y2="0"><stop offset="0%" stopColor="#FFF1C9" stopOpacity="0.7" /><stop offset="55%" stopColor="#E9C766" stopOpacity="0.55" /><stop offset="100%" stopColor="#E9C766" stopOpacity="0.05" /></linearGradient>
        <linearGradient id="ray" x1="0" x2="0" y1="1" y2="0"><stop offset="0%" stopColor="#FFE9A8" stopOpacity="0.38" /><stop offset="100%" stopColor="#FFE9A8" stopOpacity="0" /></linearGradient>
        <radialGradient id="og"><stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" /><stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" /></radialGradient>
        <radialGradient id="gold"><stop offset="0%" stopColor="#FFE08A" stopOpacity="0.9" /><stop offset="100%" stopColor="#C9A227" stopOpacity="0" /></radialGradient>
        <filter id="b6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
        <filter id="b18" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18" /></filter>
        <filter id="b40" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40" /></filter>
      </defs>
      {/* parede e piso */}
      <rect x={0} y={0} width={W} height={hor + 2} fill="url(#wall)" />
      {wins}
      <rect x={0} y={hor} width={W} height={H - hor} fill="url(#floor)" />
      <g>{grid}</g>
      {/* vão luminoso */}
      <polygon points={poly(gN)} fill="url(#gapg)" opacity={(portrait ? 0.55 : 0.75) * reveal * pulse} />
      <polygon points={poly(gN)} fill="#FFE9A8" opacity={0.25 * reveal * pulse} filter="url(#b18)" />
      <line x1={gN[0].x} y1={gN[0].y} x2={gN[3].x} y2={gN[3].y} stroke={GOLD} strokeOpacity={0.7 * reveal} strokeWidth={2} />
      <line x1={gN[1].x} y1={gN[1].y} x2={gN[2].x} y2={gN[2].y} stroke={GOLD} strokeOpacity={0.7 * reveal} strokeWidth={2} />
      {/* raios volumétricos */}
      <g style={{ mixBlendMode: "screen" }} opacity={0.9 * (1 + final * 0.6)}>
        <polygon points={`${near.x - near.s * GAP},${near.y} ${near.x + near.s * GAP},${near.y} ${far.x + W * 0.09},${near.y - rayH} ${far.x - W * 0.09},${near.y - rayH}`} fill="url(#ray)" filter="url(#b40)" />
        <polygon points={`${near.x - near.s * 0.3},${near.y} ${near.x + near.s * 0.3},${near.y} ${far.x + W * 0.03},${near.y - rayH * 0.9} ${far.x - W * 0.03},${near.y - rayH * 0.9}`} fill="url(#ray)" filter="url(#b18)" opacity={0.7} />
      </g>
      {/* partículas */}
      <g style={{ mixBlendMode: "screen" }} opacity={reveal}>
        {DUST.map((d, i) => {
          const Y = (d.Y0 + s * d.sp) % 3.4;
          const p = proj(d.X + Math.sin(s * 0.3 + d.ph) * 0.15, Y, d.Z);
          const tw = 0.4 + 0.6 * Math.abs(Math.sin(s * 0.8 + d.ph));
          return <circle key={i} cx={p.x} cy={p.y} r={Math.max(0.6, p.s * d.sz)} fill="#FFF3CF" opacity={tw * 0.75 * (1 - Y / 3.6)} />;
        })}
      </g>
      {/* mesa e bancada */}
      <polygon points={poly(tableTop)} fill="#0C2A20" stroke={SOFT} strokeOpacity={0.25} />
      <polygon points={poly(counterTop)} fill="#0C2A20" stroke={SOFT} strokeOpacity={0.25} />
      {[0, 1, 2].map((i) => {
        const p = proj(CX - 0.8 + i * 0.8, 0.76, CZ);
        return <rect key={i} x={p.x - p.s * 0.18} y={p.y - p.s * 0.1} width={p.s * 0.36} height={p.s * 0.2} rx={3} fill="none" stroke={SOFT} strokeOpacity={0.45} strokeDasharray="4 4" />;
      })}
      {/* grupos (fora de foco) */}
      {leftG.map(([X, Z], i) => { const p = proj(X, 0, Z); return <Figure key={"l" + i} id={"l" + i} x={p.x} y={p.y} h={p.s * 1.7} blur={1.6} o={0.95} />; })}
      {rightG.map(([X, Z], i) => { const p = proj(X, 0, Z); return <Figure key={"r" + i} id={"r" + i} x={p.x} y={p.y} h={p.s * 1.7} blur={1.6} o={rightIn} />; })}
      {/* nota que vacila na borda */}
      {s > 7.6 && s < 13 && (() => {
        const p = proj(-GAP - 0.1, 0.02, BZ0 - 1);
        return <rect x={p.x - p.s * 0.12} y={p.y - p.s * 0.09} width={p.s * 0.24} height={p.s * 0.18} rx={3} fill={GOLD} opacity={Lin(s, 7.6, 8.4) * (1 - Lin(s, 12.2, 13))} transform={`rotate(${Math.sin(s * 3) * 12} ${p.x} ${p.y})`} />;
      })()}
      {/* notas → nuvem */}
      {notes.map((n, i) => <rect key={"n" + i} x={n.x - n.w / 2} y={n.y - n.w * 0.38} width={n.w} height={n.w * 0.76} rx={2} fill={n.c} opacity={(1 - cloud) * Lin(s, 0.6, 2)} />)}
      <circle cx={cloudP.x} cy={cloudP.y} r={cloudP.s * 0.55} fill="url(#og)" opacity={cloud * 0.85} />
      {/* fio e tábuas */}
      <line x1={tA.x} y1={tA.y} x2={tB.x} y2={tB.y} stroke="#FFF1C2" strokeWidth={2.5} opacity={thread > 0 ? 1 : 0} />
      <line x1={tA.x} y1={tA.y} x2={tB.x} y2={tB.y} stroke={GOLD} strokeWidth={8} opacity={thread > 0 ? 0.6 : 0} filter="url(#b6)" />
      {PLANK_T.map((t0, i) => {
        const p = T(s, t0, t0 + 1.6);
        if (p <= 0) return null;
        const z0 = BZ0 + i * PD, z1 = z0 + PD - 0.06;
        const x0 = -GAP - 0.25, x1 = mix(x0, GAP + 0.25, p);
        const q = [proj(x0, 0.02, z0), proj(x1, 0.02, z0), proj(x1, 0.02, z1), proj(x0, 0.02, z1)];
        const qf = [proj(x0, 0.02, z0), proj(x1, 0.02, z0), proj(x1, -0.09, z0), proj(x0, -0.09, z0)];
        return (
          <g key={i}>
            <polygon points={poly(q)} fill={GOLD} opacity={0.55} filter="url(#b6)" />
            <polygon points={poly(qf)} fill="#7A5F12" />
            <polygon points={poly(q)} fill={GOLD} />
            <polygon points={poly(q)} fill="#FFF1C2" opacity={0.25 * (1 - p) + 0.18 * final} />
          </g>
        );
      })}
      {/* orbes */}
      {orbs.map((o, i) => (
        <g key={"o" + i} opacity={o.p * orbOut}>
          <circle cx={o.x} cy={o.y} r={o.r * 3.2} fill={o.c} opacity={0.28} filter="url(#b18)" />
          <circle cx={o.x} cy={o.y} r={o.r} fill={o.c} />
        </g>
      ))}
      {/* líder (em foco) */}
      <Figure id="lead" x={lp.x} y={lp.y} h={lp.s * 1.72} o={Lin(s, 0.4, 1.6)} bob={bob} />
      {/* brilho do encontro */}
      <circle cx={proj(0, 0.6, BZ0 + 1).x} cy={proj(0, 0.6, BZ0 + 1).y} r={W * 0.25} fill="url(#gold)" opacity={0.35 * final} style={{ mixBlendMode: "screen" }} />
    </svg>
  );
};

// cartão da etapa 3, posicionado sobre a bancada
const CardStep3: React.FC = () => {
  const fr = useCurrentFrame();
  const s = fr / FPS;
  const { portrait, proj, side, W } = useCam(s);
  const o = T(s, 34.7, 36.6) * (1 - Lin(s, 40.6, 41.4));
  const p = proj(side, 1.9, 9.2);
  const w = portrait ? 360 : 330;
  return (
    <div style={{ position: "absolute", left: Math.min(W - w - 40, p.x - w / 2), top: p.y - 120, width: w, padding: "20px 24px", borderRadius: 18, background: IVORY, color: INK, opacity: o, translate: `0 ${(1 - o) * 26}px`, boxShadow: "0 24px 60px rgba(0,0,0,.45)" }}>
      <div style={{ fontFamily: inter, fontWeight: 700, fontSize: 28 }}>Responsável</div>
      <div style={{ height: 9, borderRadius: 5, background: "#DAD8CF", margin: "10px 0 18px", width: "70%" }} />
      <div style={{ fontFamily: inter, fontWeight: 700, fontSize: 28 }}>Prazo</div>
      <div style={{ height: 9, borderRadius: 5, background: "#DAD8CF", margin: "10px 0 0", width: "45%" }} />
    </div>
  );
};

const OrbLabels: React.FC = () => {
  const fr = useCurrentFrame();
  const s = fr / FPS;
  const { portrait, proj } = useCam(s);
  const o = Lin(s, 29.2, 30.4) * (1 - Lin(s, 33.6, 34.6));
  return (
    <>
      {["Eu", "Nós", "Liderança", "Organização"].map((n, i) => {
        const p = proj((i - 1.5) * (portrait ? 1.2 : 1.35), portrait ? 1.9 : 1.75, BZ0 + 1.2);
        return <div key={n} style={{ position: "absolute", left: p.x - 150, width: 300, top: p.y + p.s * 0.22, textAlign: "center", fontFamily: inter, fontWeight: 700, fontSize: portrait ? 30 : 32, color: IVORY, opacity: o, textShadow: "0 2px 14px rgba(0,0,0,.6)" }}>{n}</div>;
      })}
    </>
  );
};

// tipografia cinética: palavras sobem de dentro de uma máscara
const Kinetic: React.FC<{ text: string; from: number; to: number; size: number; font: string; color: string; weight?: number }> = ({ text, from, to, size, font, color, weight = 600 }) => {
  const fr = useCurrentFrame();
  const s = fr / FPS;
  const out = Lin(s, to - 0.45, to);
  return (
    <div style={{ fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.14, color, opacity: 1 - out, filter: `blur(${out * 6}px)` }}>
      {text.split(" ").map((w, i) => {
        const p = T(s, from + i * 0.07, from + i * 0.07 + 0.6);
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", paddingBottom: "0.08em" }}>
            <span style={{ display: "inline-block", translate: `0 ${(1 - p) * 105}%`, opacity: p }}>{w}&nbsp;</span>
          </span>
        );
      })}
    </div>
  );
};

const Caption: React.FC<{ title: string; sub?: string; from: number; to: number; big?: boolean }> = ({ title, sub, from, to, big }) => {
  const fr = useCurrentFrame();
  const s = fr / FPS;
  const { width: W, height: H } = useVideoConfig();
  const portrait = H > W;
  if (s < from - 0.1 || s > to + 0.1) return null;
  const ts = portrait ? (big ? 88 : 74) : big ? 80 : 64;
  return (
    <div style={{ position: "absolute", left: portrait ? 65 : W * 0.1, right: portrait ? 65 : W * 0.1, top: portrait ? 300 : undefined, bottom: portrait ? undefined : H * 0.11, textAlign: "center", textShadow: "0 4px 30px rgba(0,0,0,.6)" }}>
      <Kinetic text={title} from={from} to={to} size={ts} font={serif} color={IVORY} />
      {sub && <div style={{ marginTop: 14 }}><Kinetic text={sub} from={from + 0.35} to={to} size={portrait ? 40 : 34} font={inter} color={SOFT} /></div>}
    </div>
  );
};

const Tag: React.FC = () => {
  const fr = useCurrentFrame();
  const s = fr / FPS;
  const { width: W, height: H } = useVideoConfig();
  const portrait = H > W;
  const o = T(s, 27.2, 28.2) * (1 - Lin(s, 33.6, 34.6));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: portrait ? H * 0.74 : H * 0.08, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ fontFamily: inter, fontWeight: 700, fontSize: portrait ? 36 : 30, color: GREEN, background: GOLD, borderRadius: 999, padding: "12px 30px" }}>Leitura experimental</div>
    </div>
  );
};

const Ledger: React.FC = () => {
  const fr = useCurrentFrame();
  const s = fr / FPS;
  const { width: W, height: H } = useVideoConfig();
  const portrait = H > W;
  const o = T(s, 47.3, 48.7) * (1 - Lin(s, 52.4, 53.2));
  const cw = portrait ? 520 : 440, ch = portrait ? 190 : 200;
  const base = portrait ? { x: W / 2 - cw / 2, y: H * 0.38 } : { x: W / 2 - cw - 20, y: H * 0.28 };
  const second = portrait ? { x: base.x, y: base.y + ch + 30 } : { x: base.x + cw + 40, y: base.y };
  const p2 = T(s, 47.9, 49.3);
  return (
    <>
      <div style={{ position: "absolute", left: base.x, top: base.y, width: cw, height: ch, borderRadius: 22, background: IVORY, color: INK, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontWeight: 700, fontSize: 44, opacity: o, translate: `0 ${(1 - o) * 30}px`, boxShadow: "0 24px 60px rgba(0,0,0,.45)" }}>Registrado</div>
      <div style={{ position: "absolute", left: second.x, top: second.y, width: cw, height: ch, borderRadius: 22, border: `4px dashed ${GOLD}`, color: IVORY, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontWeight: 700, fontSize: 44, opacity: Math.min(o, p2), translate: `0 ${(1 - p2) * 30}px` }}>A avaliar</div>
    </>
  );
};

const EndCard: React.FC = () => {
  const fr = useCurrentFrame();
  const s = fr / FPS;
  const { width: W, height: H } = useVideoConfig();
  const portrait = H > W;
  const bg = Lin(s, 52.6, 53.6);
  const a = T(s, 53.6, 55), c = T(s, 57.2, 58.2);
  const shine = Lin(s, 54.0, 55.4);
  return (
    <AbsoluteFill style={{ opacity: bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 38%, #155c45 0%, ${GREEN} 58%, #06241B 100%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: H * (portrait ? 0.26 : 0.17), display: "flex", justifyContent: "center", opacity: a, scale: String(0.96 + 0.04 * a) }}>
        <div style={{ position: "relative", overflow: "hidden" }}>
          <Img src={staticFile("vitalos-logo-horizontal-on-dark.png")} style={{ width: portrait ? 640 : 620, display: "block" }} />
          <div style={{ position: "absolute", top: 0, bottom: 0, width: "30%", left: `${-40 + shine * 140}%`, background: "linear-gradient(100deg, transparent, rgba(255,240,200,.35), transparent)", mixBlendMode: "screen" }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: portrait ? 65 : W * 0.12, right: portrait ? 65 : W * 0.12, top: H * (portrait ? 0.4 : 0.42), textAlign: "center" }}>
        <Kinetic text="Qual seria o primeiro passo na sua empresa?" from={55.2} to={61} size={portrait ? 66 : 58} font={serif} color={IVORY} />
        <div style={{ marginTop: 20 }}><Kinetic text="Agende uma conversa com o Instituto." from={56.2} to={61} size={portrait ? 42 : 36} font={inter} color={SOFT} /></div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: H * (portrait ? 0.62 : 0.7), display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: c }}>
        <div style={{ fontFamily: inter, fontWeight: 600, fontSize: portrait ? 40 : 34, color: GOLD, border: `3px dashed ${GOLD}`, borderRadius: 999, padding: "14px 34px" }}>[CANAL DE AGENDAMENTO]</div>
        <div style={{ fontFamily: inter, fontWeight: 600, fontSize: portrait ? 30 : 26, color: SOFT }}>Instituto Felicidade Para Todos</div>
      </div>
    </AbsoluteFill>
  );
};

// foco seletivo: a cena desfoca quando o registro entra (rack focus)
const SceneLayer: React.FC = () => {
  const fr = useCurrentFrame();
  const s = fr / FPS;
  const blur = 7 * T(s, 46.8, 48.4) ;
  const dim = 1 - 0.55 * T(s, 46.8, 48.4);
  const intro = Lin(s, 0, 1.4);
  return (
    <AbsoluteFill style={{ filter: `blur(${blur}px) brightness(${dim * (0.25 + 0.75 * intro)})`, opacity: 1 - Lin(s, 52.6, 53.6) }}>
      <World />
      <CardStep3 />
      <OrbLabels />
    </AbsoluteFill>
  );
};

const Finish: React.FC = () => {
  const fr = useCurrentFrame();
  const s = fr / FPS;
  const { width: W, height: H } = useVideoConfig();
  const portrait = H > W;
  const leak = Math.max(Lin(s, 12.0, 12.8) * (1 - Lin(s, 13.2, 14.6)), Lin(s, 41.0, 41.8) * (1 - Lin(s, 42.4, 44)));
  return (
    <>
      <AbsoluteFill style={{ background: portrait ? "linear-gradient(180deg, rgba(3,12,9,.72) 0%, rgba(3,12,9,0) 30%)" : "linear-gradient(0deg, rgba(3,12,9,.8) 0%, rgba(3,12,9,0) 36%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${20 + 60 * Lin(s, 12, 14.6)}% 30%, rgba(255,214,140,.35) 0%, rgba(255,214,140,0) 45%)`, opacity: leak, mixBlendMode: "screen", pointerEvents: "none" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.08, mixBlendMode: "overlay", pointerEvents: "none" }}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={fr % 7} stitchTiles="stitch" /></filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </>
  );
};

const Legal: React.FC = () => {
  const fr = useCurrentFrame();
  const s = fr / FPS;
  const { width: W, height: H } = useVideoConfig();
  const portrait = H > W;
  return <div style={{ position: "absolute", left: 0, right: 0, top: portrait ? H * 0.8 : undefined, bottom: portrait ? undefined : H * 0.035, textAlign: "center", fontFamily: inter, fontWeight: 600, fontSize: portrait ? 26 : 22, color: SOFT, opacity: 0.75 * Lin(s, 12, 13) }}>Imagens ilustrativas</div>;
};

export const Video60v2: React.FC = () => (
  <AbsoluteFill style={{ background: "#03100B" }}>
    <Audio src={staticFile("music60v2.wav")} />
    <SceneLayer />
    <Finish />
    <Tag />
    <Ledger />
    <Caption title="Sua equipe respondeu." from={0.3} to={2.5} />
    <Caption title="E agora?" from={2.95} to={4.1} big />
    <Caption title="Entre ouvir e agir, existe um vão." from={4.3} to={8.0} />
    <Caption title="Sem dono, sem prazo, sem volta." from={8.2} to={12.0} />
    <Caption title="Do ouvir ao agir." sub="VitalOS™ · Instituto Felicidade Para Todos" from={12.5} to={18.0} big />
    <Caption title="1 · Ouvir" sub="Só em conjunto. Nunca ranking de pessoas." from={18.4} to={26.0} />
    <Caption title="2 · Priorizar" sub="Quatro olhares sobre a mesma equipe" from={26.4} to={34.0} />
    <Caption title="3 · Agir" sub="Cada ação com responsável e prazo" from={34.4} to={41.0} />
    <Caption title="4 · Devolver" sub="De volta à equipe. Do ouvir ao agir." from={41.4} to={46.9} />
    <Caption title="Tudo registrado." sub="Efeito: ainda não avaliado." from={47.4} to={52.6} />
    <Legal />
    <EndCard />
  </AbsoluteFill>
);

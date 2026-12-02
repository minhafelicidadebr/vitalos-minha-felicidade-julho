// Trilha original do filme hiper-realista (60 s). Síntese própria, sem amostras.
// Arco: 0–15 s frio (Si menor, piano esparso) → 15 s virada para Ré maior →
// 38 s crescendo de cordas → 46 s resolução → 53 s assinatura e fade.
import { writeFileSync } from "node:fs";
const sr = 44100, dur = 60, N = sr * dur;
const L = new Float32Array(N), R = new Float32Array(N);
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const add = (i, l, r) => { if (i >= 0 && i < N) { L[i] += l; R[i] += r; } };

// piano: harmônicos inarmônicos leves, ataque de martelo, decaimento duplo
function piano(t0, midi, amp, pan = 0, decay = 2.6) {
  const f = hz(midi), n0 = Math.floor(t0 * sr), len = Math.floor(sr * decay * 2.2);
  const hs = [[1, 1], [2.003, 0.45], [3.008, 0.22], [4.015, 0.12], [5.03, 0.06]];
  for (let k = 0; k < len; k++) {
    const t = k / sr;
    const env = Math.min(1, t / 0.004) * (0.6 * Math.exp(-t / (decay * 0.25)) + 0.4 * Math.exp(-t / decay));
    let v = 0; for (const [m, a] of hs) v += a * Math.sin(2 * Math.PI * f * m * t) * Math.exp(-t * m * 0.6);
    v *= env * amp;
    add(n0 + k, v * (1 - pan) * 0.7, v * (1 + pan) * 0.7);
  }
}
// cordas: dente-de-serra suave (8 harmônicos), vibrato lento, ataque/soltura longos
function strings(t0, t1, midis, amp, atk = 1.8, rel = 1.8) {
  const n0 = Math.floor(t0 * sr), n1 = Math.floor(t1 * sr), T = t1 - t0;
  for (let i = n0; i < n1 && i < N; i++) {
    const t = (i - n0) / sr;
    const env = Math.min(1, t / atk) * Math.min(1, (T - t) / rel);
    let l = 0, r = 0;
    midis.forEach((m, j) => {
      const f = hz(m) * (1 + 0.003 * Math.sin(2 * Math.PI * 5.2 * t + j));
      for (let h = 1; h <= 8; h++) {
        const a = 1 / (h * h * 0.6 + 0.4);
        l += a * Math.sin(2 * Math.PI * f * 0.999 * h * (i / sr) + j);
        r += a * Math.sin(2 * Math.PI * f * 1.001 * h * (i / sr) + j * 2);
      }
    });
    add(i, l * env * amp / midis.length, r * env * amp / midis.length);
  }
}
// pad grave senoidal
function pad(t0, t1, midis, amp) {
  const n0 = Math.floor(t0 * sr), n1 = Math.floor(t1 * sr), T = t1 - t0;
  for (let i = n0; i < n1 && i < N; i++) {
    const t = (i - n0) / sr, env = Math.min(1, t / 2) * Math.min(1, (T - t) / 2);
    let v = 0; for (const m of midis) v += Math.sin(2 * Math.PI * hz(m) * (i / sr));
    add(i, v * env * amp / midis.length, v * env * amp / midis.length);
  }
}
// pulso grave (tímpano suave) para o crescendo
function boom(t0, amp) {
  const n0 = Math.floor(t0 * sr);
  for (let k = 0; k < sr * 1.5; k++) {
    const t = k / sr, f = 55 * (1 + 0.6 * Math.exp(-t * 18));
    const v = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 3.2) * amp;
    add(n0 + k, v, v);
  }
}

// ── 0–15 s · frio: drone em Si, piano esparso e hesitante
pad(0, 16, [35, 42], 0.20);                        // B1 F#2
strings(1.5, 16, [59, 62], 0.05, 3, 2.5);          // B3 D4, quase inaudível
[[1.2, 71, -0.3], [3.6, 69, 0.2], [6.4, 66, -0.2], [9.0, 67, 0.3], [11.4, 66, -0.1], [13.2, 62, 0.1]]
  .forEach(([t, m, p]) => piano(t, m, 0.17, p, 3.2));

// ── 15–38 s · virada: Ré maior, arpejos de piano (D–A–Bm–G), 80 BPM, compasso 3 s
const bar = 3, prog = [[50, 57, 62, 66], [45, 52, 61, 64], [47, 54, 62, 66], [43, 50, 59, 62]];
for (let k = 0, t = 15; t < 46; k++, t += bar) {
  const c = prog[k % 4];
  const steps = [0, 1, 2, 3, 2, 1, 2, 3];
  steps.forEach((s, j) => piano(t + j * (bar / 8), c[s] + 12, 0.10 + (t > 30 ? 0.03 : 0), (j % 2 ? 0.25 : -0.25), 1.8));
  piano(t, c[0], 0.16, 0, 3);                       // baixo
  pad(t, t + bar + 0.8, [c[0] - 12, c[0]], 0.10);
}
strings(15, 38.5, [62, 66, 69], 0.06, 4, 2);       // cordas entram de mansinho

// ── 38–46 s · Evoluir: crescendo de cordas + pulsos
strings(37.5, 47.5, [50, 57, 62, 66, 69, 74], 0.20, 6, 1.5);
[38, 41, 43, 44.5, 45.3].forEach((t, k) => boom(t, 0.18 + k * 0.04));

// ── 46–53 s · resolução no terraço: acorde pleno de Ré maior
strings(46, 54.5, [38, 50, 57, 62, 66, 69, 74, 78], 0.22, 0.4, 3);
[[46.0, 74], [46.4, 78], [46.8, 81], [47.2, 86]].forEach(([t, m], j) => piano(t, m, 0.15, (j - 1.5) * 0.3, 3));
pad(46, 55, [26, 38], 0.18);

// ── 53–60 s · assinatura: lá → ré, cintilar, fade
piano(53.4, 69, 0.2, -0.1, 3); piano(53.9, 74, 0.22, 0.1, 4);
[0, 0.08, 0.16, 0.24].forEach((d, k) => piano(54.0 + d, 86 + k * 2, 0.035, k % 2 ? 0.5 : -0.5, 1.5));
strings(53.5, 59.8, [50, 57, 62, 66], 0.08, 1, 4);

// reverb de Schroeder (sala grande)
function reverb(x) {
  const combs = [1557, 1617, 1491, 1422].map((d) => ({ d, b: new Float32Array(d), i: 0 }));
  const aps = [225, 556].map((d) => ({ d, b: new Float32Array(d), i: 0 }));
  const y = new Float32Array(N);
  for (let n = 0; n < N; n++) {
    let s = 0;
    for (const c of combs) { const o = c.b[c.i]; c.b[c.i] = x[n] + o * 0.85; c.i = (c.i + 1) % c.d; s += o; }
    s /= 4;
    for (const a of aps) { const o = a.b[a.i]; const v = -0.5 * s + o; a.b[a.i] = s + 0.5 * o; a.i = (a.i + 1) % a.d; s = v; }
    y[n] = s;
  }
  return y;
}
const wl = reverb(L), wr = reverb(R);
for (let i = 0; i < N; i++) { L[i] = L[i] * 0.72 + wl[i] * 0.4; R[i] = R[i] * 0.72 + wr[i] * 0.4; }

let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const g = 0.85 / peak;
const b = Buffer.alloc(44 + N * 4);
b.write("RIFF", 0); b.writeUInt32LE(36 + N * 4, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  const t = i / sr, fade = Math.max(0, Math.min(1, (59.8 - t) / 1.2)) * Math.min(1, t / 0.5);
  b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g * fade)) * 32767), 44 + i * 4);
  b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g * fade)) * 32767), 46 + i * 4);
}
writeFileSync("public/musicfilm.wav", b);
console.log("musicfilm.wav ok");

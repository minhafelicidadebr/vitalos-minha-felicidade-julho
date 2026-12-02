// Trilha original de 60 s (síntese própria, sem amostras de terceiros).
// Ré maior, 72 BPM. Motivo de 4 notas (ré–fá#–lá–si): uma nota entra a cada tábua da ponte.
import { writeFileSync } from "node:fs";
const sr = 44100, dur = 60, N = sr * dur;
const L = new Float32Array(N), R = new Float32Array(N);
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const add = (i, l, r) => { if (i >= 0 && i < N) { L[i] += l; R[i] += r; } };

// nota tipo piano/sino: harmônicos com decaimento exponencial
function bell(t0, midi, amp, decay = 2.2, pan = 0) {
  const f = hz(midi), n0 = Math.floor(t0 * sr), len = Math.floor(sr * decay * 2.5);
  for (let k = 0; k < len; k++) {
    const t = k / sr, env = Math.min(1, t / 0.006) * Math.exp(-t / decay * 2);
    const v = (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t * 3) + 0.12 * Math.sin(6 * Math.PI * f * t) * Math.exp(-t * 5)) * env * amp;
    add(n0 + k, v * (1 - pan) * 0.7, v * (1 + pan) * 0.7);
  }
}
// pad: senoides com ataque/soltura lentos e leve chorus
function pad(t0, t1, midis, amp) {
  const n0 = Math.floor(t0 * sr), n1 = Math.floor(t1 * sr);
  for (let i = n0; i < n1 && i < N; i++) {
    const t = (i - n0) / sr, T = (n1 - n0) / sr;
    const env = Math.min(1, t / 1.5) * Math.min(1, (T - t) / 1.5);
    let l = 0, r = 0;
    for (const m of midis) { const f = hz(m); l += Math.sin(2 * Math.PI * f * 0.998 * (i / sr)); r += Math.sin(2 * Math.PI * f * 1.002 * (i / sr)); }
    add(i, l * env * amp / midis.length, r * env * amp / midis.length);
  }
}
// murmúrio: ruído filtrado modulado (abertura)
let lp = 0, seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 * 2 - 1; };
for (let i = 0; i < 2.5 * sr; i++) {
  const t = i / sr; lp += 0.04 * (rnd() - lp);
  const mod = 0.5 + 0.5 * Math.sin(t * 7.3) * Math.sin(t * 2.1 + 1);
  const env = Math.min(1, t / 0.6) * Math.min(1, (2.5 - t) / 0.4);
  add(i, lp * mod * env * 0.9, lp * mod * env * 0.8);
}
// drone grave e suspensão
pad(0, 12.6, [38, 45], 0.22);            // D2 A2
pad(4, 12.6, [50, 52, 57], 0.16);        // Dsus2 (D3 E3 A3)
bell(3.0, 74, 0.12, 2.5, -0.3);          // "E agora?" com eco
[0.35, 0.7, 1.05].forEach((d, k) => bell(3.0 + d, 74, 0.12 * Math.pow(0.5, k + 1), 2.5, k % 2 ? 0.4 : -0.4));

// progressão D – Bm – G – A em compassos de 3,33 s (72 BPM, 4/4)
const bar = 60 / 72 * 4, chords = [[50, 54, 57], [47, 50, 54], [43, 47, 50], [45, 49, 52]];
for (let k = 0, t = 12.2; t < 41.2; k++, t += bar) pad(t, Math.min(t + bar + 0.6, 41.6), chords[k % 4], 0.2);
// motivo: notas entram em 12,2 / 18,4 / 26,4 / 34,4; cada nota já entrada repete a cada compasso
const motif = [62, 66, 69, 71], entries = [12.2, 18.4, 26.4, 34.4];
for (let t = 12.2; t < 41.0; t += bar) {
  motif.forEach((m, j) => { if (t + 0.01 >= entries[j]) bell(t + j * (60 / 72) * 0.5, m, 0.16, 1.8, (j - 1.5) * 0.25); });
}
// 41,2: motivo completo e resolução em ré maior (pico suave)
motif.forEach((m, j) => bell(41.2 + j * 0.42, m + 12 * (j === 3 ? 0 : 0), 0.22, 2.4, (j - 1.5) * 0.3));
pad(42.6, 47.4, [38, 50, 54, 57, 62], 0.28);
bell(42.9, 74, 0.12, 3, 0.2); bell(43.0, 78, 0.08, 3, -0.2);
// 47–53: só piano, quase nu
[[47.4, 62], [49.0, 66], [50.6, 64], [52.0, 62]].forEach(([t, m]) => bell(t, m, 0.13, 2.6));
pad(47.2, 53.4, [38], 0.08);
// 53,6: assinatura sonora (lá → ré) com brilho
bell(53.6, 69, 0.18, 2.4); bell(54.1, 74, 0.2, 3.0);
[0, 0.07, 0.14, 0.21].forEach((d, k) => bell(54.15 + d, 86 + k * 2, 0.03, 1.2, k % 2 ? 0.5 : -0.5));
pad(54.0, 59.7, [38, 50, 54, 57], 0.14);

// eco simples (reverb pobre) + normalização + fade final
const D = Math.floor(0.29 * sr);
for (let i = D; i < N; i++) { L[i] += R[i - D] * 0.22; R[i] += L[i - D] * 0.22; }
let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const g = 0.85 / peak;
const b = Buffer.alloc(44 + N * 4);
b.write("RIFF", 0); b.writeUInt32LE(36 + N * 4, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  const t = i / sr, fade = Math.min(1, (59.7 - t) / 0.4) > 0 ? Math.min(1, (59.7 - t) / 0.4) : 0;
  b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g * fade)) * 32767), 44 + i * 4);
  b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g * fade)) * 32767), 46 + i * 4);
}
writeFileSync("public/music60.wav", b);
console.log("music60.wav ok");

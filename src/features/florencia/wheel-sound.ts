// A mesma parábola de desaceleração da transição CSS. A primeira divisória fica a meio setor.
export const duration = 1.65;
export function tickTimes(sectors: number) {
  return Array.from(
    { length: sectors },
    (_, i) => duration * (1 - Math.sqrt(1 - (i + 0.5) / sectors)),
  );
}
export function wheelSamples(sectors: number, rate: number, reduced = false) {
  const samples = new Float32Array(Math.ceil(rate * (reduced ? 0.09 : duration + 0.1)));
  function tap(time: number, pitch: number, level: number) {
    const start = Math.round(time * rate);
    for (let j = 0; j < rate * 0.056 && start + j < samples.length; j++) {
      const t = j / rate,
        phase = 2 * Math.PI * pitch * t;
      samples[start + j] +=
        level *
        (1 - Math.exp(-t * 5200)) *
        (Math.exp(-t * 138) * (Math.sin(phase) + 0.46 * Math.sin(phase * 2.43)) +
          0.34 * Math.exp(-t * 66) * Math.sin(phase * 0.42));
    }
  }
  if (!reduced)
    tickTimes(sectors).forEach((time, i) => {
      tap(time, 920 + (i % 3) * 31, 0.14);
      tap(time + 0.008, 1440, 0.045);
    });
  tap(reduced ? 0 : duration, 635, 0.19);
  return samples;
}

// Motivo em ré maior. A conclusão das três trilhas resolve na oitava.
export function awardSamples(rate: number, complete: boolean) {
  const notes = complete ? [587.33, 739.99, 880, 1174.66] : [587.33, 880];
  const samples = new Float32Array(Math.ceil(rate * (0.48 + (notes.length - 1) * 0.125)));
  notes.forEach((pitch, i) => {
    const offset = Math.round(i * 0.125 * rate);
    for (let j = 0; j < 0.48 * rate; j++) {
      const t = j / rate,
        phase = 2 * Math.PI * pitch * t;
      const envelope = Math.min(1, t / 0.006) * Math.exp(-12 * t) * Math.min(1, (0.48 - t) / 0.04);
      samples[offset + j] += 0.086 * envelope * (Math.sin(phase) + 0.19 * Math.sin(2.01 * phase));
    }
  });
  return samples;
}

import { useEffect, useRef, useState } from "react";
import { awardSamples, wheelSamples } from "./wheel-sound";

export function useWheelSound(initiallyEnabled = true) {
  const context = useRef<AudioContext | null>(null);
  const source = useRef<AudioBufferSourceNode | null>(null);
  const [enabled, setEnabled] = useState(initiallyEnabled);
  function stop() {
    source.current?.stop();
    source.current = null;
  }
  useEffect(
    () => () => {
      stop();
      void context.current?.close().catch(() => {});
      context.current = null;
    },
    [],
  );
  function play(sectors: number | "badge" | "complete") {
    if (!enabled || typeof AudioContext === "undefined") return;
    try {
      stop();
      const ctx = (context.current ??= new AudioContext());
      if (ctx.state === "suspended") void ctx.resume().catch(() => {});
      const samples =
        typeof sectors === "string"
          ? awardSamples(ctx.sampleRate, sectors === "complete")
          : wheelSamples(
              sectors,
              ctx.sampleRate,
              window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
            );
      const buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate);
      buffer.getChannelData(0).set(samples);
      const node = ctx.createBufferSource();
      node.buffer = buffer;
      node.connect(ctx.destination);
      node.start();
      source.current = node;
    } catch {
      stop();
    }
  }
  return {
    enabled,
    play,
    toggle() {
      stop();
      setEnabled((v) => !v);
    },
  };
}

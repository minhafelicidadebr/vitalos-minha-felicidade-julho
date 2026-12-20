import { Compass } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { duration } from "./wheel-sound";

export function WheelFace({
  labels,
  wheel,
  angle,
}: {
  labels: readonly ReactNode[];
  wheel: string;
  angle: number;
}) {
  const arc = 360 / labels.length;
  return (
    <div
      aria-hidden="true"
      className="aft-rim"
      style={{ "--sector": arc + "deg", "--spin-time": duration + "s" } as CSSProperties}
    >
      <div
        className="aft-face"
        style={{
          background: "conic-gradient(" + wheel + ")",
          transform: `rotate(${angle}deg)`,
        }}
      >
        {labels.map((label, n) => {
          const offset = (n + 0.5) * arc;
          return (
            <span
              className="aft-orbit"
              key={n}
              style={{ transform: `rotate(${offset}deg) translateY(-66px)` }}
            >
              <span style={{ transform: `rotate(${-angle - offset}deg)` }}>{label}</span>
            </span>
          );
        })}
      </div>
      <span className="aft-hub">
        <Compass size={32} />
      </span>
      <svg className="aft-pin" width="26" height="32" viewBox="0 0 26 32">
        <path d="M2 2H24L13 29Z" fill="#123d32" stroke="#ffe4a0" strokeWidth="2" />
      </svg>
    </div>
  );
}

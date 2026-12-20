import { useState } from "react";
import { cinePlayer } from "@/domain/cine-player";

// Cross-origin iframe load cannot confirm playback. Retry only on explicit request.
export function TedPlayer({
  src,
  title,
  embeddedMap,
  onSkip,
}: {
  src: string;
  title: string;
  embeddedMap?: boolean;
  onSkip?: () => void;
}) {
  const [attempt, retry] = useState(0);
  return (
    <>
      <iframe
        key={src + ":" + attempt}
        className="aspect-video w-full rounded-xl bg-black"
        src={src}
        title={title}
        allow="fullscreen; encrypted-media; picture-in-picture"
        allowFullScreen
        referrerPolicy={embeddedMap ? "strict-origin-when-cross-origin" : "no-referrer"}
      />
      <div className="flex flex-wrap items-center gap-x-4 text-sm">
        <button
          type="button"
          className="min-h-11 font-semibold underline focus-visible:ring-2"
          onClick={() => retry((n) => n + 1)}
        >
          {cinePlayer.retry}
        </button>
        {onSkip && (
          <button
            type="button"
            className="min-h-11 font-semibold underline focus-visible:ring-2"
            onClick={onSkip}
          >
            {cinePlayer.skip}
          </button>
        )}
        <span role="status" className="sr-only" aria-atomic="true">
          {attempt > 0 && `${cinePlayer.retrying} (${attempt})`}
        </span>
      </div>
    </>
  );
}

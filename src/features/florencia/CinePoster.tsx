import { useState } from "react";
import type { Film } from "./cine-search";
import { stills } from "./cine-stills";
import { coverUrl } from "./discoveries";
export function posterUrl(film: Film, covers: Readonly<Record<string, string>>) {
  return film.lab ? coverUrl(film.lab) : covers[film.id];
}
const art = Object.values(stills);
export function Poster({ film, url }: { film: Film; url?: string }) {
  const [broken, setBroken] = useState(false);
  return (
    <span
      className="relative block aspect-video overflow-hidden bg-[#07352e] bg-cover bg-center"
      style={{
        backgroundImage: `url("${stills[film.id] ?? art[(Number(film.id.slice(-3)) - 1) % art.length]}")`,
      }}
    >
      {url && !broken ? (
        <img
          src={url}
          loading="lazy"
          referrerPolicy="no-referrer"
          alt=""
          onError={() => setBroken(true)}
          className="absolute inset-0 size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
        />
      ) : (
        <span className="absolute right-2 top-2 rounded bg-black/75 px-2 py-1 text-[10px] text-white">
          Arte da Academia
        </span>
      )}
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 to-transparent px-3 pb-2 pt-7 text-xs font-semibold tracking-wide text-amber-200">
        {film.id} · {film.labels[0]}
      </span>
    </span>
  );
}

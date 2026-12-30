"use client";

import { dictionaries } from "@/content/dictionary";
import type { Lang } from "@/lib/i18n";
import { setMotion, useCalm, useReduced } from "@/lib/motion";
import { setSound, toggleSound, useSound, useSoundAsked } from "@/lib/sound";

export function SoundButton({ lang, className }: { lang: Lang; className?: string }) {
  const d = dictionaries[lang];
  const sound = useSound();
  return (
    <button type="button" className={className} onClick={toggleSound} aria-pressed={sound} aria-label={d.sound} title={sound ? d.soundOn : d.soundOff}>
      <svg viewBox="0 0 14 12" width="28" height="24" shapeRendering="crispEdges" fill="currentColor" aria-hidden>
        <path d="M0 4h3v4H0zM3 3h1v6H3zM4 2h1v8H4zM5 1h1v10H5z" />
        <path d={sound ? "M8 4h1v4H8zM10 2h1v8h-1zM12 1h1v10h-1z" : "M8 4h1v1H8zM9 5h1v2H9zM8 7h1v1H8zM10 4h1v1h-1zM10 7h1v1h-1z"} />
      </svg>
    </button>
  );
}

/** Only for devices that ask for less movement. Everybody else has nothing to choose. */
export function MotionButton({ lang, className }: { lang: Lang; className?: string }) {
  const d = dictionaries[lang];
  const reduced = useReduced();
  const calm = useCalm();
  if (!reduced) return null;
  return <button type="button" className={className} aria-pressed={!calm} onClick={() => setMotion(calm)}>{calm ? d.motionOff : d.motionOn}</button>;
}

/** Asks once. A browser only plays sound after a tap, and nobody likes a surprise at work. */
export function SoundAsk({ lang }: { lang: Lang }) {
  const asked = useSoundAsked();
  const calm = useCalm();
  const d = dictionaries[lang].soundAsk;
  if (asked) return null;
  return (
    <div className="soundask" role="group" aria-label={d.title}>
      <h2>{d.title}</h2>
      <p>{d.text}{calm && ` ${d.still}`}</p>
      <p className="actions">
        <button type="button" className="btn red" onClick={() => {
          setSound(true);
          if (calm) setMotion(true);
        }}>{d.yes}</button>
        <button type="button" className="btn" onClick={() => setSound(false)}>{d.no}</button>
      </p>
    </div>
  );
}

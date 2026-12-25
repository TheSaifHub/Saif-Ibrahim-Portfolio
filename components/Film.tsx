"use client";
import { useEffect, useRef, useState } from "react";
import { LITE, whenCalm } from "@/lib/motion";
import { takeTurns } from "@/lib/turns";

type Props = { src: string; poster: string; label: string; /** Puts the film in a handset. The handset takes the film's 4:5 shape, so the captions are never cut. */ phone?: boolean };

/** A project video. Plays silently while on screen, and restarts with sound when asked. */
export default function Film({ src, poster, label, phone = false }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const ask = useRef(() => {});
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(false);

  useEffect(() => {
    const v = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) stopped.current = true;
    const lite = matchMedia(LITE).matches;
    let cancel = () => {};
    // On phones the film starts when scrolling pauses, and not while its handset is still growing.
    const wait = () => {
      cancel = whenCalm(() => {
        if (stopped.current) return;
        if (!lite || v.getBoundingClientRect().width >= v.offsetWidth * 0.85) { v.play().catch(() => {}); return; }
        addEventListener("scroll", wait, { once: true, passive: true });
        cancel = () => removeEventListener("scroll", wait);
      });
    };
    const turn = takeTurns(v, (on) => {
      cancel();
      if (!on) v.pause();
      else wait();
    }, 0.45);
    ask.current = turn.ask;
    return () => { ask.current = () => {}; cancel(); turn.leave(); };
  }, []);

  const withSound = () => {
    const v = ref.current!;
    stopped.current = false;
    v.muted = false;
    v.currentTime = 0;
    v.loop = false;
    setSound(true);
    ask.current();
    v.play().catch(() => {});
  };
  const toggle = () => {
    const v = ref.current!;
    stopped.current = !v.paused;
    if (v.paused) { ask.current(); v.play().catch(() => {}); }
    else v.pause();
  };

  return (
    <figure className={phone ? "film phone" : "film"}>
      <video
        ref={ref} poster={poster} muted loop playsInline preload="none" controls={sound} aria-label={label}
        width={864} height={1080} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      >
        <source src={src} type="video/mp4" />
      </video>
      <div className="film-keys">
        <button type="button" onClick={withSound}>{sound ? "Play from the start" : "Play with sound"}</button>
        <button type="button" onClick={toggle}>{playing ? "Pause" : "Play"}</button>
      </div>
    </figure>
  );
}

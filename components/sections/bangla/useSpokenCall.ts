"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { sampleVoice } from "@/lib/data/bangla-copy";
import { createCallPlayer } from "./callPlayer";

/** The sample call out loud. With a `section` the page follows the voice. */
export function useSpokenCall(section?: RefObject<HTMLElement | null>, talk?: readonly [number, number]) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const player = useRef<ReturnType<typeof createCallPlayer> | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!audio.current) return;
    const place = section?.current && talk ? { section: section.current, talk } : null;
    const made = createCallPlayer(audio.current, place, setPlaying);
    player.current = made;
    return () => {
      player.current = null;
      made.destroy();
    };
  }, [section, talk]);

  return {
    audio,
    playing,
    toggle: () => player.current?.toggle(),
    paused: () => player.current?.paused(),
    src: sampleVoice.src,
  };
}

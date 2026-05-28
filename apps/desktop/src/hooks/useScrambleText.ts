import { useEffect, useState } from "react";

import { useReducedMotion } from "./useReducedMotion";

const GLYPHS = "█▓▒░01アイウエオカキクケコサシスセソ";

/** Brief decode scramble when telemetry text changes (running states). */
export function useScrambleText(target: string, active: boolean): string {
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (!active || reduced) {
      setDisplay(target);
      return;
    }

    let frame = 0;
    const maxFrames = 14;
    const id = window.setInterval(() => {
      frame += 1;
      if (frame >= maxFrames) {
        setDisplay(target);
        clearInterval(id);
        return;
      }
      const progress = frame / maxFrames;
      const scrambled = target
        .split("")
        .map((ch, i) => {
          if (ch === " " || ch === "·" || ch === "/" || ch === ":") return ch;
          if (i / target.length < progress) return ch;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)] ?? ch;
        })
        .join("");
      setDisplay(scrambled);
    }, 32);

    return () => clearInterval(id);
  }, [active, reduced, target]);

  return display;
}

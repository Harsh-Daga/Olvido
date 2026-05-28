import { useEffect } from "react";

import { setParallaxState } from "../lib/parallaxState";
import { useReducedMotion } from "./useReducedMotion";

/** Pointer parallax via CSS variables — no React state on mousemove (N11). */
export function useParallaxVars(): void {
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = document.documentElement;

    if (reduced) {
      setParallaxState(0, 0);
      root.style.setProperty("--olvido-px", "0");
      root.style.setProperty("--olvido-py", "0");
      return;
    }

    let raf = 0;
    let nx = 0;
    let ny = 0;

    const flush = (): void => {
      raf = 0;
      setParallaxState(nx, ny);
      root.style.setProperty("--olvido-px", nx.toFixed(4));
      root.style.setProperty("--olvido-py", ny.toFixed(4));
    };

    const onMove = (event: MouseEvent): void => {
      nx = (event.clientX / window.innerWidth - 0.5) * 2;
      ny = (event.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) {
        raf = requestAnimationFrame(flush);
      }
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      if (raf) {
        cancelAnimationFrame(raf);
      }
    };
  }, [reduced]);
}

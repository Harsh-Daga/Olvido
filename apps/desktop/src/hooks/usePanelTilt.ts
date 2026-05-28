import { useCallback, useRef, type MouseEvent, type RefObject } from "react";

import { useReducedMotion } from "./useReducedMotion";

export interface PanelTilt {
  rotateX: number;
  rotateY: number;
}

const IDLE_TILT: PanelTilt = { rotateX: 0, rotateY: 0 };

/** Subtle 3D HUD tilt — DOM transform only, no React state per mousemove (N11). */
export function usePanelTilt(): {
  panelRef: RefObject<HTMLDivElement>;
  onMove: (event: MouseEvent<HTMLElement>) => void;
  onLeave: () => void;
} {
  const reduced = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);
  const pendingRef = useRef<PanelTilt>(IDLE_TILT);

  const applyTilt = useCallback((tilt: PanelTilt) => {
    const el = panelRef.current;
    if (!el) return;
    el.style.transform = `perspective(900px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`;
  }, []);

  const onMove = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      if (reduced) return;
      const rect = event.currentTarget.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      pendingRef.current = {
        rotateY: x * 8,
        rotateX: -y * 6,
      };
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = 0;
          applyTilt(pendingRef.current);
        });
      }
    },
    [applyTilt, reduced],
  );

  const onLeave = useCallback(() => {
    pendingRef.current = IDLE_TILT;
    applyTilt(IDLE_TILT);
  }, [applyTilt]);

  return { panelRef, onMove, onLeave };
}

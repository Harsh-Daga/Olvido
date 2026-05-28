import { m } from "./motion";
import type { ReactNode } from "react";

import { usePanelTilt } from "../hooks/usePanelTilt";

interface HudPanelProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function HudPanel({ children, className = "", delay = 0 }: HudPanelProps) {
  const { panelRef, onMove, onLeave } = usePanelTilt();

  return (
    <m.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      <div
        ref={panelRef}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{ transformStyle: "preserve-3d" }}
        className="relative overflow-hidden rounded-xl border border-[var(--olvido-border)] bg-[var(--olvido-panel)]/95 p-4 shadow-[0_0_40px_rgba(45,212,191,0.08)] transition-[box-shadow,border-color] duration-200 ease-out"
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--olvido-cyan)] to-transparent opacity-60"
          aria-hidden
        />
        {children}
      </div>
    </m.div>
  );
}

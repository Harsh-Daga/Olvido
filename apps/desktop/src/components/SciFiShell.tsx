import type { ReactNode } from "react";

import { useParallaxVars } from "../hooks/useParallaxVars";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { InstrumentChrome } from "./InstrumentChrome";
import { OrbitalRings } from "./OrbitalRings";
import { SignalField } from "./SignalField";

interface SciFiShellProps {
  children: ReactNode;
}

export function SciFiShell({ children }: SciFiShellProps) {
  useParallaxVars();
  const reduced = useReducedMotion();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--olvido-void)] text-[var(--olvido-text)]">
      <div className="olvido-fx-grain pointer-events-none absolute inset-0 z-[1] opacity-[0.07]" aria-hidden />
      <div className="olvido-fx-scanlines pointer-events-none absolute inset-0 z-[2] opacity-[0.04]" aria-hidden />
      <div className="olvido-fx-vignette pointer-events-none absolute inset-0 z-[3]" aria-hidden />

      <SignalField />
      <OrbitalRings />

      {!reduced && (
        <>
          <div
            className="olvido-parallax-blob-a pointer-events-none absolute -left-1/4 top-0 h-[70vh] w-[80vw] rounded-full bg-[radial-gradient(circle,rgba(45,212,191,0.22)_0%,transparent_72%)]"
            aria-hidden
          />
          <div
            className="olvido-parallax-blob-b pointer-events-none absolute -right-1/4 bottom-0 h-[60vh] w-[70vw] rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.14)_0%,transparent_68%)]"
            aria-hidden
          />
        </>
      )}

      <div
        className="olvido-parallax-grid pointer-events-none absolute inset-0 z-[6] opacity-30"
        aria-hidden
      />

      <InstrumentChrome />

      <div className="relative z-10">{children}</div>
    </div>
  );
}

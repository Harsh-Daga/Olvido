import type { ReactNode } from "react";

interface ShimmerTextProps {
  children: ReactNode;
  className?: string;
}

/** Gradient headline with slow phosphor sweep (CSS-only). */
export function ShimmerText({ children, className = "" }: ShimmerTextProps) {
  return (
    <span className={`olvido-shimmer-text ${className}`}>{children}</span>
  );
}

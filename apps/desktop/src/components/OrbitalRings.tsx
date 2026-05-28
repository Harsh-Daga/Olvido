import { useReducedMotion } from "../hooks/useReducedMotion";

/** Slow orbital SVG — CSS rotation (compositor), not JS animation loops. */
export function OrbitalRings() {
  const reduced = useReducedMotion();

  return (
    <div
      className="pointer-events-none absolute left-1/2 top-[38%] z-[5] h-[min(90vw,520px)] w-[min(90vw,520px)] -translate-x-1/2 -translate-y-1/2"
      aria-hidden
    >
      <svg
        viewBox="0 0 400 400"
        className={`h-full w-full opacity-40 ${reduced ? "" : "olvido-orbit-cw"}`}
      >
        <circle
          cx="200"
          cy="200"
          r="160"
          fill="none"
          stroke="url(#ringGrad)"
          strokeWidth="0.6"
          strokeDasharray="4 12"
        />
        <circle
          cx="200"
          cy="200"
          r="120"
          fill="none"
          stroke="rgba(192,132,252,0.25)"
          strokeWidth="0.5"
          strokeDasharray="2 8"
        />
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2dd4bf" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
      </svg>
      <svg
        viewBox="0 0 400 400"
        className={`absolute inset-0 h-full w-full opacity-25 ${reduced ? "" : "olvido-orbit-ccw"}`}
      >
        <ellipse
          cx="200"
          cy="200"
          rx="180"
          ry="100"
          fill="none"
          stroke="rgba(45,212,191,0.35)"
          strokeWidth="0.5"
        />
      </svg>
    </div>
  );
}

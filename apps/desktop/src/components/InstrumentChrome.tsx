import { useEffect, useState } from "react";

import { getParallaxState } from "../lib/parallaxState";
import { useReducedMotion } from "../hooks/useReducedMotion";

function pad(n: number, len = 2): string {
  return String(n).padStart(len, "0");
}

/** Corner HUD readouts — instrument, not decoration (CHARTER J0). */
export function InstrumentChrome() {
  const reduced = useReducedMotion();
  const [clock, setClock] = useState("00:00:00");
  const [coords, setCoords] = useState({ lat: "37.7749", lon: "122.4194" });

  useEffect(() => {
    const tick = (): void => {
      const d = new Date();
      setClock(`${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => {
      const { x, y } = getParallaxState();
      setCoords({
        lat: (x * 4 + 37.7749).toFixed(4),
        lon: (y * -4 + 122.4194).toFixed(4),
      });
    }, 500);
    return () => clearInterval(id);
  }, [reduced]);

  const chip =
    "font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--olvido-muted)]";

  return (
    <>
      <div className="olvido-hud-tl pointer-events-none absolute left-5 top-5 z-20 flex flex-col gap-1">
        <span className={chip}>
          <span className="text-[var(--olvido-success)]">●</span> vault sealed
        </span>
        <span className={chip}>egress: none</span>
      </div>

      <div className="olvido-hud-tr pointer-events-none absolute right-5 top-5 z-20 text-right">
        <span className={chip}>local://only</span>
        <span className={`${chip} block text-[var(--olvido-cyan)]`}>{clock} UTC</span>
      </div>

      <div className="olvido-hud-bl pointer-events-none absolute bottom-5 left-5 z-20">
        <span className={chip}>
          lat {coords.lat} · lon {coords.lon}
        </span>
        <span className={`${chip} block opacity-60`}>pointer parallax · j0</span>
      </div>
    </>
  );
}

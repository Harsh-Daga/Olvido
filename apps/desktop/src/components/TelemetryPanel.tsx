import type { DemoStatus } from "@/types/demo";
import { demoStatusChipLabel, demoStatusToneClass } from "@/lib/demoStatus";

import { HudPanel } from "./HudPanel";

interface TelemetryPanelProps {
  status: DemoStatus;
  message: string;
}

export function TelemetryPanel({ status, message }: TelemetryPanelProps) {
  const tone = demoStatusToneClass(status);
  const chip = demoStatusChipLabel(status);

  return (
    <HudPanel>
      <div className="mb-2 flex items-center justify-between gap-4">
        <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.2em] text-[var(--olvido-muted)]">
          Telemetry
        </span>
        <span
          className={`font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-widest ${tone} ${status === "running" ? "olvido-pulse-dot" : ""}`}
        >
          {chip}
        </span>
      </div>
      <p
        className="font-[family-name:var(--font-mono)] text-sm leading-relaxed text-[var(--olvido-text)]"
        role="status"
        aria-live="polite"
      >
        {message}
      </p>
      {status === "running" && (
        <div
          className="mt-3 h-0.5 w-full overflow-hidden rounded-full bg-[var(--olvido-space)]"
          aria-hidden
        >
          <div className="olvido-beam h-full w-1/3 rounded-full bg-[var(--olvido-cyan)]" />
        </div>
      )}
    </HudPanel>
  );
}

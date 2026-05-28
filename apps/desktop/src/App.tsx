import type { Variants } from "framer-motion";
import { useCallback, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

import { m } from "@/components/motion";
import { PrimaryButton } from "@/components/PrimaryButton";
import { SciFiShell } from "@/components/SciFiShell";
import { ShimmerText } from "@/components/ShimmerText";
import { TelemetryPanel } from "@/components/TelemetryPanel";
import { useScrambleText } from "@/hooks/useScrambleText";
import { formatUnknownError } from "@/lib/errors";
import type { DemoStatus } from "@/types/demo";

const stagger = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08 },
  },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function App() {
  const [status, setStatus] = useState<DemoStatus>("idle");
  const [message, setMessage] = useState<string>(
    "Local vault · zero egress · signal decay active",
  );

  const scrambleActive = status === "running";
  const displayMessage = useScrambleText(message, scrambleActive);

  const runBrowserDemo = useCallback(async () => {
    setStatus("running");
    setMessage("Initializing Playwright sidecar → navigating target…");
    try {
      const finalUrl = await invoke<string>("browser_demo_goto", {
        url: "https://example.com",
      });
      setStatus("ok");
      setMessage(`Navigation lock: ${finalUrl}`);
    } catch (err) {
      setStatus("error");
      setMessage(formatUnknownError(err));
    }
  }, []);

  return (
    <SciFiShell>
      <div className="flex min-h-screen flex-col items-center justify-center px-6 py-16">
        <m.main
          className="relative w-full max-w-2xl"
          variants={stagger}
          initial="hidden"
          animate="show"
        >
          <m.p
            variants={fadeUp}
            className="mb-3 text-center font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.28em] text-[var(--olvido-cyan)]"
          >
            Olvido / oblivion protocol
          </m.p>

          <m.h1
            variants={fadeUp}
            className="relative z-10 text-center font-[family-name:var(--font-display)] text-5xl font-extrabold leading-[1.05] tracking-tight md:text-6xl"
          >
            Erase your signal
            <span className="mt-1 block">
              <ShimmerText>from the broker field</ShimmerText>
            </span>
          </m.h1>

          <m.p
            variants={fadeUp}
            className="relative z-10 mx-auto mt-5 max-w-lg text-center font-[family-name:var(--font-ui)] text-base leading-relaxed text-[var(--olvido-muted)]"
          >
            A local-first instrument for statutory deletion requests. No accounts.
            No telemetry. Your identity never leaves this machine.
          </m.p>

          <m.div variants={fadeUp} className="relative z-10 mt-10">
            <TelemetryPanel status={status} message={displayMessage} />
          </m.div>

          <m.div variants={fadeUp} className="relative z-10 mt-8 flex justify-center">
            <div className="relative">
              {status === "idle" && (
                <div
                  className="olvido-cta-ring pointer-events-none absolute -inset-3 rounded-full border border-[var(--olvido-phosphor)] opacity-30"
                  aria-hidden
                />
              )}
              <PrimaryButton
                onClick={() => void runBrowserDemo()}
                loading={status === "running"}
                disabled={status === "running"}
              >
                Ignite browser test
              </PrimaryButton>
            </div>
          </m.div>

          <m.p
            variants={fadeUp}
            className="relative z-10 mt-10 text-center font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[var(--olvido-muted)]"
          >
            Week 1 · Tauri · Playwright sidecar · Part J0
          </m.p>
        </m.main>
      </div>
    </SciFiShell>
  );
}

import type { HTMLMotionProps } from "framer-motion";

import { m } from "./motion";
import type { ReactNode } from "react";

type PrimaryButtonProps = Omit<HTMLMotionProps<"button">, "children"> & {
  children: ReactNode;
  loading?: boolean;
};

export function PrimaryButton({
  children,
  loading = false,
  disabled,
  className = "",
  ...props
}: PrimaryButtonProps) {
  const isDisabled = Boolean(disabled) || loading;

  return (
    <m.button
      type="button"
      whileHover={isDisabled ? undefined : { scale: 1.02 }}
      whileTap={isDisabled ? undefined : { scale: 0.98 }}
      disabled={isDisabled}
      className={`group relative inline-flex items-center justify-center overflow-hidden rounded-full px-10 py-3.5 font-[family-name:var(--font-ui)] text-sm font-semibold tracking-wide text-[var(--olvido-void)] transition-shadow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--olvido-cyan)] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    >
      <span className="absolute inset-0 bg-gradient-to-r from-[var(--olvido-phosphor)] via-[var(--olvido-cyan)] to-[var(--olvido-phosphor-dim)]" />
      <span className="absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100 group-hover:shadow-[0_0_32px_rgba(45,212,191,0.55)]" />
      <span className="relative z-[1]">{loading ? "Running…" : children}</span>
    </m.button>
  );
}

import { domAnimation, LazyMotion } from "framer-motion";
import type { ReactNode } from "react";

/** Loads only DOM animation features (~60% smaller than full framer-motion). */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      {children}
    </LazyMotion>
  );
}

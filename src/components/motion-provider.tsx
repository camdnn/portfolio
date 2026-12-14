"use client";

import { LazyMotion, MotionConfig } from "motion/react";

/** Fetched after hydration, so the animation code stays out of the first load. */
const loadFeatures = () => import("./motion-features").then((mod) => mod.default);

/**
 * Lets components use Motion's small `m.*` (`strict` throws on `motion.*`), with the DOM
 * animation features fetched in their own chunk after the page loads. Visitors who ask for reduced motion get no
 * movement or scaling from Motion; opacity still fades (the theme toggle drops its blur itself). CSS transitions have their own
 * switch in globals.css.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

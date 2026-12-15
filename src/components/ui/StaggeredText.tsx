"use client";

import { useMemo, useSyncExternalStore } from "react";
import { motion } from "motion/react";

export interface StaggeredTextProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div";
  segmentBy?: "words" | "chars";
  staggerDirection?: "forward" | "reverse";
  direction?: "top" | "bottom" | "left" | "right";
  /** Animation duration per segment in seconds. */
  duration?: number;
  /** Delay step between consecutive segments in milliseconds. */
  delay?: number;
  /** Optional initial delay before the first segment starts in milliseconds. */
  initialDelay?: number;
  blur?: boolean;
  respectReducedMotion?: boolean;
  /** When false, renders settled static text without playing the entrance. */
  animate?: boolean;
  className?: string;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => { };
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    () =>
      typeof window !== "undefined"
        ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
        : false,
    () => false
  );
}

function getInitialOffset(direction: NonNullable<StaggeredTextProps["direction"]>) {
  switch (direction) {
    case "bottom":
      return { x: 0, y: 10 };
    case "left":
      return { x: -10, y: 0 };
    case "right":
      return { x: 10, y: 0 };
    case "top":
    default:
      return { x: 0, y: -10 };
  }
}

export function StaggeredText({
  text,
  as: Component = "p",
  segmentBy = "words",
  staggerDirection = "forward",
  direction = "top",
  duration = 0.55,
  delay = 50,
  initialDelay = 0,
  blur = true,
  respectReducedMotion = true,
  animate = true,
  className = "",
}: StaggeredTextProps) {
  const systemReducedMotion = usePrefersReducedMotion();
  const shouldReduce = respectReducedMotion && systemReducedMotion;

  const segments = useMemo(() => {
    if (segmentBy === "chars") {
      return Array.from(text);
    }
    // Preserve spaces on word tokens cleanly while maintaining natural wrapping
    return text.split(" ");
  }, [text, segmentBy]);

  if (shouldReduce || !animate) {
    return <Component className={className}>{text}</Component>;
  }

  const offset = getInitialOffset(direction);
  const total = segments.length;

  return (
    <Component className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {segments.map((segment, index) => {
          const order =
            staggerDirection === "reverse" ? total - 1 - index : index;
          const segmentDelay = (initialDelay + order * delay) / 1000;

          return (
            <span key={`${index}-${segment}`} className="inline-block align-baseline">
              <motion.span
                initial={{
                  opacity: 0,
                  x: offset.x,
                  y: offset.y,
                  filter: blur ? "blur(6px)" : "blur(0px)",
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                  y: 0,
                  filter: "blur(0px)",
                }}
                transition={{
                  duration,
                  delay: segmentDelay,
                  ease: EASE_OUT_EXPO,
                }}
                className="inline-block will-change-[transform,opacity,filter]"
              >
                {segment === " " ? "\u00A0" : segment}
              </motion.span>
              {segmentBy === "words" && index < total - 1 ? "\u00A0" : null}
            </span>
          );
        })}
      </span>
    </Component>
  );
}

export default StaggeredText;

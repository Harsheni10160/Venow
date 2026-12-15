"use client";

import { motion } from "motion/react";
import type { MiniVisualProps } from "./CentralizedVisual";

const STEPS = [
  { label: "Request", isFinal: false },
  { label: "Review", isFinal: false },
  { label: "Approved", isFinal: true },
] as const;

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function ControlledVisual({ active, reducedMotion }: MiniVisualProps) {
  return (
    <div
      aria-hidden="true"
      data-testid="visual-controlled"
      className="w-full max-w-[245px] pt-2"
    >
      <div className="grid grid-cols-3 items-start">
        {STEPS.map((step, index) => {
          const nodeDelay = reducedMotion ? 0 : 0.08 + index * 0.28;
          const lineDelay = reducedMotion ? 0 : 0.16 + index * 0.28;

          return (
            <div key={step.label} className="relative flex flex-col items-center">
              {/* Connecting line to next node */}
              {index < STEPS.length - 1 ? (
                <div className="absolute left-1/2 top-[9px] h-[1.5px] w-full bg-white/10">
                  <motion.div
                    initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                    animate={{ scaleX: active ? 1 : 0 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.26,
                      delay: lineDelay,
                      ease: EASE,
                    }}
                    style={{ transformOrigin: "left" }}
                    className="h-full w-full bg-[#10B981]/75"
                  />
                </div>
              ) : null}

              {/* Step node */}
              <motion.span
                initial={
                  reducedMotion
                    ? { scale: 1, opacity: 1 }
                    : { scale: 0.75, opacity: 0.3 }
                }
                animate={
                  active
                    ? { scale: 1, opacity: 1 }
                    : { scale: 0.75, opacity: 0.3 }
                }
                transition={{
                  duration: reducedMotion ? 0 : 0.28,
                  delay: nodeDelay,
                  ease: EASE,
                }}
                className={`relative z-10 flex h-[19px] w-[19px] items-center justify-center rounded-full border ${
                  step.isFinal
                    ? "border-[#10B981]/60 bg-[#10B981]/20"
                    : "border-white/30 bg-[#18181B]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    step.isFinal ? "bg-[#10B981]" : "bg-white/85"
                  }`}
                />
              </motion.span>

              <motion.span
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0.4 }}
                animate={{ opacity: active ? 1 : 0.4 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.28,
                  delay: nodeDelay,
                }}
                className={`mt-2 font-mono text-[10px] tracking-[0.06em] ${
                  step.isFinal ? "font-medium text-[#10B981]" : "text-[#D4D4D8]"
                }`}
              >
                {step.label}
              </motion.span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { Check } from "lucide-react";
import { motion } from "motion/react";
import type { MiniVisualProps } from "./CentralizedVisual";

const BARS = [
  { label: "Price", ratio: 0.86, highlighted: true },
  { label: "Delivery", ratio: 0.62, highlighted: false },
  { label: "Terms", ratio: 0.74, highlighted: false },
] as const;

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function DecisionsVisual({ active, reducedMotion }: MiniVisualProps) {
  return (
    <div
      aria-hidden="true"
      data-testid="visual-decisions"
      className="w-full max-w-[235px] space-y-2.5 pt-1"
    >
      {BARS.map((bar, index) => (
        <div key={bar.label} className="space-y-1">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em]">
            <span
              className={
                bar.highlighted ? "font-medium text-white" : "text-[#A1A1AA]"
              }
            >
              {bar.label}
            </span>
            {bar.highlighted ? (
              <motion.span
                initial={
                  reducedMotion
                    ? { opacity: 1, scale: 1 }
                    : { opacity: 0, scale: 0.6 }
                }
                animate={
                  active
                    ? { opacity: 1, scale: 1 }
                    : { opacity: 0, scale: 0.6 }
                }
                transition={{
                  duration: reducedMotion ? 0 : 0.25,
                  delay: reducedMotion ? 0 : 0.52,
                  ease: EASE,
                }}
                className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-[#10B981]/40 bg-[#10B981]/15 text-[#10B981]"
              >
                <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
              </motion.span>
            ) : null}
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
            <motion.div
              initial={
                reducedMotion ? { scaleX: bar.ratio } : { scaleX: 0 }
              }
              animate={{ scaleX: active ? bar.ratio : 0 }}
              transition={{
                duration: reducedMotion ? 0 : 0.55,
                delay: reducedMotion ? 0 : 0.08 + index * 0.12,
                ease: EASE,
              }}
              style={{ transformOrigin: "left" }}
              className={`h-full w-full rounded-full ${
                bar.highlighted ? "bg-[#10B981]" : "bg-white/40"
              }`}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

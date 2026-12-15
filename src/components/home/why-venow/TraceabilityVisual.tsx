"use client";

import { motion } from "motion/react";
import type { MiniVisualProps } from "./CentralizedVisual";

const TIMELINE_NODES = [
  { label: "Request", cx: 24, delay: 0.1, verified: false },
  { label: "Order", cx: 146, delay: 0.34, verified: false },
  { label: "Delivery", cx: 268, delay: 0.58, verified: false },
  { label: "Invoice verified", cx: 396, delay: 0.82, verified: true },
] as const;

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function TraceabilityVisual({ active, reducedMotion }: MiniVisualProps) {
  return (
    <div
      aria-hidden="true"
      data-testid="visual-traceability"
      className="w-full max-w-[520px] pt-1"
    >
      <svg
        viewBox="0 0 420 26"
        className="h-[26px] w-full overflow-visible"
        fill="none"
      >
        <line
          x1="24"
          y1="13"
          x2="396"
          y2="13"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1.5"
        />
        <motion.line
          x1="24"
          y1="13"
          x2="396"
          y2="13"
          stroke="#10B981"
          strokeOpacity="0.75"
          strokeWidth="1.5"
          initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
          animate={{ pathLength: active ? 1 : 0 }}
          transition={{
            duration: reducedMotion ? 0 : 0.85,
            ease: EASE,
          }}
        />
        {TIMELINE_NODES.map((node) => (
          <motion.g
            key={node.label}
            initial={
              reducedMotion
                ? { scale: 1, opacity: 1 }
                : { scale: 0.6, opacity: 0.25 }
            }
            animate={
              active
                ? { scale: 1, opacity: 1 }
                : { scale: 0.6, opacity: 0.25 }
            }
            transition={{
              duration: reducedMotion ? 0 : 0.26,
              delay: reducedMotion ? 0 : node.delay,
              ease: EASE,
            }}
            style={{ transformOrigin: `${node.cx}px 13px` }}
          >
            <circle
              cx={node.cx}
              cy="13"
              r={node.verified ? 7.5 : 5.5}
              fill={node.verified ? "rgba(16, 185, 129, 0.18)" : "#18181B"}
              stroke={node.verified ? "#10B981" : "rgba(255,255,255,0.35)"}
              strokeWidth="1.4"
            />
            <circle
              cx={node.cx}
              cy="13"
              r={node.verified ? 3 : 2}
              fill={node.verified ? "#10B981" : "#FFFFFF"}
            />
          </motion.g>
        ))}
      </svg>

      <div className="mt-1 grid grid-cols-4 gap-1 font-mono text-[9.5px] sm:text-[10.5px]">
        {TIMELINE_NODES.map((node, index) => (
          <motion.span
            key={node.label}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0.35 }}
            animate={{ opacity: active ? 1 : 0.35 }}
            transition={{
              duration: reducedMotion ? 0 : 0.25,
              delay: reducedMotion ? 0 : node.delay,
            }}
            className={`${
              index === 0
                ? "text-left"
                : index === TIMELINE_NODES.length - 1
                  ? "text-right font-medium text-[#10B981]"
                  : "text-center"
            } ${node.verified ? "" : "text-[#D4D4D8]"}`}
          >
            {node.label}
          </motion.span>
        ))}
      </div>
    </div>
  );
}

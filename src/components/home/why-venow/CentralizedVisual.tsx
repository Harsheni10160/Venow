"use client";

import { motion } from "motion/react";

export interface MiniVisualProps {
  active: boolean;
  reducedMotion: boolean;
}

const CHIPS = [
  { label: "Supplier", tag: "Profile", x: -16, y: 10, rotate: -3.5 },
  { label: "PO", tag: "Order", x: 18, y: -6, rotate: 4 },
  { label: "Invoice", tag: "Billing", x: -12, y: 8, rotate: 2.5 },
  { label: "Quote", tag: "Offer", x: 14, y: -8, rotate: -3 },
] as const;

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function CentralizedVisual({ active, reducedMotion }: MiniVisualProps) {
  return (
    <div
      aria-hidden="true"
      data-testid="visual-centralized"
      className="w-full max-w-[270px] rounded-xl border border-white/[0.08] bg-[#0C0C0E]/90 p-3.5"
    >
      <div className="mb-2.5 flex items-center justify-between border-b border-white/[0.07] pb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#71717A]">
        <span>Unified Record</span>
        <motion.span
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0.25 }}
          animate={{ opacity: active ? 1 : 0.25 }}
          transition={{ duration: 0.35, delay: reducedMotion ? 0 : 0.65 }}
          className="inline-flex items-center gap-1.5 text-[#10B981]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
          Aligned
        </motion.span>
      </div>

      <ul className="space-y-1.5">
        {CHIPS.map((chip, index) => (
          <motion.li
            key={chip.label}
            initial={
              reducedMotion
                ? { x: 0, y: 0, rotate: 0, opacity: 1 }
                : { x: chip.x, y: chip.y, rotate: chip.rotate, opacity: 0.65 }
            }
            animate={
              active
                ? { x: 0, y: 0, rotate: 0, opacity: 1 }
                : { x: chip.x, y: chip.y, rotate: chip.rotate, opacity: 0.65 }
            }
            transition={{
              duration: reducedMotion ? 0 : 0.55,
              delay: reducedMotion ? 0 : index * 0.08,
              ease: EASE,
            }}
            className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-[#18181B] px-3 py-1.5"
          >
            <span className="flex items-center gap-2 text-xs font-medium text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]/80" />
              {chip.label}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
              {chip.tag}
            </span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

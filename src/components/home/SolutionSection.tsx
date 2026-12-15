"use client";

import { motion } from "motion/react";
import { ModulesAccordion } from "@/components/home/ModulesAccordion";
import { SOLUTION_STAGES } from "@/lib/homepage-data";

export function SolutionSection() {
  return (
    <>
      {/* Faint static architectural grid texture behind Platform Modules */}
      <div
        aria-hidden="true"
        className="bg-texture-grid pointer-events-none absolute inset-0 z-0"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="lg:grid lg:grid-cols-12 lg:items-center lg:gap-10 xl:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="max-w-xl lg:col-span-4"
          >
            <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#A1A1AA]">
              ONE CONNECTED PLATFORM
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-[#FFFFFF] sm:text-4xl lg:text-[2.45rem] xl:text-[2.65rem] lg:leading-[1.1]">
              Every purchase. One intelligent workflow.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
              From the first purchase request to final invoice verification,
              VENOW connects the entire procurement journey.
            </p>
            <p className="mt-6 hidden font-mono text-[11px] uppercase tracking-[0.16em] text-[#71717A] lg:block">
              Hover or select a stage to explore
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
            className="mt-10 md:mt-12 lg:col-span-8 lg:mt-0"
          >
            <ModulesAccordion items={SOLUTION_STAGES} />
          </motion.div>
        </div>
      </div>
    </>
  );
}

"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { motion, useInView } from "motion/react";

export interface SmokeTypeProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div";
  /** Per-character reveal duration in seconds. */
  duration?: number;
  /** Delay step between consecutive non-space characters in milliseconds. */
  charDelay?: number;
  /** Initial delay before the first character starts condensing (ms). */
  initialDelay?: number;
  /** Initial blur radius in pixels as letters condense out of smoke. */
  smokeBlur?: number;
  className?: string;
}

interface SmokeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  growth: number;
  alpha: number;
  spawnTime: number;
  life: number;
  phase: number;
  tone: number;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => {};
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    () =>
      typeof window !== "undefined" ? window.matchMedia(query).matches : false,
    () => false
  );
}

// Deterministic pseudo-random helper so SSR/hydration stay pure and puffs feel organic
function seeded(n: number): number {
  const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

export function SmokeType({
  text,
  as: Component = "h2",
  duration = 0.65,
  charDelay = 26,
  initialDelay = 40,
  smokeBlur = 10,
  className = "",
}: SmokeTypeProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const charRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const hasSimulatedRef = useRef(false);

  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const isMobile = useMediaQuery("(max-width: 767px)");
  const inView = useInView(rootRef, { once: true, amount: 0.25 });

  // Group into words so line breaks occur naturally at word boundaries
  const words = useMemo(() => {
    const tokens = text.split(" ");
    let globalIndex = 0;
    return tokens.map((word) => {
      const chars = Array.from(word).map((ch) => ({
        ch,
        index: globalIndex++,
      }));
      return { word, chars };
    });
  }, [text]);

  useEffect(() => {
    if (prefersReducedMotion || !inView || hasSimulatedRef.current) return;
    const container = rootRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    hasSimulatedRef.current = true;
    const padX = 32;
    const padY = 32;
    const rect = container.getBoundingClientRect();
    const cssWidth = Math.max(1, Math.round(rect.width + padX * 2));
    const cssHeight = Math.max(1, Math.round(rect.height + padY * 2));
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    canvas.style.width = `${cssWidth}px`;
    canvas.style.height = `${cssHeight}px`;

    // Build soft atmospheric white/zinc vapor wisps around each glyph
    const particles: SmokeParticle[] = [];
    const puffsPerChar = isMobile ? 2 : 4;

    charRefs.current.forEach((el, charIdx) => {
      if (!el) return;
      const cr = el.getBoundingClientRect();
      const cx = cr.left - rect.left + cr.width * 0.5 + padX;
      const cy = cr.top - rect.top + cr.height * 0.52 + padY;
      const baseSpawn = (initialDelay + charIdx * charDelay) / 1000;

      for (let p = 0; p < puffsPerChar; p++) {
        const seedId = charIdx * 19 + p * 7;
        const jitterX = (seeded(seedId + 1) - 0.5) * 18;
        const jitterY = (seeded(seedId + 2) - 0.5) * 14;
        particles.push({
          x: cx + jitterX,
          y: cy + jitterY,
          vx: (seeded(seedId + 3) - 0.3) * 22,
          vy: -12 - seeded(seedId + 4) * 18,
          radius: 14 + seeded(seedId + 5) * 14,
          growth: 18 + seeded(seedId + 6) * 16,
          alpha: 0.14 + seeded(seedId + 7) * 0.1,
          spawnTime: Math.max(0, baseSpawn - 0.08 + p * 0.05),
          life: 0.85 + seeded(seedId + 8) * 0.45,
          phase: seeded(seedId + 9) * Math.PI * 2,
          tone: 230 + Math.round(seeded(seedId + 10) * 25),
        });
      }
    });

    if (particles.length === 0) return;

    let rafId = 0;
    let startTs = 0;

    const tick = (now: number) => {
      if (!startTs) startTs = now;
      const elapsed = (now - startTs) / 1000;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssWidth, cssHeight);

      let activeCount = 0;

      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        const age = elapsed - pt.spawnTime;
        if (age < 0) {
          activeCount++;
          continue;
        }
        if (age >= pt.life) continue;

        activeCount++;
        const t = age / pt.life;
        // Organic billow in quickly, then gently dissipate
        const envelope =
          t < 0.24 ? t / 0.24 : Math.pow(1 - (t - 0.24) / 0.76, 1.45);
        const a = pt.alpha * envelope;
        if (a <= 0.002) continue;

        const swirl = Math.sin(age * 3.1 + pt.phase) * 5.5;
        const px = pt.x + pt.vx * age + swirl;
        const py = pt.y + pt.vy * age;
        const r = pt.radius + pt.growth * t;

        const grad = ctx.createRadialGradient(px, py, 0, px, py, r);
        grad.addColorStop(
          0,
          `rgba(${pt.tone}, ${pt.tone}, ${Math.min(255, pt.tone + 4)}, ${a.toFixed(3)})`
        );
        grad.addColorStop(
          0.45,
          `rgba(${pt.tone}, ${pt.tone}, ${pt.tone}, ${(a * 0.46).toFixed(3)})`
        );
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (activeCount > 0 && elapsed < 4) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, cssWidth, cssHeight);
        rafId = 0;
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion, inView, isMobile, charDelay, initialDelay]);

  if (prefersReducedMotion) {
    return <Component className={className}>{text}</Component>;
  }

  return (
    <div ref={rootRef} className="relative">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute -left-8 -top-8 z-0"
      />

      <Component className={`relative z-10 ${className}`}>
        <span className="sr-only">{text}</span>
        <span aria-hidden="true">
          {words.map((wordObj, wIdx) => (
            <span key={`${wIdx}-${wordObj.word}`}>
              <span className="inline-block whitespace-nowrap">
                {wordObj.chars.map(({ ch, index }) => {
                  const delaySec = Number(
                    ((initialDelay + index * charDelay) / 1000).toFixed(3)
                  );
                  // Integer pixel offsets guarantee identical SSR and Motion client style strings
                  const driftX = Math.round((seeded(index * 11 + 1) - 0.5) * 8);
                  const driftY = Math.round(-4 - seeded(index * 11 + 2) * 6);
                  const blurPx = isMobile ? Math.min(6, smokeBlur) : smokeBlur;

                  return (
                    <motion.span
                      key={index}
                      ref={(el) => {
                        charRefs.current[index] = el;
                      }}
                      initial={{
                        opacity: 0,
                        x: driftX,
                        y: driftY,
                        scale: 1.12,
                        filter: `blur(${blurPx}px)`,
                      }}
                      animate={
                        inView
                          ? {
                              opacity: 1,
                              x: 0,
                              y: 0,
                              scale: 1,
                              filter: "blur(0px)",
                            }
                          : {
                              opacity: 0,
                              x: driftX,
                              y: driftY,
                              scale: 1.12,
                              filter: `blur(${blurPx}px)`,
                            }
                      }
                      transition={{
                        duration,
                        delay: delaySec,
                        ease: EASE_OUT_EXPO,
                      }}
                      className="inline-block will-change-[transform,opacity,filter]"
                    >
                      {ch}
                    </motion.span>
                  );
                })}
              </span>
              {wIdx < words.length - 1 ? " " : null}
            </span>
          ))}
        </span>
      </Component>
    </div>
  );
}

export default SmokeType;

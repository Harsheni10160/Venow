"use client";

import { useSyncExternalStore } from "react";
import LightTunnel from "@/components/LightTunnel";

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => {};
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

/**
 * Persistent full-viewport WebGL2 LightTunnel backdrop shared across all auth routes
 * inside the (auth) layout, with a static dark fallback when WebGL2 is unavailable
 * or prefers-reduced-motion is enabled.
 */
export function AuthTunnelBackground() {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <div
      aria-hidden="true"
      data-testid="auth-light-tunnel-backdrop"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050505]"
    >
      {/* Subtle static dark radial fallback visible if WebGL2 is unavailable */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 45%, rgba(255, 255, 255, 0.035) 0%, rgba(8, 8, 11, 0.85) 58%, #050505 100%)",
        }}
      />

      <LightTunnel
        cableColor="#ffffff"
        pulseColor="#ffffff"
        tunnelColor="#ffffff"
        tunnelOpacity={0}
        cableCount={56}
        pulseDensity={0.5}
        flowDirection="inward"
        speed={prefersReducedMotion ? 0 : 0.1}
        pulseSpeed={prefersReducedMotion ? 0 : 2}
        thickness={0.35}
        glow={1}
        brightness={1}
        opacity={0.9}
        mouseInteraction={!prefersReducedMotion}
        mouseStrength={0.1}
        clickSurge={!prefersReducedMotion}
        intro={!prefersReducedMotion}
        dpr={1.5}
        className="h-full w-full"
      />

      {/* Restrained translucent dark veil preserving form legibility and contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 58% 58% at 50% 50%, rgba(5, 5, 5, 0.52) 0%, rgba(5, 5, 5, 0.24) 68%, rgba(5, 5, 5, 0.5) 100%)",
        }}
      />
    </div>
  );
}

import type { CSSProperties, ReactNode } from "react";

export type SectionTheme = "dark" | "light";

export type SectionVariant =
  | "intro"
  | "hero"
  | "problem"
  | "modules"
  | "ai"
  | "about"
  | "cta"
  | "default";

export type SectionSpacing = "default" | "hero" | "cta" | "none";

export interface SectionWrapperProps {
  id?: string;
  theme?: SectionTheme;
  variant?: SectionVariant;
  spacing?: SectionSpacing;
  rounded?: boolean;
  bordered?: boolean;
  /** Surrounding background visible behind rounded corner cutouts. */
  surroundBackground?: string;
  "aria-label"?: string;
  className?: string;
  children: ReactNode;
}

const SECTION_BG_VAR: Record<SectionVariant, string> = {
  intro: "var(--section-intro-bg)",
  hero: "var(--section-hero-bg)",
  problem: "var(--section-problem-bg)",
  modules: "var(--section-modules-bg)",
  ai: "var(--section-ai-bg)",
  about: "var(--section-about-bg)",
  cta: "var(--section-cta-bg)",
  default: "var(--surface-page)",
};

const SECTION_SPACING_CLASS: Record<SectionSpacing, string> = {
  default: "py-20 sm:py-24 lg:py-28",
  hero: "pt-24 pb-28 sm:pt-28 sm:pb-32 lg:pt-32 lg:pb-36",
  cta: "py-24 sm:py-28 lg:py-32",
  none: "",
};

export function SectionWrapper({
  id,
  theme = "dark",
  variant = "default",
  spacing = "default",
  rounded,
  bordered,
  surroundBackground = "var(--section-modules-bg)",
  "aria-label": ariaLabel,
  className = "",
  children,
}: SectionWrapperProps) {
  const isLight = theme === "light";
  const applyRounded = rounded ?? isLight;
  const applyBorderTop = bordered ?? (!isLight && variant !== "intro");
  const themeClass = isLight ? "theme-light" : "theme-dark";
  const bgToken = SECTION_BG_VAR[variant];

  const sectionElement = (
    <section
      id={id}
      aria-label={ariaLabel}
      data-theme={theme}
      data-section-variant={variant}
      style={{ backgroundColor: bgToken } as CSSProperties}
      className={[
        "relative",
        themeClass,
        applyBorderTop ? "border-t border-[var(--line-border)]" : "",
        applyRounded
          ? "overflow-hidden rounded-[22px] md:rounded-[32px] lg:rounded-[40px]"
          : "",
        SECTION_SPACING_CLASS[spacing],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </section>
  );

  if (!applyRounded) {
    return sectionElement;
  }

  return (
    <div style={{ backgroundColor: surroundBackground }}>{sectionElement}</div>
  );
}

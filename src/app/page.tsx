import { Footer } from "@/components/layout/Footer";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { AIFeatureSection } from "@/components/home/AIFeatureSection";
import { FinalCTASection } from "@/components/home/FinalCTASection";
import { HeroSection } from "@/components/home/HeroSection";
import { IntroExperience } from "@/components/home/IntroExperience";
import { LifecycleSection } from "@/components/home/LifecycleSection";
import { ProblemSection } from "@/components/home/ProblemSection";
import { SolutionSection } from "@/components/home/SolutionSection";
import { WhyVenowSection } from "@/components/home/WhyVenowSection";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--dark-page)] text-[var(--dark-text-primary)]">
      <a
        href="#platform"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-lg focus:bg-[#FFFFFF] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#08080B]"
      >
        Skip to content
      </a>

      <main id="main-content" className="flex-1">
        <SectionWrapper
          theme="dark"
          variant="intro"
          spacing="none"
          bordered={false}
          id="intro"
          aria-label="VENOW brand introduction"
        >
          <IntroExperience />
        </SectionWrapper>

        <SectionWrapper
          theme="dark"
          variant="hero"
          spacing="hero"
          id="platform"
          className="z-20 -mt-[42svh] overflow-hidden"
        >
          <HeroSection />
        </SectionWrapper>

        <SectionWrapper
          theme="dark"
          variant="problem"
          spacing="none"
          bordered={false}
          id="problem"
          className="z-20"
        >
          <ProblemSection />
        </SectionWrapper>

        <SectionWrapper theme="dark" variant="modules" id="solutions">
          <SolutionSection />
        </SectionWrapper>

        <SectionWrapper theme="light" variant="ai" id="ai-intelligence">
          <AIFeatureSection />
        </SectionWrapper>

        <SectionWrapper
          theme="dark"
          variant="modules"
          bordered={false}
          id="lifecycle"
        >
          <LifecycleSection />
        </SectionWrapper>

        <SectionWrapper theme="dark" variant="about" id="why-venow">
          <WhyVenowSection />
        </SectionWrapper>

        <SectionWrapper
          theme="dark"
          variant="cta"
          spacing="cta"
          id="final-cta"
          className="overflow-hidden"
        >
          <FinalCTASection />
        </SectionWrapper>
      </main>

      <Footer />
    </div>
  );
}

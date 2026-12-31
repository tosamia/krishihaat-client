import {
  AudienceSection,
  CtaSection,
  HeroSection,
  HowItWorksSection,
  LatestBatchesSection,
  PillarsSection,
  SeasonalCropsSection,
  TrustStrip,
} from "@/components/home";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <TrustStrip />
      <LatestBatchesSection />
      <HowItWorksSection />
      <SeasonalCropsSection />
      <AudienceSection />
      <PillarsSection />
      <CtaSection />
    </>
  );
}

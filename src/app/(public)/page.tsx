import {
  AudienceSection,
  CtaSection,
  HeroSection,
  HowItWorksSection,
  PillarsSection,
  TrustStrip,
} from "@/components/home";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <TrustStrip />
      <HowItWorksSection />
      <AudienceSection />
      <PillarsSection />
      <CtaSection />
    </>
  );
}

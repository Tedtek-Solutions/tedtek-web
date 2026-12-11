import { HeroSection } from "./components/hero-section";
import { IntroductoryOffersSection } from "./components/introductory-offers-section";
import { SolutionsSection } from "./components/solutions-section";
import { FreeToolsSection } from "./components/free-tools-section";

export function HomePage() {
  return (
    <>
      <HeroSection />
      <SolutionsSection />
      <IntroductoryOffersSection />
      <FreeToolsSection />

    </>
  );
}
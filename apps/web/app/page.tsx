import { HeroSection } from "@/components/home/HeroSection";
import { FloatingSearchWidget } from "@/components/home/FloatingSearchWidget";
import { DestinationsSection } from "@/components/home/DestinationsSection";
import { PopularRoutesSection } from "@/components/home/PopularRoutesSection";
import { FleetShowcaseSection } from "@/components/home/FleetShowcaseSection";
import { AmenitiesSection } from "@/components/home/AmenitiesSection";
import { WhyChooseUsSection } from "@/components/home/WhyChooseUsSection";
import { HowBookingWorksSection } from "@/components/home/HowBookingWorksSection";
import { MobileAppPromoSection } from "@/components/home/MobileAppPromoSection";
import { FaqSection } from "@/components/home/FaqSection";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <HeroSection />

      {/* Floating Search Widget overlapping bottom of Hero */}
      <div className="relative z-30 mx-auto -mt-20 w-full max-w-7xl px-4 sm:-mt-24 sm:px-6 lg:px-8">
        <FloatingSearchWidget />
      </div>

      <DestinationsSection />
      <PopularRoutesSection />
      <FleetShowcaseSection />
      <AmenitiesSection />
      <WhyChooseUsSection />
      <HowBookingWorksSection />
      <FaqSection />
      <MobileAppPromoSection />
    </div>
  );
}

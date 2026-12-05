import { HomeHero } from "@/components/layout/home/HomeHero";
import { QuickLinks } from "@/components/layout/home/QuickLinks";
import { HomeIntro } from "@/components/layout/home/HomeIntro";
import { Highlights } from "@/components/layout/home/Highlights";
import { UpdatesSection } from "@/components/layout/home/UpdatesSection";
import { JoinStrip } from "@/components/layout/home/JoinStrip";
import { GallerySection } from "@/components/layout/home/GallerySection";
import { ContactStrip } from "@/components/layout/home/ContactStrip";
import OrganizationSections from "@/components/layout/home/OrganizationSections";
import { MembershipFee } from "@/components/layout/home/MembershipFee"; // <-- Import added

export default function HomePage() {
  return (
    <main>
      <HomeHero />
      <QuickLinks />
      <HomeIntro />
      <Highlights />
      <UpdatesSection />
      <OrganizationSections />
      
      {/* NEW SECTION PLACED HERE */}
      <MembershipFee /> 
      
      <JoinStrip />
      <GallerySection />
      <ContactStrip />
    </main>
  );
}
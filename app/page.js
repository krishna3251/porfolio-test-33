import CinemaHero from "@/components/CinemaHero";
import SelectedWork from "@/components/SelectedWork";
import ServicesSection from "@/components/ServicesSection";
import AboutSection from "@/components/AboutSection";
import ContactFooter from "@/components/ContactFooter";
import siteMedia from "@/public/site-media.json";

export default function Home() {
  return (
    <div className="cinema-home">
      <main id="main-content" tabIndex={-1}>
        <CinemaHero slots={siteMedia.slots} copy={siteMedia.copy} />
        <SelectedWork initialSlots={siteMedia.slots} />
        <ServicesSection />
        <AboutSection />
      </main>
      <ContactFooter />
    </div>
  );
}

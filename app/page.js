import CinemaHero from "@/components/CinemaHero";
import SelectedWork from "@/components/SelectedWork";
import ProjectsSection from "@/components/ProjectsSection";
import AboutSection from "@/components/AboutSection";
import ContactFooter from "@/components/ContactFooter";
import siteMedia from "@/public/site-media.json";

export default function Home() {
  return (
    <div className="cinema-home">
      <main id="main-content" tabIndex={-1}>
        <CinemaHero slots={siteMedia.slots} copy={siteMedia.copy} />
        <ProjectsSection featured initialSlots={siteMedia.slots} />
        <SelectedWork initialSlots={siteMedia.slots} />
        <AboutSection initialMedia={{ slots: { aboutPortrait: siteMedia.slots.aboutPortrait }, copy: siteMedia.copy }} />
      </main>
      <ContactFooter />
    </div>
  );
}

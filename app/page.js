import CinemaHero from "@/components/CinemaHero";
import FlyIntoShapeScene from "@/components/FlyIntoShapeScene";
import SelectedWork from "@/components/SelectedWork";
import BotsShowcaseSection from "@/components/BotsShowcaseSection";
import GiantTypePass from "@/components/GiantTypePass";
import ServicesSection from "@/components/ServicesSection";
import AboutSection from "@/components/AboutSection";
import HowIBuild from "@/components/HowIBuild";
import ContactFooter from "@/components/ContactFooter";
import siteMedia from "@/public/site-media.json";
import {
  FEATURED_THUMBNAIL,
  getChronologicalThumbnailGroups,
} from "@/lib/thumbnails";

export const metadata = {
  title: { absolute: "Krishna Soni — AI Tools & Cinematic Game Art" },
  description:
    "AI tools, Discord bots, and cinematic game key art by Krishna Soni.",
};

export default function Home() {
  const thumbnails = getChronologicalThumbnailGroups(siteMedia).flatMap(
    (group) => group.thumbnails
  );
  const featured = thumbnails.find(
    (item) => item.filename === FEATURED_THUMBNAIL
  );

  return (
    <div className="cinema-home">
      <main id="main-content" tabIndex={-1}>
        <CinemaHero
          featured={featured}
          thumbnailCount={thumbnails.length}
          slots={siteMedia.slots}
          overrides={siteMedia.overrides}
          copy={siteMedia.copy}
        />
        <FlyIntoShapeScene artworkSrc="/images/wuwa%20cyberpunk%201.png" />
        <SelectedWork />
        <BotsShowcaseSection />
        <GiantTypePass artworkSrc="/images/valorant%20chamber%20velo.png" />
        <ServicesSection />
        <AboutSection />
        <HowIBuild />
      </main>
      <ContactFooter />
    </div>
  );
}

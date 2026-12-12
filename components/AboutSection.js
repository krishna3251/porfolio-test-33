"use client";

import Image from "@/components/PortfolioImage";
import useSiteMedia from "@/hooks/useSiteMedia";
import { portfolioImage } from "@/lib/portfolio-media";

export default function AboutSection({ initialMedia }) {
  const { media } = useSiteMedia(initialMedia);
  const { aboutPortrait } = media.slots || {};
  const portrait = portfolioImage(
    aboutPortrait?.src || "/hero_krishna_vertical.jpg",
    aboutPortrait
  );
  const copy = media.copy || {};

  return (
    <section
      className="iris-section"
      id="about"
      aria-labelledby="about-title"
    >
      <div className="cinema-wrap">
        <div className="iris-panel">
          <div className="iris-grid">
            {portrait && (
              <div className="iris-portrait">
                <Image
                  {...portrait}
                  fill
                  alt="Illustration of Krishna playing a flute"
                  sizes="(max-width:820px) 90vw, 34vw"
                  quality={75}
                />
              </div>
            )}

            <div className="iris-copy">
              <p className="cinema-eyebrow">About me</p>
              <h2 id="about-title" className="cinema-h2">
                Hello from Hyderabad.
              </h2>
              <p>
                {copy.profileLead ||
                  "I’m looking for my first role as an AI application engineer. I build tools for the gaming communities I spend time in."}
              </p>
              <p>
                {copy.profileBody ||
                  "I built Rukiya to answer viewers in YouTube live chat and Lxeus to help moderators on Discord. I also design thumbnails for gaming channels."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

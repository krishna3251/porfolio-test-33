"use client";

import Image from "@/components/PortfolioImage";
import useSiteMedia from "@/hooks/useSiteMedia";
import { portfolioImage } from "@/lib/portfolio-media";

export default function AboutSection() {
  const { media } = useSiteMedia();
  const { aboutPortrait } = media.slots || {};
  const portrait = portfolioImage(
    aboutPortrait?.src || "/hero_krishna.jpg",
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
                  alt="Krishna Soni portrait"
                  sizes="(max-width:820px) 90vw, 34vw"
                  quality={75}
                />
              </div>
            )}

            <div className="iris-copy">
              <p className="cinema-eyebrow">About me</p>
              <h2 id="about-title" className="cinema-h2">
                From Hyderabad.
              </h2>
              <p>
                {copy.profileLead ||
                  "I’m a BCA graduate from Hyderabad. I spend a lot of my time in two places: a Discord server and a thumbnail canvas."}
              </p>
              <p>
                {copy.profileBody ||
                  "I built Rukiya for the conversation that happens during a stream, and Lxeus for the moderators looking after it. On the design side, I work on the image a viewer sees before they click."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

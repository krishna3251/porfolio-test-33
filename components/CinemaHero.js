"use client";

import Image from "@/components/PortfolioImage";
import Link from "next/link";
import useSiteMedia from "@/hooks/useSiteMedia";
import { portfolioImage } from "@/lib/portfolio-media";

export default function CinemaHero({ featured, thumbnailCount, slots, overrides, copy }) {
  const { media } = useSiteMedia({ slots, overrides, copy });
  const liveSlots = media.slots || slots || {};
  const liveOverrides = media.overrides || overrides || {};
  const liveCopy = media.copy || copy || {};

  const showcase = liveSlots.heroShowcase?.src
    ? liveSlots.heroShowcase
    : liveOverrides[featured?.filename];
  const heroArt = portfolioImage(
    showcase?.src || featured?.src || "/images/genshin%20cinematic.png",
    { positionX: 62, positionY: 35, ...showcase }
  );

  return (
    <section
      className="cinema-hero"
      aria-labelledby="portfolio-title"
      data-enter=""
    >
      {heroArt && (
        <div className="cinema-hero-media" aria-hidden="true">
          <Image
            {...heroArt}
            fill
            priority
            fetchPriority="high"
            alt=""
            sizes="100vw"
            quality={75}
            className="cinema-hero-img"
          />
        </div>
      )}

      <div className="cinema-hero-inner cinema-wrap">
        <div className="cinema-hero-box">
          <p className="cinema-eyebrow">
            {liveCopy.heroEyebrow || "Krishna Soni · Hyderabad"}
          </p>
          <h1 id="portfolio-title" className="cinema-hero-h1">
            AI tools and <em>cinematic game art.</em>
          </h1>
          <p className="cinema-hero-lead">
            {liveCopy.heroDescription ||
              "Discord bots, Python automation, and high-contrast key art built for players, creators, and studios."}
          </p>
          <div className="cinema-hero-actions">
            <Link href="#work" className="cinema-btn cinema-btn--primary">
              See the work
            </Link>
            <Link href="#contact" className="cinema-btn">
              Talk to me
            </Link>
          </div>
          <div className="cinema-hero-fact">
            <span>
              <strong>{thumbnailCount}</strong>&nbsp;key art frames in archive
            </span>
            <span>
              <strong>4</strong>&nbsp;live AI &amp; Discord tools
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import Image from "@/components/PortfolioImage";
import Link from "next/link";
import useSiteMedia from "@/hooks/useSiteMedia";
import { portfolioImage } from "@/lib/portfolio-media";
import { getThumbnailViewerHref } from "@/lib/thumbnails";

const work = [
  [
    "Visual design",
    "Whale Above Teyvat",
    "A lone traveler beneath a celestial whale.",
    getThumbnailViewerHref("genshin cinematic.png", "GENSHIN"),
    "selectedGenshin",
    "/images/genshin%20cinematic.png",
  ],
  [
    "Software / AI",
    "Rukiya",
    "A live chat assistant bridging YouTube livestreams and Discord.",
    "/projects#rukiya",
    "selectedRukiya",
    "/images/bots/rukiya.png",
  ],
  [
    "Visual design",
    "Skirk / Genshin",
    "Cinematic contrast built around a single character silhouette.",
    getThumbnailViewerHref("genshin skirk.png", "GENSHIN"),
    "selectedSkirk",
    "/images/genshin%20skirk.png",
  ],
  [
    "Visual design",
    "Wuthering Waves",
    "A neon city composition locked onto one focal character.",
    getThumbnailViewerHref("wuwa cyberpunk 1.png", "WUWA"),
    "selectedWuwa",
    "/images/wuwa%20cyberpunk%201.png",
  ],
  [
    "Discord automation",
    "Lxeus",
    "Moderation and AI chat workflows for active Discord communities.",
    "/projects#lxeus",
    "selectedLxeus",
    "/images/bots/lexus.png",
  ],
  [
    "Visual design",
    "Valorant",
    "Agent-focused key art with crisp edge lighting and contrast.",
    getThumbnailViewerHref("valorant chamber velo.png", "VALORANT"),
    "selectedValorant",
    "/images/valorant%20chamber%20velo.png",
  ],
];

export default function SelectedWork() {
  const { media } = useSiteMedia();
  const slots = media.slots || {};

  return (
    <section
      className="cinema-section"
      id="work"
      aria-labelledby="selected-title"
    >
      <div className="cinema-wrap">
        <div className="cinema-section-head">
          <div>
            <p className="cinema-eyebrow">01 · Selected Work</p>
            <h2 id="selected-title" className="cinema-h2">
              Six frames and tools.
            </h2>
          </div>
          <Link href="/thumbnails" className="cinema-btn">
            Open full archive
          </Link>
        </div>

        <div className="cinema-work-grid">
          {work.map(([category, title, description, href, slot, fallback]) => {
            const settings = slots[slot];
            const image = portfolioImage(settings?.src || fallback, settings);
            return (
              <article key={title} className="cinema-work-card">
                <Link href={href} className="cinema-work-link">
                  <div className="cinema-work-media">
                    {image && (
                      <Image
                        {...image}
                        fill
                        alt=""
                        sizes="(max-width:900px) 100vw, 55vw"
                        quality={75}
                      />
                    )}
                  </div>
                  <div className="cinema-work-body">
                    <span className="cinema-work-tag">{category}</span>
                    <h3 className="cinema-work-title">{title}</h3>
                    <p className="cinema-work-desc">{description}</p>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

"use client";

import Image from "@/components/PortfolioImage";
import Link from "next/link";
import { resetSurface, tiltSurface } from "@/lib/surface-depth";
import useSiteMedia from "@/hooks/useSiteMedia";
import { portfolioImage } from "@/lib/portfolio-media";
import { getThumbnailArchiveHref, getThumbnailViewerHref } from "@/lib/thumbnails";

const goldenHourFile = "thumbnail-28076ac9-0ec4-4e9b-8285-bbd9f87b7614-golden-hour-doves-beneath-krishna.png";

const artworks = [
  { title: "Whale Above Teyvat", game: "Genshin Impact", slot: "selectedGenshin", src: "/images/genshin%20cinematic.png", href: getThumbnailViewerHref("genshin cinematic.png", "GENSHIN") },
  { title: "Skirk for Royal S Gaming", game: "Genshin Impact", slot: "selectedSkirk", src: "/images/genshin%20skirk.png", href: getThumbnailViewerHref("genshin skirk.png", "GENSHIN") },
  { title: "Golden Hour", game: "Wuthering Waves", slot: "selectedWuwa", src: `/uploads/${goldenHourFile}`, href: getThumbnailViewerHref(goldenHourFile, "WUWA") },
  { title: "Chamber for ERYX", game: "Valorant", slot: "selectedValorant", src: "/images/valorant%20chamber%20velo.png", href: getThumbnailViewerHref("valorant chamber velo.png", "VALORANT") },
];

function WorkImage({ item, slots, sizes }) {
  const settings = slots[item.slot];
  const image = portfolioImage(settings?.src || item.src, settings, "contain");
  return image && <Image {...image} fill alt="" sizes={sizes} quality={75} />;
}

export default function SelectedWork({ initialSlots }) {
  const { media } = useSiteMedia({ slots: initialSlots });
  const slots = { ...initialSlots, ...media.slots };
  return (
    <section id="artwork" className="cinema-section cinema-wrap work-selection" aria-label="Selected work">
      <div className="cinema-section-head">
        <h2 className="cinema-h2">Selected thumbnails</h2>
        <div className="work-views">
          <Link className="work-index-link" href={getThumbnailArchiveHref("ALL")}>View all</Link>
          <Link className="exhibition-link" href={getThumbnailArchiveHref("PICKS", true)}>Enter 3D gallery<span className="link-arrow" aria-hidden="true" /></Link>
        </div>
      </div>
      <div className="work-art-grid">
        {artworks.map((item) => (
          <Link key={item.slot} className="work-art" href={item.href} onPointerMove={tiltSurface} onPointerLeave={resetSurface}>
            <div className="work-image">
              <WorkImage item={item} slots={slots} sizes="(max-width: 680px) 100vw, 50vw" />
            </div>
            <div className="work-label">
              <span>{item.game}</span>
              <h3>{item.title}</h3>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

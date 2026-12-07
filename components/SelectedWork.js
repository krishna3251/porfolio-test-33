"use client";

import Image from "@/components/PortfolioImage";
import Link from "next/link";
import useSiteMedia from "@/hooks/useSiteMedia";
import { portfolioImage } from "@/lib/portfolio-media";
import { getThumbnailViewerHref } from "@/lib/thumbnails";

const goldenHourFile = "thumbnail-28076ac9-0ec4-4e9b-8285-bbd9f87b7614-golden-hour-doves-beneath-krishna.png";

const artworks = [
  { title: "Whale Above Teyvat", game: "Genshin Impact", slot: "selectedGenshin", src: "/images/genshin%20cinematic.png", href: getThumbnailViewerHref("genshin cinematic.png", "GENSHIN") },
  { title: "Skirk for Royal S Gaming", game: "Genshin Impact", slot: "selectedSkirk", src: "/images/genshin%20skirk.png", href: getThumbnailViewerHref("genshin skirk.png", "GENSHIN") },
  { title: "Golden Hour", game: "Wuthering Waves", slot: "selectedWuwa", src: `/uploads/${goldenHourFile}`, href: getThumbnailViewerHref(goldenHourFile, "WUWA") },
  { title: "Chamber for ERYX", game: "Valorant", slot: "selectedValorant", src: "/images/valorant%20chamber%20velo.png", href: getThumbnailViewerHref("valorant chamber velo.png", "VALORANT") },
];

const bots = [
  { title: "Rukiya", description: "Answers viewers in YouTube live chat and Discord.", slot: "selectedRukiya", src: "/images/bots/rukiya.png", href: "/projects#rukiya" },
  { title: "Lxeus", description: "Moderates Discord chat and asks before changing server settings.", slot: "selectedLxeus", src: "/images/bots/lexus.png", href: "/projects#lxeus" },
];

function WorkImage({ item, slots, sizes }) {
  const settings = slots[item.slot];
  const image = portfolioImage(settings?.src || item.src, settings);
  return image && <Image {...image} fill alt="" sizes={sizes} quality={75} />;
}

export default function SelectedWork({ initialSlots }) {
  const { media } = useSiteMedia({ slots: initialSlots });
  const slots = { ...initialSlots, ...media.slots };
  return (
    <section id="work" className="cinema-section cinema-wrap work-selection" aria-label="Selected work">
      <div className="cinema-section-head">
        <h2 className="cinema-h2">Selected thumbnails</h2>
        <Link className="work-index-link" href="/thumbnails">All thumbnails</Link>
      </div>
      <div className="work-art-grid">
        {artworks.map((item, index) => (
          <Link key={item.slot} className="work-art" href={item.href}>
            <div className="work-image">
              <WorkImage item={item} slots={slots} sizes={index === 0 ? "(max-width: 800px) 100vw, 58vw" : "(max-width: 800px) 36vw, 16vw"} />
            </div>
            <div className="work-label">
              <span>{item.game}</span>
              <h3>{item.title}</h3>
              {index === 0 && <p>A single figure on the ridge gives the whale its scale.</p>}
            </div>
          </Link>
        ))}
      </div>
      <div className="cinema-section-head work-bots-heading">
        <h2 className="cinema-h2">Bots I build</h2>
        <Link className="work-index-link" href="/bots">Bot lab</Link>
      </div>
      <div className="work-bots">
        {bots.map(item => (
          <Link key={item.slot} className="work-bot" href={item.href}>
            <div className="work-bot-image"><WorkImage item={item} slots={slots} sizes="84px" /></div>
            <div className="work-label"><h3>{item.title}</h3><p>{item.description}</p></div>
          </Link>
        ))}
      </div>
    </section>
  );
}

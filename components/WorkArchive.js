"use client";

import Image from "@/components/PortfolioImage";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import useSiteMedia from "@/hooks/useSiteMedia";
import { portfolioImage } from "@/lib/portfolio-media";
import {
  THUMBNAIL_CATEGORIES,
  selectArtworks,
  getThumbnailArchiveHref,
  getThumbnailGameName,
  getThumbnailViewerHref,
} from "@/lib/thumbnails";

const ArchiveCorridor3D = dynamic(() => import("@/components/ArchiveCorridor3D"));

export default function WorkArchive({ groups }) {
  const [showCorridor, setShowCorridor] = useState(false);
  const searchParams = useSearchParams();
  const { media } = useSiteMedia();

  const items = useMemo(
    () =>
      groups.flatMap((group) => group.thumbnails).map((item) => {
        const settings = media.overrides?.[item.filename];
        return {
          ...item,
          image: portfolioImage(settings?.src || item.src, settings, "contain"),
        };
      }),
    [groups, media.overrides]
  );

  const counts = useMemo(() => {
    const byGame = {};
    items.forEach(({ label }) => {
      byGame[label] = (byGame[label] || 0) + 1;
    });
    return byGame;
  }, [items]);

  const requestedCategory = searchParams.get("category");
  const picks = useMemo(() => selectArtworks(items, "PICKS"), [items]);
  const active = (!requestedCategory || requestedCategory === "PICKS") && picks.length
    ? "PICKS"
    : counts[requestedCategory] && THUMBNAIL_CATEGORIES.includes(requestedCategory)
      ? requestedCategory : "ALL";
  const filtered = active === "PICKS" ? picks : selectArtworks(items, active);

  function setActive(category) {
    window.history.replaceState(null, "", getThumbnailArchiveHref(category) + "#gallery");
  }

  return (
    <>
      <div className="atlas-gallery-filter" id="gallery" tabIndex={-1}>
        <div role="group" aria-label="Gallery collection">
          {!!picks.length && <button type="button" aria-pressed={active === "PICKS"} onClick={() => setActive("PICKS")}>
            Selected <b>{picks.length}</b>
          </button>}
          <button type="button" aria-pressed={active === "ALL"} onClick={() => setActive("ALL")}>
            All <b>{items.length}</b>
          </button>
          <select aria-label="Filter by game" value={counts[active] ? active : ""}
            onChange={event => setActive(event.target.value || "ALL")}>
            <option value="">By game</option>
            {THUMBNAIL_CATEGORIES.filter(category => counts[category]).map(category =>
              <option key={category} value={category}>{getThumbnailGameName(category)} ({counts[category]})</option>
            )}
          </select>
        </div>
        <button className="gallery-view-switch" type="button" aria-expanded={showCorridor} onClick={() => setShowCorridor(!showCorridor)}>
          {showCorridor ? "Close 3D gallery" : "Open 3D gallery"}
        </button>
        <p role="status" className="sr-only">
          {filtered.length} {filtered.length === 1 ? "artwork" : "artworks"}
        </p>
      </div>

      {showCorridor && <ArchiveCorridor3D key={active} items={filtered} activeCategory={active} />}
      <div className="atlas-gallery-grid" key={active}>
        {filtered.map((item) => (
          <article key={item.id} className="atlas-work-card">
            <Link
              href={getThumbnailViewerHref(item.filename, active)}
              className="atlas-work-link"
              aria-label={`View ${item.title}`}
            >
              <div className="atlas-work-media">
                {item.image && (
                  <Image
                    {...item.image}
                    unoptimized={item.image.unoptimized && !item.image.src.startsWith("/api/uploads/")}
                    fill
                    alt=""
                    sizes="(max-width:560px) 100vw, (max-width:900px) 50vw, 33vw"
                    quality={75}
                  />
                )}
              </div>
              <div className="atlas-work-copy">
                <span>{getThumbnailGameName(item.label)}</span>
                <h3>{item.title}</h3>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </>
  );
}

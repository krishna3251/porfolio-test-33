"use client";

import Image from "@/components/PortfolioImage";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useRef, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import useSiteMedia from "@/hooks/useSiteMedia";
import { resetSurface, tiltSurface } from "@/lib/surface-depth";
import { portfolioImage } from "@/lib/portfolio-media";
import {
  THUMBNAIL_CATEGORIES,
  selectArtworks,
  getThumbnailArchiveHref,
  getThumbnailGameName,
  getThumbnailViewerHref,
} from "@/lib/thumbnails";

const ArchiveCorridor3D = dynamic(() => import("@/components/ArchiveCorridor3D"), {
  ssr: false,
  loading: () => <p role="status" className="exhibition-loading">Loading the 3D gallery…</p>,
});

const gridOnly = "(max-width: 767px), (prefers-reduced-motion: reduce)";
function subscribeToDisplay(update) {
  const preference = window.matchMedia(gridOnly);
  preference.addEventListener("change", update);
  return () => preference.removeEventListener("change", update);
}
const readDisplay = () => window.matchMedia(gridOnly).matches;
const serverDisplay = () => false;

export default function WorkArchive({ groups, initialOverrides }) {
  const gridRequired = useSyncExternalStore(subscribeToDisplay, readDisplay, serverDisplay);
  const switchRef = useRef(null);
  const searchParams = useSearchParams();
  const { media } = useSiteMedia({ overrides: initialOverrides });

  const items = useMemo(
    () =>
      groups.flatMap((group) => group.thumbnails).map((item) => {
        const settings = media.overrides?.[item.filename];
        return {
          ...item,
          image: portfolioImage(settings?.src || item.src, settings, "contain"),
        };
      }).filter(item => item.image),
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
  const filtered = useMemo(() => active === "PICKS" ? picks : selectArtworks(items, active), [active, items, picks]);
  const exhibition = !gridRequired && filtered.length > 0 && searchParams.get("view") === "3d";
  const frame = Number(searchParams.get("frame"));
  const initialIndex = Number.isSafeInteger(frame) && frame >= 0 && frame < filtered.length ? frame : 0;

  function setActive(category, show3D = exhibition) {
    window.history.replaceState(null, "", getThumbnailArchiveHref(category, show3D) + "#gallery");
  }

  function exitGallery() {
    setActive(active, false);
    switchRef.current?.focus();
  }

  return (
    <>
      <div className="atlas-gallery-filter" data-exhibition={exhibition} id="gallery" tabIndex={-1}>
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
        {filtered.length > 0 && <button ref={switchRef} className="gallery-view-switch" type="button"
          onClick={() => setActive(active, !exhibition)}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            {exhibition ? <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" /> :
              <path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10" />}
          </svg>
          {exhibition ? "Grid view" : "Enter 3D gallery"}
        </button>}
        <p role="status" className="sr-only">
          {filtered.length} {filtered.length === 1 ? "artwork" : "artworks"}
        </p>
      </div>

      {exhibition ? (
        <ArchiveCorridor3D key={active} items={filtered} activeCategory={active}
          initialIndex={initialIndex} onExit={exitGallery} />
      ) : (
        <div className="atlas-gallery-grid" key={active}>
          {filtered.map((item) => (
            <article key={item.id} className="atlas-work-card">
              <Link
                href={getThumbnailViewerHref(item.filename, active)}
                className="atlas-work-link"
                onPointerMove={tiltSurface} onPointerLeave={resetSurface}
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
      )}
    </>
  );
}

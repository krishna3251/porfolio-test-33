"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import useSiteMedia from "@/hooks/useSiteMedia";
import { portfolioImage } from "@/lib/portfolio-media";

// Adapted from SinghalAyushh/One-Piece: a pointer reveal with a tapering
// trail of circles. Mask the image layer so both forms use the same CSS crop.
function useCometMask(stage, layer, enabled) {
  useEffect(() => {
    const surface = stage.current;
    const reveal = layer.current;
    if (!enabled || !surface || !reveal) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let target = null;
    let head = null;
    let trail = [];
    let radius = 0;
    let trailLength = 18;
    let followSpeed = 0.28;

    function clear() {
      cancelAnimationFrame(frame);
      frame = 0;
      target = head = null;
      trail = [];
      reveal.style.removeProperty("mask-image");
    }

    function paint() {
      frame = 0;
      if (target) {
        head.x += (target.x - head.x) * followSpeed;
        head.y += (target.y - head.y) * followSpeed;
        trail.unshift({ ...head });
        trail.length = Math.min(trail.length, trailLength);
      } else {
        trail.pop();
      }
      if (!trail.length) return clear();
      const masks = trail.map((point, index) => {
        const strength = (1 - index / trailLength) * (target ? 1 : trail.length / trailLength);
        const size = Math.max(1, Math.round(radius * strength));
        return `radial-gradient(circle ${size}px at ${Math.round(point.x)}px ${Math.round(point.y)}px, black 77%, transparent 100%)`;
      });
      reveal.style.maskImage = masks.join(",");
      if (target && trail.every(point => Math.hypot(target.x - point.x, target.y - point.y) < 0.5)) return;
      frame = requestAnimationFrame(paint);
    }

    function move(event) {
      if (reduced.matches || !event.isPrimary) return;
      const bounds = surface.getBoundingClientRect();
      target = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
      head ??= { ...target };
      const isMouse = event.pointerType === "mouse";
      const shortSide = Math.min(bounds.width, bounds.height);
      radius = isMouse ? Math.max(56, Math.min(80, shortSide * 0.1)) : Math.max(64, shortSide * 0.28);
      trailLength = isMouse ? 3 : 18;
      followSpeed = isMouse ? 1 : 0.28;
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function leave() {
      target = head = null;
      if (!frame && trail.length) frame = requestAnimationFrame(paint);
    }
    function lift(event) {
      if (event.pointerType !== "mouse") leave();
    }
    surface.addEventListener("pointermove", move);
    surface.addEventListener("pointerdown", move);
    surface.addEventListener("pointerup", lift);
    surface.addEventListener("pointerleave", leave);
    surface.addEventListener("pointercancel", clear);
    reduced.addEventListener("change", clear);
    window.addEventListener("resize", clear);
    return () => {
      clear();
      surface.removeEventListener("pointermove", move);
      surface.removeEventListener("pointerdown", move);
      surface.removeEventListener("pointerup", lift);
      surface.removeEventListener("pointerleave", leave);
      surface.removeEventListener("pointercancel", clear);
      reduced.removeEventListener("change", clear);
      window.removeEventListener("resize", clear);
    };
  }, [stage, layer, enabled]);
}

export default function CinemaHero({ slots, copy }) {
  const { media } = useSiteMedia({ slots, copy });
  const settings = { ...slots, ...media.slots };
  const words = { ...copy, ...media.copy };
  const base = portfolioImage(settings.heroShowcase?.src, settings.heroShowcase);
  const gear = portfolioImage(settings.flyThroughArtwork?.src, settings.flyThroughArtwork);
  const stage = useRef(null);
  const layer = useRef(null);
  useCometMask(stage, layer, Boolean(base && gear));

  return (
    <section className="reveal-hero" aria-labelledby="portfolio-title">
      <div className="reveal-art" ref={stage} id="portfolio-art"
        role="img" tabIndex={base && gear ? 0 : undefined}
        aria-label={base && gear ? "Krishna artwork. Focus or swipe to reveal Gear 5 Luffy." : "Portfolio artwork"}>
        {base && <Image {...base} unoptimized={base.unoptimized || base.src.startsWith("/reveal/")} fill fetchPriority="high" loading="eager" sizes="100vw" alt="" draggable={false} />}
        {gear && (
          <div className="reveal-layer" data-full={!base} ref={layer}>
            <Image {...gear} unoptimized={gear.unoptimized || gear.src.startsWith("/reveal/")} fill loading="eager" sizes="100vw" alt="" draggable={false} />
          </div>
        )}
      </div>
      <div className="reveal-heading">
        <p className="reveal-byline">{words.heroEyebrow}</p>
        <h1 id="portfolio-title">Krishna <br />Soni<span>.</span></h1>
        <p className="reveal-intro">{words.heroDescription}</p>
        <div className="reveal-links">
          <Link href="#work" className="reveal-work-link">View projects <span aria-hidden="true">↓</span></Link>
          <Link href="#artwork" className="reveal-art-link">Thumbnails</Link>
        </div>
      </div>
    </section>
  );
}

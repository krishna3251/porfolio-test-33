"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import useSiteMedia from "@/hooks/useSiteMedia";
import { portfolioImage } from "@/lib/portfolio-media";

// Adapted from SinghalAyushh/One-Piece: a smoothed pointer and a tapering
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
        head.x += (target.x - head.x) * 0.28;
        head.y += (target.y - head.y) * 0.28;
        trail.unshift({ ...head });
        trail.length = Math.min(trail.length, 18);
      } else {
        trail.pop();
      }
      if (!trail.length) return clear();
      const masks = trail.map((point, index) => {
        const strength = (1 - index / 18) * (target ? 1 : trail.length / 18);
        const size = Math.max(1, Math.round(radius * strength));
        return `radial-gradient(circle ${size}px at ${Math.round(point.x)}px ${Math.round(point.y)}px, black 77%, transparent 100%)`;
      });
      reveal.style.maskImage = masks.join(",");
      if (target && Math.hypot(target.x - head.x, target.y - head.y) < 0.5 &&
          Math.hypot(head.x - trail.at(-1).x, head.y - trail.at(-1).y) < 0.5) return;
      frame = requestAnimationFrame(paint);
    }

    function move(event) {
      if (reduced.matches || !event.isPrimary) return;
      const bounds = surface.getBoundingClientRect();
      target = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
      head ??= { ...target };
      radius = Math.max(64, Math.min(bounds.width, bounds.height) * 0.28);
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
  const [full, setFull] = useState(false);
  const stage = useRef(null);
  const layer = useRef(null);
  useCometMask(stage, layer, Boolean(base && gear && !full));

  return (
    <section className="reveal-hero" aria-labelledby="portfolio-title">
      <div className="reveal-art" ref={stage} id="portfolio-art" aria-hidden="true">
        {base && <Image {...base} fill priority sizes="100vw" alt="" draggable={false} />}
        {gear && (
          <div className="reveal-layer" data-full={full || !base} ref={layer}>
            <Image {...gear} fill loading="eager" sizes="100vw" alt="" draggable={false} />
          </div>
        )}
      </div>
      <div className="reveal-heading">
        <p className="reveal-byline">{words.heroEyebrow}</p>
        <h1 id="portfolio-title">Krishna <br />Soni<span>.</span></h1>
        <p className="reveal-intro">{words.heroDescription}</p>
        <Link href="#work" className="reveal-work-link">See my work</Link>
      </div>
      {base && gear && (
        <div className="reveal-controls">
          <span className="reveal-hint">Move across the artwork</span>
          <button type="button" aria-controls="portfolio-art" aria-pressed={full}
            aria-label="Show Gear 5 Luffy" onClick={() => setFull(!full)}>
            {full ? "Show Krishna" : "Show Gear 5 Luffy"}
          </button>
        </div>
      )}
    </section>
  );
}

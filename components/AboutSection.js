"use client";

import Image from "@/components/PortfolioImage";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import useSiteMedia from "@/hooks/useSiteMedia";
import { portfolioImage } from "@/lib/portfolio-media";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function AboutSection() {
  const { media } = useSiteMedia();
  const { aboutPortrait } = media.slots || {};
  const portrait = portfolioImage(
    aboutPortrait?.src || "/hero_krishna.jpg",
    aboutPortrait
  );
  const copy = media.copy || {};

  const sectionRef = useRef(null);
  const panelRef = useRef(null);
  const contentRef = useRef(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const panel = panelRef.current;
      const content = contentRef.current;
      if (!section || !panel || !content) return;

      const mm = gsap.matchMedia();
      mm.add(
        "(prefers-reduced-motion: no-preference) and (min-width: 768px)",
        () => {
          gsap.set(panel, { clipPath: "circle(14% at 50% 50%)" });
          gsap.set(content, { opacity: 0 });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top 82%",
              end: "center 48%",
              scrub: 0.7,
            },
          });

          tl.to(panel, {
            clipPath: "circle(100% at 50% 50%)",
            duration: 0.75,
            ease: "power2.out",
          }).to(
            content,
            {
              opacity: 1,
              duration: 0.35,
              ease: "power2.out",
            },
            0.52
          );

          return () => {
            tl.kill();
            panel.style.removeProperty("clip-path");
            content.style.removeProperty("opacity");
          };
        }
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="iris-section"
      id="about"
      aria-labelledby="about-title"
    >
      <div className="cinema-wrap">
        <div ref={panelRef} className="iris-panel">
          <span className="iris-ring" aria-hidden="true" />
          <div ref={contentRef} className="iris-grid">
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
              <p className="cinema-eyebrow">04 · About · Hyderabad</p>
              <h2 id="about-title" className="cinema-h2">
                I’m Krishna.
              </h2>
              <p>
                {copy.profileLead ||
                  "I’m a developer who moves comfortably between code and visual design."}
              </p>
              <p>
                {copy.profileBody ||
                  "My work spans Python systems, AI applications, Discord automation, web interfaces, and cinematic gaming artwork."}
              </p>
              <div className="iris-facts">
                <span>Hyderabad, India</span>
                <span>Code + Key Art</span>
                <span>Available for select projects</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

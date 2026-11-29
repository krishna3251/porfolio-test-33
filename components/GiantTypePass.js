"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function GiantTypePass({
  artworkSrc = "/images/valorant%20chamber%20velo.png",
}) {
  const sectionRef = useRef(null);
  const typeRef = useRef(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const typeEl = typeRef.current;
      if (!section || !typeEl) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          typeEl,
          { "--gtp-y": "18%" },
          {
            "--gtp-y": "82%",
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          }
        );
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="gtp-section"
      aria-label="Code and key art statement"
    >
      <div className="cinema-wrap gtp-wrap">
        <p
          ref={typeRef}
          className="gtp-type"
          style={{
            backgroundImage: `linear-gradient(rgba(15,31,16,0.35), rgba(15,31,16,0.35)), url("${artworkSrc}")`,
          }}
        >
          Code.
          <br />
          Key art.
        </p>
        <p className="gtp-sub">Two crafts · One visual standard</p>
      </div>
    </section>
  );
}

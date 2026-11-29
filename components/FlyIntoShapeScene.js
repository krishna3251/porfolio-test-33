"use client";

import Image from "@/components/PortfolioImage";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import useSiteMedia from "@/hooks/useSiteMedia";
import { portfolioImage } from "@/lib/portfolio-media";
import KMonogram, {
  K_MONOGRAM_CENTRE,
  K_MONOGRAM_PATH,
  K_MONOGRAM_RIN,
} from "@/components/KMonogram";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function placePath(d, k, tx, ty) {
  let out = "";
  const re = /([MLHVCSQTAZmlhvcsqtaz])|(-?\d*\.?\d+(?:e-?\d+)?)/g;
  let cmd = "";
  let i = 0;
  let m;
  while ((m = re.exec(d))) {
    if (m[1]) {
      cmd = m[1];
      i = 0;
      out += " " + cmd;
      continue;
    }
    const v = parseFloat(m[2]);
    const abs = cmd === cmd.toUpperCase();
    let r;
    if (cmd === "H" || cmd === "h") r = v * k + (abs ? tx : 0);
    else if (cmd === "V" || cmd === "v") r = v * k + (abs ? ty : 0);
    else r = v * k + (abs ? (i % 2 ? ty : tx) : 0);
    out += " " + r.toFixed(1);
    i++;
  }
  return out.trim();
}

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function FlyIntoShapeScene({
  artworkSrc = "/images/wuwa%20cyberpunk%201.png",
}) {
  const { media } = useSiteMedia();
  const slotSettings = media.slots?.flyThroughArtwork;
  const worldImg = portfolioImage(
    slotSettings?.src || artworkSrc,
    { positionX: 50, positionY: 35, ...slotSettings }
  );
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const worldRef = useRef(null);
  const bandRef = useRef(null);
  const asideRef = useRef(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const stage = stageRef.current;
      const world = worldRef.current;
      const band = bandRef.current;
      const aside = asideRef.current;
      if (!section || !stage || !world || !band) return;

      const mm = gsap.matchMedia();

      mm.add(
        "(prefers-reduced-motion: no-preference) and (min-width: 768px)",
        () => {
          const [ax, ay] = K_MONOGRAM_CENTRE;

          const render = (p) => {
            const vw = stage.clientWidth || window.innerWidth;
            const vh = stage.clientHeight || window.innerHeight;
            const cx = vw * 0.5;
            const cy = vh * 0.46;

            // Phase 1 (0 -> 0.24): rise and turn 3D mark to face viewer
            const turnP = easeOutCubic(seg(p, 0, 0.24));
            const rotY = 34 * (1 - turnP);
            const rotX = 8 * (1 - turnP);

            // Phase 2 (0.18 -> 0.80): exponential camera flight through the K
            const flyP = easeInOut(seg(p, 0.18, 0.8));
            const baseScale = Math.min(vw, vh) * 0.0034; // ~3.0 at 900px height => 300px tall K
            const maxRadius = Math.hypot(vw, vh) * 0.85;
            const endScale = maxRadius / K_MONOGRAM_RIN;
            const k = baseScale * Math.pow(endScale / baseScale, flyP);

            if (flyP >= 0.995) {
              world.style.clipPath = "none";
            } else {
              const tx = cx - ax * k;
              const ty = cy - ay * k;
              world.style.clipPath = `path('${placePath(K_MONOGRAM_PATH, k, tx, ty)}')`;
            }

            const imgScale = 1.08 - 0.08 * flyP;
            world.style.transform = `perspective(1200px) rotateY(${rotY.toFixed(
              2
            )}deg) rotateX(${rotX.toFixed(2)}deg) scale(${imgScale.toFixed(4)})`;

            // Aside fades as camera enters the K
            if (aside) {
              aside.style.opacity = String(1 - seg(p, 0.16, 0.42));
            }

            // Phase 3 (0.76 -> 0.98): flat ground band rises with chapter title
            const bandP = easeOutCubic(seg(p, 0.76, 0.98));
            band.style.opacity = String(bandP);
            band.style.transform = `translate3d(0, ${(1 - bandP) * 44}px, 0)`;
          };

          render(0);

          const st = ScrollTrigger.create({
            trigger: section,
            start: "top top",
            end: "+=110%",
            pin: stage,
            pinSpacing: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => render(self.progress),
            onRefresh: (self) => render(self.progress),
          });

          return () => {
            st.kill();
            world.style.removeProperty("clip-path");
            world.style.removeProperty("transform");
            band.style.removeProperty("opacity");
            band.style.removeProperty("transform");
            if (aside) aside.style.removeProperty("opacity");
          };
        }
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="fis-section"
      id="into-the-frame"
      aria-labelledby="fis-title"
    >
      <div ref={stageRef} className="fis-stage">
        <div ref={asideRef} className="fis-outside">
          <div className="cinema-wrap">
            <p className="fis-aside">Scroll into the frame</p>
          </div>
        </div>

        <div ref={worldRef} className="fis-world">
          {worldImg && (
            <Image
              {...worldImg}
              fill
              alt=""
              sizes="100vw"
              quality={75}
              className="fis-world-img"
            />
          )}
        </div>

        <div ref={bandRef} className="fis-band">
          <div className="cinema-wrap fis-band-grid">
            <span className="fis-mark-badge" aria-hidden="true">
              <KMonogram size={28} />
            </span>
            <h2 id="fis-title" className="fis-title">
              <span>Worlds I</span>
              <span>build in.</span>
            </h2>
            <p className="fis-sub">
              Every frame starts with silhouette, lighting contrast, and a clear
              focal read at thumbnail scale.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

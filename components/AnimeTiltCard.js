"use client";

import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

/**
 * Interactive 3D perspective card powered by GSAP `useGSAP()`, `contextSafe()`,
 * and `gsap.quickTo()` for 60fps pointer tilt, holographic glare, and filigree corners.
 */
export default function AnimeTiltCard({
  children,
  className = "",
  maxTilt = 6.5,
  glare = true,
  corners = true,
  style,
  ...rest
}) {
  const containerRef = useRef(null);
  const shellRef = useRef(null);

  useGSAP(
    (_context, contextSafe) => {
      const node = shellRef.current;
      if (!node) return;

      const mm = gsap.matchMedia();
      mm.add(
        {
          finePointer: "(pointer: fine)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { finePointer, reduceMotion } = context.conditions;
          if (!finePointer || reduceMotion) return;

          const rotXTo = gsap.quickTo(node, "rotationX", {
            duration: 0.35,
            ease: "power3.out",
          });
          const rotYTo = gsap.quickTo(node, "rotationY", {
            duration: 0.35,
            ease: "power3.out",
          });

          const onPointerMove = contextSafe((event) => {
            if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
            const rect = node.getBoundingClientRect();
            if (!rect.width || !rect.height) return;

            const nx = gsap.utils.clamp(0, 1, (event.clientX - rect.left) / rect.width);
            const ny = gsap.utils.clamp(0, 1, (event.clientY - rect.top) / rect.height);

            rotXTo(gsap.utils.mapRange(0, 1, maxTilt, -maxTilt, ny));
            rotYTo(gsap.utils.mapRange(0, 1, -maxTilt, maxTilt, nx));

            node.style.setProperty("--glare-x", `${(nx * 100).toFixed(1)}%`);
            node.style.setProperty("--glare-y", `${(ny * 100).toFixed(1)}%`);
            node.style.setProperty("--glare-opacity", "1");
          });

          const onPointerLeave = contextSafe(() => {
            rotXTo(0);
            rotYTo(0);
            node.style.setProperty("--glare-opacity", "0");
          });

          node.addEventListener("pointermove", onPointerMove);
          node.addEventListener("pointerleave", onPointerLeave);

          return () => {
            node.removeEventListener("pointermove", onPointerMove);
            node.removeEventListener("pointerleave", onPointerLeave);
          };
        }
      );
    },
    { scope: containerRef, dependencies: [maxTilt], revertOnUpdate: true }
  );

  return (
    <div ref={containerRef} style={{ perspective: 980 }} className={className}>
      <div ref={shellRef} className="anime-tilt-shell" style={style} {...rest}>
        {children}
        {glare && <span className="anime-tilt-glare" aria-hidden="true" />}
        {corners && (
          <span className="anime-filigree-corners" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        )}
      </div>
    </div>
  );
}

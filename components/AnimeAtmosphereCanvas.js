"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Lightweight 2D Canvas ambient layer that renders softly drifting luminous
 * anime petals and 4-point diamond starlight particles behind the page.
 * Automatically pauses on hidden tabs, reduced-motion, or admin/viewer routes.
 */
export default function AnimeAtmosphereCanvas() {
  const pathname = usePathname();
  const canvasRef = useRef(null);
  const disabledRoute = pathname.startsWith("/admin") || pathname === "/thumbnails/view";

  useEffect(() => {
    if (disabledRoute) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;

    const readPalette = () => {
      const styles = getComputedStyle(document.documentElement);
      return [
        styles.getPropertyValue("--accent").trim() || "#f0c97a",
        styles.getPropertyValue("--accent-hot").trim() || "#a78bfa",
        styles.getPropertyValue("--accent-cyan").trim() || "#67e8f9",
        styles.getPropertyValue("--accent-rose").trim() || "#f4a7c8",
      ];
    };

    let palette = readPalette();

    const particles = Array.from({ length: 34 }, (_, index) => {
      const isStar = index % 3 === 0;
      return {
        x: Math.random(),
        y: Math.random(),
        size: isStar ? 2.2 + Math.random() * 2.8 : 3.2 + Math.random() * 4.2,
        vx: (Math.random() - 0.5) * 0.00018,
        vy: isStar ? -0.00008 - Math.random() * 0.00014 : 0.00012 + Math.random() * 0.00022,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.015,
        phase: Math.random() * Math.PI * 2,
        depth: 0.4 + Math.random() * 0.8,
        colorIndex: index % 4,
        isStar,
      };
    });

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      palette = readPalette();
    };

    const drawStar = (x, y, radius, rotation, color, alpha) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      const inner = radius * 0.28;
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? radius : inner;
        const a = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawPetal = (x, y, size, rotation, color, alpha) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.quadraticCurveTo(size * 0.85, -size * 0.2, 0, size);
      ctx.quadraticCurveTo(-size * 0.75, size * 0.1, 0, -size);
      ctx.fill();
      ctx.restore();
    };

    let lastTime = 0;
    const render = (time) => {
      if (document.hidden || reducedMotion.matches) {
        rafId = 0;
        return;
      }
      const dt = lastTime ? Math.min(48, time - lastTime) : 16;
      lastTime = time;
      smoothX += (pointerX - smoothX) * 0.04;
      smoothY += (pointerY - smoothY) * 0.04;

      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx * dt + Math.sin(time * 0.0005 + p.phase) * 0.00004;
        p.y += p.vy * dt;
        p.rot += p.vRot * (dt * 0.06);

        if (p.y > 1.05) p.y = -0.05;
        if (p.y < -0.05) p.y = 1.05;
        if (p.x > 1.05) p.x = -0.05;
        if (p.x < -0.05) p.x = 1.05;

        const px = p.x * width + smoothX * p.depth * 18;
        const py = p.y * height + smoothY * p.depth * 14;
        const pulse = 0.28 + 0.28 * Math.sin(time * 0.0018 + p.phase);
        const color = palette[p.colorIndex] || "#f0c97a";

        if (p.isStar) {
          drawStar(px, py, p.size, p.rot * 0.4, color, pulse);
        } else {
          drawPetal(px, py, p.size, p.rot, color, pulse * 0.65);
        }
      }

      rafId = requestAnimationFrame(render);
    };

    const start = () => {
      if (!rafId && !document.hidden && !reducedMotion.matches) {
        lastTime = 0;
        rafId = requestAnimationFrame(render);
      }
    };

    const onMove = (event) => {
      if (event.pointerType !== "mouse") return;
      pointerX = event.clientX / Math.max(1, width) - 0.5;
      pointerY = event.clientY / Math.max(1, height) - 0.5;
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        palette = readPalette();
        start();
      }
    };

    const themeObserver = new MutationObserver(() => {
      palette = readPalette();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    resize();
    start();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [disabledRoute]);

  if (disabledRoute) return null;
  return <canvas ref={canvasRef} className="anime-atmosphere-canvas" aria-hidden="true" />;
}

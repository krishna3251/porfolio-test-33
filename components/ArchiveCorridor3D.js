"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import { getThumbnailGameName, getThumbnailViewerHref } from "@/lib/thumbnails";

export default function ArchiveCorridor3D({ items = [], activeCategory = "ALL" }) {
  const router = useRouter();
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const targetZRef = useRef(4.5);
  const maxDepthRef = useRef(18);
  const [webglFailed, setWebglFailed] = useState(false);
  const [activeItem, setActiveItem] = useState(items[0] || null);
  const [hoveredItem, setHoveredItem] = useState(null);

  const corridorItems = useMemo(() => items.slice(0, 12), [items]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 768;
    if (reduced || small || !corridorItems.length) {
      return;
    }

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      const id = requestAnimationFrame(() => setWebglFailed(true));
      return () => cancelAnimationFrame(id);
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x0a140b, 1);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a140b, 0.048);

    const camera = new THREE.PerspectiveCamera(
      52,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      90
    );
    camera.position.set(0, 0.15, 4.5);

    // Subtle gallery floor grid lines (forest + pale lime accents)
    const grid = new THREE.GridHelper(48, 36, 0x2a4b2d, 0x162a17);
    grid.position.set(0, -2.05, -14);
    scene.add(grid);

    const ceilingGrid = new THREE.GridHelper(48, 24, 0x1b331d, 0x112212);
    ceilingGrid.position.set(0, 2.55, -14);
    scene.add(ceilingGrid);

    const textureLoader = new THREE.TextureLoader();
    textureLoader.setCrossOrigin("anonymous");

    const spacing = 4.6;
    const frameGeo = new THREE.PlaneGeometry(3.6, 2.025);
    const borderGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(3.68, 2.1, 0.06));
    const defaultBorderMat = new THREE.LineBasicMaterial({ color: 0x355838 });
    const highlightBorderMat = new THREE.LineBasicMaterial({ color: 0xc6f19d });

    const meshes = [];
    const disposables = [frameGeo, borderGeo, defaultBorderMat, highlightBorderMat];

    corridorItems.forEach((item, index) => {
      const side = index % 2 === 0 ? -1 : 1;
      const row = Math.floor(index / 2);
      const z = -row * spacing - 1.5;

      const src = item.image?.src || item.src;
      const tex = textureLoader.load(src);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      disposables.push(tex);

      const mat = new THREE.MeshBasicMaterial({ map: tex });
      disposables.push(mat);

      const mesh = new THREE.Mesh(frameGeo, mat);
      mesh.position.set(side * 2.95, 0.1, z);
      mesh.rotation.y = side * -0.44;
      mesh.userData = { item, index, border: null };

      const border = new THREE.LineSegments(borderGeo, defaultBorderMat);
      mesh.add(border);
      mesh.userData.border = border;

      scene.add(mesh);
      meshes.push(mesh);
    });

    const maxDepth = Math.max(4, Math.ceil(corridorItems.length / 2) * spacing - 2);
    maxDepthRef.current = maxDepth;
    targetZRef.current = 4.5;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(0, 0);
    let pointerNormX = 0;
    let pointerNormY = 0;
    let isDragging = false;
    let dragStartY = 0;
    let dragMoved = false;
    let hoveredMesh = null;
    let visible = true;
    let rafId = 0;

    const clampZ = (z) => Math.max(-maxDepth, Math.min(4.5, z));

    const onWheel = (e) => {
      e.preventDefault();
      targetZRef.current = clampZ(targetZRef.current - e.deltaY * 0.012);
    };

    const onPointerDown = (e) => {
      isDragging = true;
      dragMoved = false;
      dragStartY = e.clientY;
    };

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerNormX = pointer.x;
      pointerNormY = pointer.y;

      if (isDragging) {
        const dy = e.clientY - dragStartY;
        if (Math.abs(dy) > 4) dragMoved = true;
        dragStartY = e.clientY;
        targetZRef.current = clampZ(targetZRef.current + dy * 0.045);
      }

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(meshes, false);
      const next = hits[0]?.object || null;
      if (hoveredMesh && hoveredMesh !== next) {
        hoveredMesh.userData.border.material = defaultBorderMat;
      }
      hoveredMesh = next;
      if (hoveredMesh) {
        hoveredMesh.userData.border.material = highlightBorderMat;
        canvas.style.cursor = "pointer";
        setHoveredItem(hoveredMesh.userData.item);
      } else {
        canvas.style.cursor = isDragging ? "grabbing" : "grab";
        setHoveredItem(null);
      }
    };

    const onPointerUp = () => {
      if (isDragging && !dragMoved && hoveredMesh?.userData?.item) {
        const item = hoveredMesh.userData.item;
        router.push(getThumbnailViewerHref(item.filename, activeCategory));
      }
      isDragging = false;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("resize", onResize);

    const observer = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    let lastNearestIdx = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!visible) return;

      camera.position.z += (targetZRef.current - camera.position.z) * 0.08;
      camera.position.x += (pointerNormX * 0.55 - camera.position.x) * 0.05;
      camera.position.y += (0.15 + pointerNormY * 0.22 - camera.position.y) * 0.05;
      camera.lookAt(pointerNormX * 0.3, 0.1, camera.position.z - 8);

      // Track nearest frame for HUD
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < meshes.length; i++) {
        const d = Math.abs(meshes[i].position.z - (camera.position.z - 4.2));
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      if (bestIdx !== lastNearestIdx) {
        lastNearestIdx = bestIdx;
        setActiveItem(corridorItems[bestIdx]);
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      disposables.forEach((d) => d.dispose?.());
      renderer.dispose();
    };
  }, [activeCategory, corridorItems, router]);

  if (webglFailed || !corridorItems.length) return null;

  const current = hoveredItem || activeItem || corridorItems[0];

  const nudge = (delta) => {
    targetZRef.current = Math.max(
      -maxDepthRef.current,
      Math.min(4.5, targetZRef.current + delta)
    );
  };

  return (
    <section
      className="corridor-shell"
      aria-label="3D Archive corridor"
      data-lenis-prevent=""
    >
      <div ref={containerRef} className="corridor-stage">
        <canvas
          ref={canvasRef}
          className="corridor-canvas"
          aria-label="Interactive 3D gallery corridor. Scroll or drag to move through frames, click a frame to open."
        />

        <div className="corridor-hud">
          <div className="corridor-hud-pill">
            <span style={{ color: "var(--p-accent)" }}>
              {getThumbnailGameName(current.label)}
            </span>
            <span>{current.title}</span>
          </div>

          <div className="corridor-controls">
            <button
              type="button"
              className="corridor-btn"
              onClick={() => nudge(4.6)}
            >
              Back
            </button>
            <button
              type="button"
              className="corridor-btn"
              onClick={() => nudge(-4.6)}
            >
              Forward
            </button>
            <button
              type="button"
              className="corridor-btn"
              style={{
                borderColor: "var(--p-accent)",
                color: "var(--p-accent)",
              }}
              onClick={() =>
                router.push(
                  getThumbnailViewerHref(current.filename, activeCategory)
                )
              }
            >
              Open frame
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
